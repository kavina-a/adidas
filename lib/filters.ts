import { compareSizeLabels } from "./format";
import { CATEGORIES, type Category, type Gender } from "./schema";
import type { CardData } from "./types";

export type SortKey = "newest" | "price-asc" | "price-desc" | "saving";

export interface ShopFilters {
  q: string;
  categories: Category[];
  genders: Gender[];
  sizes: string[];
  minPrice: number | null;
  maxPrice: number | null;
  /** Minimum saving percentage (10, 20, 30...) or 0 for any. */
  minDiscount: number;
  lines: string[];
  hideSold: boolean;
  /** "New in": only items added in the last NEW_IN_DAYS days. */
  newIn: boolean;
  sort: SortKey;
}

export const NEW_IN_DAYS = 30;
export const SORT_LABELS: Record<SortKey, string> = {
  newest: "Newest",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
  saving: "Biggest saving",
};

export const DEFAULT_FILTERS: ShopFilters = {
  q: "",
  categories: [],
  genders: [],
  sizes: [],
  minPrice: null,
  maxPrice: null,
  minDiscount: 0,
  lines: [],
  hideSold: false,
  newIn: false,
  sort: "newest",
};

const CATEGORY_SET = new Set<string>(CATEGORIES);
const GENDER_SET = new Set(["men", "women", "unisex", "kids"]);
const SORT_SET = new Set<string>(["newest", "price-asc", "price-desc", "saving"]);

const list = (v: string | null): string[] => (v ? v.split(",").map((s) => s.trim()).filter(Boolean) : []);
const num = (v: string | null): number | null => {
  if (v === null || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : null;
};

/** URL → filters. Unknown or malformed values are ignored, never thrown on. */
export function parseFilters(params: URLSearchParams | { get(name: string): string | null }): ShopFilters {
  const sort = params.get("sort") ?? "newest";
  const off = num(params.get("off")) ?? 0;
  return {
    q: (params.get("q") ?? "").slice(0, 80),
    categories: list(params.get("cat")).filter((c): c is Category => CATEGORY_SET.has(c)),
    genders: list(params.get("gender")).filter((g): g is Gender => GENDER_SET.has(g)),
    sizes: list(params.get("size")),
    minPrice: num(params.get("min")),
    maxPrice: num(params.get("max")),
    minDiscount: [10, 20, 30].includes(off) ? off : 0,
    lines: list(params.get("line")),
    hideSold: params.get("hideSold") === "1",
    newIn: params.get("new") === "1",
    sort: SORT_SET.has(sort) ? (sort as SortKey) : "newest",
  };
}

/** Filters → URL query string (only non-default values, so shared links stay short). */
export function serializeFilters(f: ShopFilters): string {
  const p = new URLSearchParams();
  if (f.q.trim()) p.set("q", f.q.trim());
  if (f.categories.length) p.set("cat", f.categories.join(","));
  if (f.genders.length) p.set("gender", f.genders.join(","));
  if (f.sizes.length) p.set("size", f.sizes.join(","));
  if (f.minPrice !== null) p.set("min", String(f.minPrice));
  if (f.maxPrice !== null) p.set("max", String(f.maxPrice));
  if (f.minDiscount) p.set("off", String(f.minDiscount));
  if (f.lines.length) p.set("line", f.lines.join(","));
  if (f.hideSold) p.set("hideSold", "1");
  if (f.newIn) p.set("new", "1");
  if (f.sort !== "newest") p.set("sort", f.sort);
  return p.toString();
}

/** How many filters (not counting search and sort) are active, for the "Filters (3)" button. */
export function activeFilterCount(f: ShopFilters): number {
  return (
    f.categories.length +
    f.genders.length +
    f.sizes.length +
    f.lines.length +
    (f.minPrice !== null ? 1 : 0) +
    (f.maxPrice !== null ? 1 : 0) +
    (f.minDiscount ? 1 : 0) +
    (f.hideSold ? 1 : 0) +
    (f.newIn ? 1 : 0)
  );
}

export function hasAnyFilter(f: ShopFilters): boolean {
  return activeFilterCount(f) > 0 || f.q.trim() !== "" || f.sort !== "newest";
}

const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "");

/** Name, colour, article number, line and tags. Every typed word must match somewhere. */
export function matchesQuery(p: CardData, q: string): boolean {
  const terms = norm(q).split(/\s+/).filter(Boolean);
  if (terms.length === 0) return true;
  const haystack = norm(
    [p.name, p.brand ?? "", p.colour ?? "", p.articleNo ?? "", p.line ?? "", p.category ?? "", p.gender ?? "", ...p.tags].join(" "),
  );
  return terms.every((t) => haystack.includes(t));
}

/** Unisex adult items show up under both Men and Women, but never under Kids. */
function matchesGender(gender: Gender, wanted: Gender[]): boolean {
  if (wanted.includes(gender)) return true;
  return gender === "unisex" && (wanted.includes("men") || wanted.includes("women"));
}

export function applyFilters(products: CardData[], f: ShopFilters, now: number = Date.now()): CardData[] {
  const newCutoff = now - NEW_IN_DAYS * 86_400_000;
  return products.filter((p) => {
    if (f.hideSold && p.status === "sold") return false;
    if (f.categories.length && !(p.category && f.categories.includes(p.category))) return false;
    if (f.genders.length && !(p.gender && matchesGender(p.gender, f.genders))) return false;
    if (f.lines.length && !(p.line && f.lines.includes(p.line))) return false;
    if (f.sizes.length && !p.sizes.some((s) => s.stock > 0 && f.sizes.includes(s.label))) return false;
    if (f.minPrice !== null && (p.priceLKR == null || p.priceLKR < f.minPrice)) return false;
    if (f.maxPrice !== null && (p.priceLKR == null || p.priceLKR > f.maxPrice)) return false;
    if (f.minDiscount && !(p.price.showStrike && p.price.savingPct >= f.minDiscount)) return false;
    if (f.newIn && Date.parse(p.addedAt) < newCutoff) return false;
    if (!matchesQuery(p, f.q)) return false;
    return true;
  });
}

const STATUS_RANK = { available: 0, reserved: 1, sold: 2 } as const;

/** Sold items always sink to the bottom; the chosen sort applies within each group. */
export function sortProducts(products: CardData[], sort: SortKey): CardData[] {
  const by: Record<SortKey, (a: CardData, b: CardData) => number> = {
    newest: (a, b) => Date.parse(b.addedAt) - Date.parse(a.addedAt),
    "price-asc": (a, b) => (a.priceLKR ?? Number.POSITIVE_INFINITY) - (b.priceLKR ?? Number.POSITIVE_INFINITY),
    "price-desc": (a, b) => (b.priceLKR ?? Number.NEGATIVE_INFINITY) - (a.priceLKR ?? Number.NEGATIVE_INFINITY),
    saving: (a, b) => (b.price.showStrike ? b.price.savingPct : -1) - (a.price.showStrike ? a.price.savingPct : -1),
  };
  return [...products].sort((a, b) => {
    const rank = (a.status === "sold" ? 2 : 0) - (b.status === "sold" ? 2 : 0);
    if (rank) return rank;
    const r = by[sort](a, b);
    if (r) return r;
    return STATUS_RANK[a.status] - STATUS_RANK[b.status] || a.name.localeCompare(b.name);
  });
}

export function filterAndSort(products: CardData[], f: ShopFilters, now?: number): CardData[] {
  return sortProducts(applyFilters(products, f, now), f.sort);
}

/** Sizes that exist in stock somewhere in the catalogue, in a sensible order. */
export function availableSizes(products: CardData[]): string[] {
  const set = new Set<string>();
  for (const p of products) for (const s of p.sizes) if (s.stock > 0) set.add(s.label);
  return [...set].sort(compareSizeLabels);
}

export function availableLines(products: CardData[]): string[] {
  return [...new Set(products.map((p) => p.line).filter((l): l is string => !!l))].sort();
}
