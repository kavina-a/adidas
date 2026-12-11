import { existsSync } from "node:fs";
import path from "node:path";
import rawProducts from "@/data/products.json";
import blurMap from "@/data/blur.generated.json";
import { isProductionMode, siteConfig } from "@/site.config";
import { computePrice, EMPTY_PRICE } from "./pricing";
import { isAdidasHost, validateProducts, type Product, type Status } from "./schema";
import type { CardData } from "./types";

/**
 * The ONLY module that reads data/products.json. To move the catalogue to
 * Google Sheets, Supabase or a CMS later, change this file and nothing else:
 * keep returning validated `Product`s from `getProducts()`.
 */

const DEFAULT_BLUR =
  "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA4IDEwIj48cmVjdCB3aWR0aD0iOCIgaGVpZ2h0PSIxMCIgZmlsbD0iI2U2ZWFlOCIvPjwvc3ZnPg==";

type Loaded = { products: Product[] };
const globalKey = "__catalog_loaded__";
const g = globalThis as unknown as Record<string, Loaded | undefined>;

function load(): Loaded {
  const cached = g[globalKey];
  if (cached && process.env.NODE_ENV === "production") return cached;

  const { products, errors } = validateProducts(rawProducts);
  if (errors.length > 0) {
    throw new Error(
      `\n\nThe product data has ${errors.length} problem${errors.length === 1 ? "" : "s"} (data/products.json):\n` +
        errors.map((e) => `  • ${e}`).join("\n") +
        "\n\nFix them and run again.\n",
    );
  }

  if (isProductionMode) {
    const seeds = products.filter((p) => p._seed).map((p) => p.slug);
    if (seeds.length > 0) {
      throw new Error(
        `\n\nSITE_MODE=production but ${seeds.length} demo product(s) are still in data/products.json:\n` +
          seeds.map((s) => `  • ${s}`).join("\n") +
          "\n\nReplace them with your real products (see README, 'Replace the seed data').\n",
      );
    }
    if (siteConfig.whatsappNumber === siteConfig.whatsappPlaceholder) {
      throw new Error("\n\nSITE_MODE=production but whatsappNumber in site.config.ts is still the placeholder.\n");
    }
  }

  for (const p of products) {
    for (const img of p.images) {
      if (!existsSync(path.join(process.cwd(), "public", img.src))) {
        console.warn(`[catalog] "${p.slug}": image file missing: public${img.src}`);
      }
    }
  }

  const loaded = { products };
  g[globalKey] = loaded;
  return loaded;
}

export function getProducts(): Product[] {
  return load().products;
}

export function getProduct(slug: string): Product | undefined {
  return getProducts().find((p) => p.slug === slug);
}

/** Sold whenever every listed size is out of stock. An item with no size listed is not treated as sold. */
export function effectiveStatus(p: Pick<Product, "status" | "sizes">): Status {
  if (p.sizes.length > 0 && p.sizes.every((s) => s.stock <= 0)) return "sold";
  return p.status;
}

export function sourceHref(link: { url: string; label?: string }): string {
  return link.url;
}

export function sourceLabel(link: { url: string; label?: string }): string {
  if (link.label) return link.label;
  try {
    const host = new URL(link.url).hostname.replace(/^www\./, "");
    if (host.endsWith("adidas.ae")) return "Check the original (adidas UAE)";
    if (host.endsWith("adidas.sa")) return "Check the original (adidas Saudi Arabia)";
    if (host.endsWith("adidas.com.au")) return "Check the original (adidas Australia)";
    if (host.endsWith("adidas.co.uk")) return "Check the original (adidas UK)";
    if (host.includes("adidas.")) return "Check the original";
    if (host.includes("goat.com")) return "GOAT (same style)";
    return `Check the original (${host})`;
  } catch {
    return "Check the original";
  }
}

/** Prefer an official brand page when we have one, otherwise the first source link. */
export function firstRetailUrl(p: Product): string | undefined {
  const urls = p.dubai?.sourceLinks?.map(sourceHref) ?? [];
  return urls.find((u) => isAdidasHost(u)) ?? urls[0];
}

function originalRetail(p: Product): { amount: number; currency: "AED" | "USD" | "LKR" } | null {
  if (p.dubai?.priceAed) return { amount: p.dubai.priceAed, currency: "AED" };
  if (p.dubai?.priceUsd) return { amount: p.dubai.priceUsd, currency: "USD" };
  if (p.dubai?.priceLkr) return { amount: p.dubai.priceLkr, currency: "LKR" };
  return null;
}

export function toCardData(p: Product): CardData {
  const cover = p.images[0];
  const blur = (blurMap as Record<string, string>)[cover.src] ?? DEFAULT_BLUR;
  const retail = originalRetail(p);
  const price =
    p.priceLKR != null && retail
      ? computePrice({ priceLKR: p.priceLKR, retail }, siteConfig.fxRates, siteConfig.badgeMinPct)
      : EMPTY_PRICE;
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    brand: p.brand,
    category: p.category,
    gender: p.gender,
    line: p.line,
    colour: p.colour,
    articleNo: p.articleNo,
    condition: p.condition,
    cover: { src: cover.src, alt: cover.alt, blur },
    sizes: p.sizes,
    quantity: p.quantity,
    priceLKR: p.priceLKR ?? null,
    bundlePriceLKR: p.bundlePriceLKR,
    negotiable: p.negotiable,
    retailUrl: firstRetailUrl(p),
    price,
    status: effectiveStatus(p),
    featured: !!p.featured,
    addedAt: p.addedAt,
    tags: p.tags ?? [],
    demo: !!p._seed,
  };
}

export function getCards(): CardData[] {
  return getProducts().map(toCardData);
}

export function getBlur(src: string): string {
  return (blurMap as Record<string, string>)[src] ?? DEFAULT_BLUR;
}

/** Items to show under "You may also like": same category first, then same gender, never sold. */
export function getRelated(slug: string, limit = 8): CardData[] {
  const current = getProduct(slug);
  if (!current) return [];
  return getCards()
    .filter((c) => c.slug !== slug && c.status !== "sold")
    .map((c) => ({
      c,
      score:
        (c.category && c.category === current.category ? 2 : 0) +
        (c.gender && c.gender === current.gender ? 1 : 0) +
        (c.line && c.line === current.line ? 0.5 : 0),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.c);
}

export function categoryCounts(): Record<string, number> {
  const out: Record<string, number> = {};
  for (const c of getCards()) {
    if (c.status === "sold" || !c.category) continue;
    out[c.category] = (out[c.category] ?? 0) + 1;
  }
  return out;
}
