/**
 * npm run import -- path/to/grok-output.json [--dry-run] [--replace] [--drop-seed]
 *
 * Takes the JSON your Grok bot produced (a list of products, or { "products": [...] }),
 * tidies it, validates it with the same rules as the build, and merges it into data/products.json.
 *   default      add new products, update existing ones with the same slug, keep the rest
 *   --replace    the file becomes the whole catalogue
 *   --drop-seed  remove the demo products while merging
 *   --dry-run    show what would happen and write nothing
 * Nothing is written unless every product passes validation.
 */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { validateProducts } from "../lib/schema";

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith("--"));
const flag = (n: string) => args.includes(`--${n}`);
if (!file) {
  console.error("Usage: npm run import -- path/to/products.json [--dry-run] [--replace] [--drop-seed]");
  process.exit(1);
}

export function slugify(s: string): string {
  return s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

type Obj = Record<string, unknown>;
const today = new Date().toISOString().slice(0, 10);

/** Fill the boring fields a bot may omit. Never invents prices, stock or links. */
export function tidy(p: Obj): Obj {
  const out: Obj = { ...p };
  delete out._seed; // imported products are real
  if (!out.slug && typeof out.name === "string") out.slug = slugify(`${out.name} ${out.colour ?? ""}`);
  if (!out.id && out.slug) out.id = out.slug;
  if (!out.addedAt) out.addedAt = today;
  if (!out.status) out.status = "available";
  if (Array.isArray(out.images)) {
    out.images = (out.images as unknown[]).map((im, i) => {
      const o: Obj = typeof im === "string" ? { src: im } : { ...(im as Obj) };
      if (!o.alt) o.alt = `${out.name ?? "Product"}, photo ${i + 1}`;
      return o;
    });
  }
  return out;
}

const target = path.join(process.cwd(), "data/products.json");
const incomingRaw = JSON.parse(readFileSync(path.resolve(file), "utf8"));
const incoming = (Array.isArray(incomingRaw) ? incomingRaw : incomingRaw.products) as Obj[] | undefined;
if (!Array.isArray(incoming)) {
  console.error("Could not find a list of products in that file.");
  process.exit(1);
}
const existing = JSON.parse(readFileSync(target, "utf8")) as Obj[];

const tidied = incoming.map(tidy);
let merged: Obj[];
if (flag("replace")) merged = tidied;
else {
  const base = flag("drop-seed") ? existing.filter((p) => !p._seed) : existing;
  const bySlug = new Map(base.map((p) => [p.slug as string, p]));
  for (const p of tidied) bySlug.set(p.slug as string, p);
  merged = [...bySlug.values()];
}

const { errors, products } = validateProducts(merged);
if (errors.length) {
  console.error(`\nNothing written. ${errors.length} problem(s) to fix in the source file:\n`);
  errors.forEach((e) => console.error(`  x ${e}`));
  process.exit(1);
}
const added = tidied.filter((p) => !existing.some((e) => e.slug === p.slug)).length;
console.log(`OK: ${products.length} products after merge (${added} new, ${tidied.length - added} updated).`);
if (flag("dry-run")) console.log("Dry run: nothing written.");
else {
  writeFileSync(target, JSON.stringify(merged, null, 2) + "\n");
  console.log("Written to data/products.json. Now put the photos in public/products/<slug>/ and run: npm run images && npm run check");
}
