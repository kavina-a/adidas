/**
 * npm run images
 *  1. Makes neutral placeholder tiles for DEMO (_seed) products whose image files are missing.
 *     Real photos are never touched or overwritten.
 *  2. Builds tiny blur previews for every image listed in data/products.json.
 *  3. Makes the home-screen icons if they don't exist yet (replace public/icons/*.png with your logo).
 *  Add --force to regenerate placeholders even if they exist.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const force = process.argv.includes("--force");
const products = JSON.parse(readFileSync(path.join(root, "data/products.json"), "utf8")) as {
  slug: string;
  name: string;
  colour?: string;
  _seed?: boolean;
  images: { src: string }[];
}[];

const PALETTE: [string, string][] = [
  ["#f07a54", "#f9cd61"],
  ["#476a68", "#c6d87d"],
  ["#5157eb", "#9563ad"],
  ["#9563ad", "#f07a54"],
  ["#c6d87d", "#476a68"],
  ["#f9cd61", "#5157eb"],
];
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

function wrap(text: string, max = 12): string[] {
  const words = text.toUpperCase().split(" ");
  const lines: string[] = [];
  for (const w of words) {
    if (lines.length && (lines[lines.length - 1] + " " + w).length <= max) lines[lines.length - 1] += " " + w;
    else lines.push(w);
  }
  return lines.slice(0, 4);
}

function tile(name: string, colour: string, slug: string, n: number): string {
  const [a, b] = PALETTE[(hash(slug) + n) % PALETTE.length];
  const angle = [135, 200, 70][n - 1] ?? 135;
  const lines = wrap(name);
  const text = lines.map((l, i) => `<text x="64" y="${430 + i * 120}" font-size="112" font-weight="800" fill="#0f1a1a" font-family="Impact, 'Arial Narrow', Arial, sans-serif">${esc(l)}</text>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000">
  <defs><linearGradient id="g" gradientTransform="rotate(${angle})"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
  <rect width="800" height="1000" fill="url(#g)"/>
  <rect x="48" y="48" rx="30" width="330" height="64" fill="#0f1a1a"/>
  <text x="76" y="92" font-size="30" font-weight="700" fill="#c6d87d" font-family="Arial, sans-serif">DEMO PLACEHOLDER</text>
  ${text}
  <text x="64" y="${450 + lines.length * 120}" font-size="38" fill="#0f1a1a" opacity="0.8" font-family="Arial, sans-serif">${esc(colour)}</text>
  <text x="64" y="936" font-size="32" font-weight="700" fill="#0f1a1a" opacity="0.7" font-family="Arial, sans-serif">Photo ${n} of 3 - replace with your own</text>
</svg>`;
}

function cleanPlaceholder(name: string): string {
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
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

async function main() {
  let made = 0;
  for (const p of products) {
    for (const [i, img] of p.images.entries()) {
      const file = path.join(root, "public", img.src);
      if (existsSync(file) && !force) continue;
      mkdirSync(path.dirname(file), { recursive: true });
      const svg = p._seed ? tile(p.name, p.colour ?? "", p.slug, i + 1) : cleanPlaceholder(p.name);
      await sharp(Buffer.from(svg)).webp({ quality: 72 }).toFile(file);
      made++;
    }
  }

  const blur: Record<string, string> = {};
  let missing = 0;
  for (const p of products) {
    for (const img of p.images) {
      const file = path.join(root, "public", img.src);
      if (!existsSync(file)) {
        missing++;
        continue;
      }
      const buf = await sharp(file).resize(8, 10, { fit: "cover" }).blur(0.6).webp({ quality: 40 }).toBuffer();
      blur[img.src] = `data:image/webp;base64,${buf.toString("base64")}`;
    }
  }
  writeFileSync(path.join(root, "data/blur.generated.json"), JSON.stringify(blur, null, 1) + "\n");

  const iconDir = path.join(root, "public/icons");
  mkdirSync(iconDir, { recursive: true });
  const svg = (s: number) =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}"><rect width="${s}" height="${s}" fill="#0f1a1a"/><text x="50%" y="62%" text-anchor="middle" font-size="${s * 0.62}" font-weight="800" fill="#c6d87d" font-family="Impact, Arial, sans-serif">K</text></svg>`;
  for (const s of [192, 512]) {
    const f = path.join(iconDir, `icon-${s}.png`);
    if (!existsSync(f)) await sharp(Buffer.from(svg(s))).png().toFile(f);
  }

  console.log(`Placeholders created: ${made}. Blur previews: ${Object.keys(blur).length}. Missing image files: ${missing}.`);
  if (missing) console.log("Tip: put each photo at the path listed in data/products.json, then run npm run images again.");
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
