import { z } from "zod";

export const CATEGORIES = ["shoes", "clothing", "bags", "accessories"] as const;
export const GENDERS = ["men", "women", "unisex", "kids"] as const;
export const CONDITIONS = ["new-with-tags", "new-no-tags", "like-new"] as const;
export const CURRENCIES = ["LKR", "USD", "GBP", "EUR", "INR"] as const;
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

/** Adidas pages only: adidas.com, adidas.co.uk, adidas.in, ... */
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

export const ProductSchema = z.object({
  id: z.string().min(1),
  slug: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "must be lowercase letters, numbers and dashes only"),
  name: z.string().min(2),
  category: z.enum(CATEGORIES),
  gender: z.enum(GENDERS),
  line: z.string().min(1).optional(),
  colour: z.string().min(1),
  articleNo: z.string().min(1).optional(),
  condition: z.enum(CONDITIONS),
  description: z.string().min(10, "write at least a sentence"),
  images: z.array(ImageSchema).min(1, "needs at least one image (the first is the cover)"),
  sizes: z
    .array(SizeSchema)
    .min(1, "needs at least one size (use 'One size' for caps and bags)")
    .refine((s) => new Set(s.map((x) => x.label)).size === s.length, "size labels must be unique"),
  retail: z.object({
    amount: z.number().positive("official price must be above 0"),
    currency: z.enum(CURRENCIES),
    url: z
      .url("must be a full web address")
      .refine(isAdidasHost, "must be an adidas.<tld> page (e.g. https://www.adidas.com/...)"),
    checkedAt: isoDate,
  }),
  priceLKR: z.number().int("price must be a whole number of rupees").positive(),
  status: z.enum(STATUSES),
  featured: z.boolean().optional(),
  addedAt: isoDate,
  tags: z.array(z.string()).optional(),
  _seed: z.boolean().optional(),
});

export type Product = z.infer<typeof ProductSchema>;
export type Size = Product["sizes"][number];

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
