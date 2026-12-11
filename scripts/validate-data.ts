/** npm run validate:data  (also part of npm run check). Exits 1 with readable messages when something is wrong. */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { validateProducts } from "../lib/schema";
import { siteConfig, isProductionMode } from "../site.config";

const root = process.cwd();
const raw = JSON.parse(readFileSync(path.join(root, "data/products.json"), "utf8"));
const { products, errors } = validateProducts(raw);
const problems = [...errors];
const warnings: string[] = [];

if (/adidas/i.test(siteConfig.storeName)) problems.push(`site.config.ts → storeName "${siteConfig.storeName}" must not contain "Adidas".`);

for (const p of products) {
  for (const img of p.images) {
    if (!existsSync(path.join(root, "public", img.src))) problems.push(`Product "${p.slug}" → image file missing: public${img.src}`);
  }
  const age = (Date.now() - Date.parse(p.retail.checkedAt)) / 86_400_000;
  if (age > siteConfig.priceStaleDays) warnings.push(`"${p.slug}": official price checked ${Math.floor(age)} days ago. Re-check it.`);
}
const homepageUrls = products.filter((p) => /^https:\/\/www\.adidas\.com\/?$/.test(p.retail.url)).length;
if (homepageUrls) warnings.push(`${homepageUrls} products still link to the adidas.com homepage instead of their own Adidas page.`);
const todoArticles = products.filter((p) => p.articleNo?.startsWith("TODO")).length;
if (todoArticles) warnings.push(`${todoArticles} products have a TODO article number.`);
if (products.some((p) => p._seed)) warnings.push(`${products.filter((p) => p._seed).length} demo (_seed) products present. They must go before launch.`);
if (siteConfig.whatsappNumber === siteConfig.whatsappPlaceholder) warnings.push("whatsappNumber in site.config.ts is still the placeholder.");
if (!siteConfig.claimGenuine) warnings.push("claimGenuine is false, so the site makes no 'genuine' claim. Set it true only once you can prove it.");
if (siteConfig.needsOwnerReview) warnings.push("needsOwnerReview is true: confirm delivery fees, policies, size guide, then set it to false.");

if (isProductionMode) {
  if (products.some((p) => p._seed)) problems.push("SITE_MODE=production but demo products are present.");
  if (siteConfig.whatsappNumber === siteConfig.whatsappPlaceholder) problems.push("SITE_MODE=production but whatsappNumber is the placeholder.");
}

if (warnings.length) {
  console.log("\nLaunch checklist (warnings, not failures):");
  warnings.forEach((w) => console.log(`  - ${w}`));
}
if (problems.length) {
  console.error(`\n${problems.length} problem${problems.length === 1 ? "" : "s"} found:`);
  problems.forEach((p) => console.error(`  x ${p}`));
  process.exit(1);
}
console.log(`\nData OK: ${products.length} products validated.`);
