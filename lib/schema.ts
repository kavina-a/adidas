import { z } from "zod";

/** Add a key here (and a label in copy.categories) to introduce a new shop category. */
export const CATEGORIES = ["shoes", "clothing", "bags", "accessories"] as const;
export const GENDERS = ["men", "women", "unisex", "kids"] as const;
export const CONDITIONS = ["new-with-tags", "new-no-tags", "like-new"] as const;
export const CURRENCIES = ["LKR", "USD", "GBP", "EUR", "INR", "AED"] as const;
export const STATUSES = ["available", "reserved", "sold"] as const;

export type Category = (typeof CATEGORIES)[number];
export type Gender = (typeof GENDERS)[number];
export type Condition = (typeof CONDITIONS)[number];
export type Currency = (typeof CURRENCIES)[number];
export type Status = (typeof STATUSES)[number];

/** Accepts "8" or 8 and always yields a string, so a spreadsheet/bot export doesn't trip the build. */
const looseString = z.union([z.string(), z.number()]).transform((v) => String(v).trim());

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}/, "must be an ISO date such as 2026-12-01")
  .refine((v) => !Number.isNaN(Date.parse(v)), "is not a real calendar date");

/** Adidas pages only: adidas.com, adidas.co.uk, adidas.in, adidas.ae, ... */
export function isAdidasHost(url: string): boolean {
  try {
    const host = new URL(url).hostname.toLowerCase();
    return /(^|\.)adidas\.[a-z]{2,}(\.[a-z]{2})?$/.test(host);
  } catch {
    return false;
  }
}

const SizeSchema = z.object({
  label: z.string().min(1, "size needs a label such as 'UK 8' or 'M'"),
  eu: looseString.optional(),
  uk: looseString.optional(),
  us: looseString.optional(),
  cm: z.number().positive().optional(),
  stock: z.number().int("stock must be a whole number").min(0, "stock cannot be negative"),
});

const ImageSchema = z.object({
  src: z
    .string()
    .regex(
      /^\/products\/[^/]+\/.+\.(jpe?g|png|webp|avif)$/i,
      "must be a local path like /products/<slug>/1.jpg (never a web link)",
    ),
  alt: z.string().min(3, "alt text is required (describe the photo)"),
});

const ComparisonSchema = z.object({
  label: z.string().min(1),
  priceLkr: z.number().int().positive().nullable().optional(),
  url: z
    .union([z.url("must be a full web address"), z.null()])
    .optional(),
});

const SourceLinkSchema = z.object({
  url: z.url("must be a full web address"),
  label: z.string().min(1).optional(),
});

const DubaiSchema = z.object({
  /** Official full (not sale) price in AED. Converted to LKR for the strikethrough. */
  priceAed: z.number().positive().nullable().optional(),
  /** Official full (not sale) USD retail, when the original page is USD not AED. */
  priceUsd: z.number().positive().nullable().optional(),
  priceLkr: z.number().int().positive().nullable().optional(),
  sourceLinks: z.array(SourceLinkSchema).optional(),
});

export const ProductSchema = z.object({
  id: z.string().min(1),
  slug: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "must be lowercase letters, numbers and dashes only"),
  name: z.string().min(2),
  /** Item brand when known (e.g. "Adidas"). Site identity is never a brand name. */
  brand: z.string().min(1).optional(),
  category: z.enum(CATEGORIES).optional(),
  gender: z.enum(GENDERS).optional(),
  line: z.string().min(1).optional(),
  colour: z.string().min(1).optional(),
  articleNo: z.string().min(1).optional(),
  condition: z.string().min(1).optional(),
  description: z.string().min(1).optional(),
  images: z.array(ImageSchema).min(1, "needs at least one image (the first is the cover)"),
  sizes: z
    .array(SizeSchema)
    .default([])
    .refine((s) => new Set(s.map((x) => x.label)).size === s.length, "size labels must be unique"),
  quantity: z.number().int().positive().optional(),
  /** Our selling price. Null/omitted means the visitor sees "Price on request". */
  priceLKR: z.number().int("price must be a whole number of rupees").positive().nullable().optional(),
  /** Both-together price when more than one of the same item is held. */
  bundlePriceLKR: z.number().int().positive().optional(),
  negotiable: z.boolean().optional(),
  dubai: DubaiSchema.optional(),
  sriLankaComparisons: z.array(ComparisonSchema).optional(),
  fbListingUrl: z.url("must be a full web address").optional(),
  status: z.enum(STATUSES),
  featured: z.boolean().optional(),
  addedAt: isoDate,
  tags: z.array(z.string()).optional(),
  _seed: z.boolean().optional(),
});

export type Product = z.infer<typeof ProductSchema>;
export type Size = Product["sizes"][number];
export type DubaiPrice = NonNullable<Product["dubai"]>;
export type SourceLink = NonNullable<DubaiPrice["sourceLinks"]>[number];
export type SriLankaComparison = NonNullable<Product["sriLankaComparisons"]>[number];

export interface ValidationResult {
  products: Product[];
  errors: string[];
}

function describe(raw: unknown, index: number): string {
  if (raw && typeof raw === "object") {
    const r = raw as Record<string, unknown>;
    if (typeof r.slug === "string" && r.slug) return r.slug;
    if (typeof r.id === "string" && r.id) return r.id;
    if (typeof r.name === "string" && r.name) return r.name;
  }
  return `#${index + 1}`;
}

/** Validate the whole catalogue and return readable errors that name the product and the field. */
export function validateProducts(raw: unknown): ValidationResult {
  if (!Array.isArray(raw)) {
    return { products: [], errors: ["data/products.json must contain a list ([ ... ]) of products."] };
  }
  const errors: string[] = [];
  const products: Product[] = [];
  raw.forEach((item, index) => {
    const result = ProductSchema.safeParse(item);
    if (result.success) {
      products.push(result.data);
      return;
    }
    const label = describe(item, index);
    for (const issue of result.error.issues) {
      const path = issue.path.length
        ? issue.path.map((p, i) => (typeof p === "number" ? `[${p}]` : i === 0 ? p : `.${String(p)}`)).join("")
        : "(whole product)";
      errors.push(`Product "${label}" → ${path}: ${issue.message}`);
    }
  });
  const seen = { id: new Map<string, string>(), slug: new Map<string, string>() };
  products.forEach((p) => {
    for (const key of ["id", "slug"] as const) {
      const other = seen[key].get(p[key]);
      if (other) errors.push(`Product "${p.slug}" → ${key}: "${p[key]}" is already used by "${other}"`);
      else seen[key].set(p[key], p.slug);
    }
  });
  return { products, errors };
}
