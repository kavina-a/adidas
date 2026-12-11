/**
 * npm run ingest -- /path/to/pack
 *
 * Reads pack/products.json + pack/images/, writes data/products.json and
 * compressed web photos under public/products/<slug>/. Never invents prices,
 * specs or links. Internal pack fields (asking_price_status, image_source,
 * description_note, bundle_price_status) are dropped.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { validateProducts } from "../lib/schema";
import type { Category, Gender } from "../lib/schema";

const packDir = path.resolve(process.argv[2] ?? "");
if (!packDir || !existsSync(path.join(packDir, "products.json"))) {
  console.error("Usage: npm run ingest -- /path/to/pack   (folder with products.json and images/)");
  process.exit(1);
}

type PackComparison = { label?: string; price_lkr?: number | null; url?: string | null };
type PackProduct = {
  id: string;
  name: string;
  article_code?: string | null;
  category?: string | null;
  gender?: string | null;
  colour?: string | null;
  size?: string | null;
  quantity?: number | null;
  condition?: string | null;
  asking_price_lkr?: number | null;
  bundle_price_lkr?: number | null;
  dubai_price_aed?: number | null;
  dubai_price_lkr?: number | null;
  dubai_sale_price_aed?: number | null;
  dubai_sale_price_lkr?: number | null;
  dubai_price_note?: string | null;
  dubai_tag_price_aed?: { was?: number; now?: number } | null;
  dubai_source_links?: string[] | null;
  sri_lanka_comparisons?: PackComparison[] | null;
  fb_listing_url?: string | null;
  description?: string | null;
  images?: string[] | null;
};

const SLUGS: Record<string, string> = {
  M003: "ultrabounce-grey",
  M006: "supernova-comfortglide",
  M007: "tiro-league-duffel",
  M008: "train-essentials-shorts",
  M009: "tiro-23-league-shorts",
  M010: "aeroready-woven-shorts",
  M011: "tiro-24-jersey",
  M012: "stadium-3-stripes-tee",
  "FB-ADIZERO-EVO-SL": "adizero-evo-sl",
};

function mapCategory(raw: string | null | undefined): Category | undefined {
  if (!raw) return undefined;
  const s = raw.toLowerCase();
  if (s.includes("shoe") || s.includes("footwear")) return "shoes";
  if (s.includes("bag")) return "bags";
  if (s.includes("cloth") || s.includes("short") || s.includes("jersey") || s.includes("tee")) return "clothing";
  if (s.includes("accessor")) return "accessories";
  return undefined;
}

function mapGender(raw: string | null | undefined): Gender | undefined {
  if (!raw) return undefined;
  const s = raw.toLowerCase();
  if (s.startsWith("men")) return "men";
  if (s.startsWith("women")) return "women";
  if (s.startsWith("kid") || s.startsWith("child")) return "kids";
  if (s.includes("unisex")) return "unisex";
  return undefined;
}

function nonempty(s: string | null | undefined): string | undefined {
  const t = s?.trim();
  return t ? t : undefined;
}

function num(n: number | null | undefined): number | undefined {
  return typeof n === "number" && Number.isFinite(n) && n > 0 ? n : undefined;
}

const MAX_EDGE = 1600;
const WEBP_QUALITY = 72;

function placeholderSvg(name: string): string {
  const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const words = name.toUpperCase().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  for (const w of words) {
    if (lines.length && (lines[lines.length - 1] + " " + w).length <= 14) lines[lines.length - 1] += " " + w;
    else lines.push(w);
  }
  const text = lines
    .slice(0, 6)
    .map((l, i) => `<text x="64" y="${380 + i * 90}" font-size="72" font-weight="800" fill="#c6d87d" font-family="Impact, 'Arial Narrow', Arial, sans-serif">${esc(l)}</text>`)
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000">
  <rect width="800" height="1000" fill="#0f1a1a"/>
  <rect x="48" y="48" width="120" height="8" fill="#c6d87d"/>
  ${text}
</svg>`;
}

async function writeWebp(srcFile: string, destFile: string) {
  mkdirSync(path.dirname(destFile), { recursive: true });
  await sharp(srcFile)
    .rotate()
    .resize({ width: MAX_EDGE, height: MAX_EDGE, fit: "inside", withoutEnlargement: true })
    .webp({ quality: WEBP_QUALITY, effort: 4 })
    .toFile(destFile);
}

async function writePlaceholder(name: string, destFile: string) {
  mkdirSync(path.dirname(destFile), { recursive: true });
  await sharp(Buffer.from(placeholderSvg(name))).webp({ quality: 72 }).toFile(destFile);
}

async function main() {
  const pack = JSON.parse(readFileSync(path.join(packDir, "products.json"), "utf8")) as PackProduct[];
  const root = process.cwd();
  const publicProducts = path.join(root, "public/products");
  if (existsSync(publicProducts)) {
    for (const name of readdirSync(publicProducts)) {
      rmSync(path.join(publicProducts, name), { recursive: true, force: true });
    }
  }

  const today = new Date().toISOString().slice(0, 10);
  const out: Record<string, unknown>[] = [];

  for (const raw of pack) {
    const slug = SLUGS[raw.id] ?? raw.id.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    const destDir = path.join(publicProducts, slug);
    mkdirSync(destDir, { recursive: true });

    const packImages = (raw.images ?? []).filter((p) => nonempty(p));
    const images: { src: string; alt: string }[] = [];
    if (packImages.length === 0) {
      const dest = path.join(destDir, "1.webp");
      await writePlaceholder(raw.name, dest);
      images.push({ src: `/products/${slug}/1.webp`, alt: `${raw.name}, photo coming soon` });
    } else {
      for (let i = 0; i < packImages.length; i++) {
        const rel = packImages[i].replace(/^images\//, "");
        const srcFile = path.join(packDir, "images", rel);
        if (!existsSync(srcFile)) {
          console.error(`Missing image file: ${srcFile}`);
          process.exit(1);
        }
        const dest = path.join(destDir, `${i + 1}.webp`);
        await writeWebp(srcFile, dest);
        images.push({
          src: `/products/${slug}/${i + 1}.webp`,
          alt: `${raw.name}, photo ${i + 1} of ${packImages.length}`,
        });
      }
    }

    const sizeLabel = nonempty(raw.size);
    const qty = typeof raw.quantity === "number" && raw.quantity > 0 ? raw.quantity : undefined;
    const sizes = sizeLabel ? [{ label: sizeLabel, stock: qty ?? 1 }] : [];

    const links = (raw.dubai_source_links ?? []).filter((u): u is string => typeof u === "string" && /^https?:\/\//i.test(u));
    const comparisons = (raw.sri_lanka_comparisons ?? [])
      .filter((c) => nonempty(c.label))
      .map((c) => {
        const row: Record<string, unknown> = { label: c.label!.trim() };
        if (typeof c.price_lkr === "number" && c.price_lkr > 0) row.priceLkr = Math.round(c.price_lkr);
        if (nonempty(c.url ?? undefined)) row.url = c.url;
        return row;
      });

    const dubai: Record<string, unknown> = {};
    if (num(raw.dubai_price_aed)) dubai.priceAed = raw.dubai_price_aed;
    if (num(raw.dubai_price_lkr)) dubai.priceLkr = Math.round(raw.dubai_price_lkr!);
    if (num(raw.dubai_sale_price_aed)) dubai.salePriceAed = raw.dubai_sale_price_aed;
    if (num(raw.dubai_sale_price_lkr)) dubai.salePriceLkr = Math.round(raw.dubai_sale_price_lkr!);
    if (num(raw.dubai_tag_price_aed?.was)) dubai.tagWasAed = raw.dubai_tag_price_aed!.was;
    if (num(raw.dubai_tag_price_aed?.now)) dubai.tagNowAed = raw.dubai_tag_price_aed!.now;
    if (nonempty(raw.dubai_price_note)) dubai.note = raw.dubai_price_note!.trim();
    if (links.length) dubai.sourceLinks = links;

    const product: Record<string, unknown> = {
      id: raw.id,
      slug,
      name: raw.name.trim(),
      status: "available",
      addedAt: today,
      images,
      sizes,
    };
    const category = mapCategory(raw.category);
    if (category) product.category = category;
    const gender = mapGender(raw.gender);
    if (gender) product.gender = gender;
    if (nonempty(raw.colour)) product.colour = raw.colour!.trim();
    if (nonempty(raw.article_code)) product.articleNo = raw.article_code!.trim();
    if (nonempty(raw.condition)) product.condition = raw.condition!.trim();
    if (nonempty(raw.description)) product.description = raw.description!.trim();
    if (qty) product.quantity = qty;
    product.priceLKR = typeof raw.asking_price_lkr === "number" && raw.asking_price_lkr > 0 ? Math.round(raw.asking_price_lkr) : null;
    if (num(raw.bundle_price_lkr)) product.bundlePriceLKR = Math.round(raw.bundle_price_lkr!);
    if (Object.keys(dubai).length) product.dubai = dubai;
    if (comparisons.length) product.sriLankaComparisons = comparisons;
    if (nonempty(raw.fb_listing_url)) product.fbListingUrl = raw.fb_listing_url!.trim();

    out.push(product);
  }

  const { errors, products } = validateProducts(out);
  if (errors.length) {
    console.error(`\nNothing written. ${errors.length} problem(s):\n`);
    errors.forEach((e) => console.error(`  x ${e}`));
    process.exit(1);
  }

  writeFileSync(path.join(root, "data/products.json"), JSON.stringify(out, null, 2) + "\n");
  console.log(`Wrote ${products.length} products to data/products.json and compressed photos to public/products/.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
