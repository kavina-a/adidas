import { describe, expect, it } from "vitest";
import { computePrice } from "./pricing";
import {
  DEFAULT_FILTERS,
  activeFilterCount,
  availableSizes,
  filterAndSort,
  matchesQuery,
  parseFilters,
  serializeFilters,
  type ShopFilters,
} from "./filters";
import type { CardData } from "./types";

const fx = { LKR: 1, USD: 300, GBP: 380, EUR: 330, INR: 3.6, AED: 90.5 };
let n = 0;
function card(over: Partial<CardData> & { retailUSD?: number } = {}): CardData {
  n++;
  const { retailUSD = 100, ...rest } = over;
  const priceLKR = over.priceLKR ?? 24500;
  return {
    id: `p${n}`,
    slug: `p${n}`,
    name: `Product ${n}`,
    category: "shoes",
    gender: "unisex",
    colour: "White",
    condition: "new-with-tags",
    cover: { src: "/products/x/1.webp", alt: "x" },
    sizes: [{ label: "UK 8", stock: 1 }],
    priceLKR,
    retailCurrency: "USD",
    retailUrl: "https://www.adidas.com/",
    price: computePrice({ priceLKR, retail: { amount: retailUSD, currency: "USD" } }, fx),
    status: "available",
    featured: false,
    addedAt: "2026-12-01",
    tags: [],
    demo: false,
    ...rest,
  };
}
const f = (over: Partial<ShopFilters> = {}): ShopFilters => ({ ...DEFAULT_FILTERS, ...over });
const names = (r: CardData[]) => r.map((c) => c.name);

describe("URL round trip", () => {
  it("serialises only non-default values", () => {
    expect(serializeFilters(DEFAULT_FILTERS)).toBe("");
    const s = serializeFilters(f({ q: "samba", categories: ["shoes"], sizes: ["UK 8"], maxPrice: 20000, minDiscount: 20, sort: "saving", hideSold: true }));
    const back = parseFilters(new URLSearchParams(s));
    expect(back.q).toBe("samba");
    expect(back.categories).toEqual(["shoes"]);
    expect(back.sizes).toEqual(["UK 8"]);
    expect(back.maxPrice).toBe(20000);
    expect(back.minDiscount).toBe(20);
    expect(back.sort).toBe("saving");
    expect(back.hideSold).toBe(true);
  });
  it("ignores junk in the URL instead of throwing", () => {
    const p = parseFilters(new URLSearchParams("cat=shoes,banana&sort=evil&min=abc&off=77&gender=robots"));
    expect(p.categories).toEqual(["shoes"]);
    expect(p.sort).toBe("newest");
    expect(p.minPrice).toBeNull();
    expect(p.minDiscount).toBe(0);
    expect(p.genders).toEqual([]);
  });
  it("counts active filters but not search or sort", () => {
    expect(activeFilterCount(f({ q: "x", sort: "saving" }))).toBe(0);
    expect(activeFilterCount(f({ categories: ["shoes", "bags"], hideSold: true }))).toBe(3);
  });
});

describe("search", () => {
  const p = card({ name: "Samba OG", colour: "Cloud White", articleNo: "IE3437", line: "Originals", tags: ["terrace"] });
  it("matches name, colour, article number, line and tags, in any order", () => {
    expect(matchesQuery(p, "samba")).toBe(true);
    expect(matchesQuery(p, "cloud")).toBe(true);
    expect(matchesQuery(p, "ie3437")).toBe(true);
    expect(matchesQuery(p, "originals")).toBe(true);
    expect(matchesQuery(p, "terrace")).toBe(true);
    expect(matchesQuery(p, "white samba")).toBe(true);
    expect(matchesQuery(p, "samba black")).toBe(false);
    expect(matchesQuery(p, "")).toBe(true);
  });
});

describe("filtering", () => {
  const shoes = card({ name: "Shoe", category: "shoes", priceLKR: 20000, gender: "men" });
  const hoodie = card({ name: "Hoodie", category: "clothing", priceLKR: 10000, gender: "unisex", sizes: [{ label: "M", stock: 2 }] });
  const kids = card({ name: "KidsTee", category: "clothing", priceLKR: 5000, gender: "kids", sizes: [{ label: "Kids 128", stock: 1 }] });
  const sold = card({ name: "Gone", priceLKR: 15000, status: "sold", sizes: [{ label: "UK 8", stock: 0 }] });
  const all = [shoes, hoodie, kids, sold];

  it("filters by category", () => expect(names(filterAndSort(all, f({ categories: ["clothing"] })))).toEqual(expect.arrayContaining(["Hoodie", "KidsTee"])));
  it("includes unisex under men/women but never under kids", () => {
    expect(names(filterAndSort(all, f({ genders: ["men"] })))).toEqual(expect.arrayContaining(["Shoe", "Hoodie"]));
    expect(names(filterAndSort(all, f({ genders: ["kids"] })))).toEqual(["KidsTee"]);
  });
  it("filters by size in stock only", () => {
    expect(names(filterAndSort(all, f({ sizes: ["UK 8"] })))).toContain("Shoe");
    expect(names(filterAndSort(all, f({ sizes: ["UK 8"] })))).not.toContain("Gone"); // stock 0
  });
  it("filters by price range", () => {
    expect(names(filterAndSort(all, f({ minPrice: 9000, maxPrice: 16000 }))).sort()).toEqual(["Gone", "Hoodie"]);
  });
  it("filters by minimum discount using the computed saving", () => {
    const big = card({ name: "Big", priceLKR: 20000 }); // 33%
    const small = card({ name: "Small", priceLKR: 28000 }); // 7%
    const none = card({ name: "None", priceLKR: 31000 }); // dearer
    const r = filterAndSort([big, small, none], f({ minDiscount: 20 }));
    expect(names(r)).toEqual(["Big"]);
    expect(names(filterAndSort([big, small, none], f({ minDiscount: 10 })))).toEqual(["Big"]);
  });
  it("hides sold items on request", () => {
    expect(names(filterAndSort(all, f({ hideSold: true })))).not.toContain("Gone");
    expect(names(filterAndSort(all, f()))).toContain("Gone");
  });
  it("filters 'new in' by date", () => {
    const now = Date.parse("2026-12-11");
    const fresh = card({ name: "Fresh", addedAt: "2026-12-05" });
    const old = card({ name: "Old", addedAt: "2026-09-01" });
    expect(names(filterAndSort([fresh, old], f({ newIn: true }), now))).toEqual(["Fresh"]);
  });
  it("combines search with filters", () => {
    expect(names(filterAndSort(all, f({ q: "hood", categories: ["clothing"] })))).toEqual(["Hoodie"]);
  });
});

describe("sorting", () => {
  const a = card({ name: "A", priceLKR: 20000, addedAt: "2026-12-01" });
  const b = card({ name: "B", priceLKR: 10000, addedAt: "2026-12-09" });
  const c = card({ name: "C", priceLKR: 15000, addedAt: "2026-12-05" });
  const sold = card({ name: "Sold", priceLKR: 1000, addedAt: "2026-12-10", status: "sold" });
  it("sorts newest first", () => expect(names(filterAndSort([a, b, c], f()))).toEqual(["B", "C", "A"]));
  it("sorts by price", () => {
    expect(names(filterAndSort([a, b, c], f({ sort: "price-asc" })))).toEqual(["B", "C", "A"]);
    expect(names(filterAndSort([a, b, c], f({ sort: "price-desc" })))).toEqual(["A", "C", "B"]);
  });
  it("sorts by biggest saving", () => expect(names(filterAndSort([a, b, c], f({ sort: "saving" })))).toEqual(["B", "C", "A"]));
  it("always puts sold items last, whatever the sort", () => {
    for (const sort of ["newest", "price-asc", "price-desc", "saving"] as const) {
      expect(names(filterAndSort([sold, a, b], f({ sort }))).at(-1)).toBe("Sold");
    }
  });
});

describe("availableSizes", () => {
  it("lists only sizes with stock, in order", () => {
    const r = availableSizes([
      card({ sizes: [{ label: "UK 10", stock: 1 }, { label: "UK 7", stock: 1 }, { label: "UK 9", stock: 0 }] }),
      card({ sizes: [{ label: "M", stock: 1 }] }),
    ]);
    expect(r).toEqual(["UK 7", "UK 10", "M"]);
  });
});
