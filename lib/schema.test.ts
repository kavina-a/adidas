import { describe, expect, it } from "vitest";
import raw from "@/data/products.json";
import { isAdidasHost, validateProducts } from "./schema";

function sample(): Record<string, unknown> {
  return {
    id: "M006",
    slug: "supernova-comfortglide",
    name: "Adidas Supernova Comfortglide",
    category: "shoes",
    colour: "Carbon / Core Black",
    condition: "New with tags",
    description: "Brand new adidas running shoes, never worn, still with the original tags.",
    images: [{ src: "/products/supernova-comfortglide/1.webp", alt: "Supernova photo 1" }],
    sizes: [{ label: "UK 7.5", stock: 1 }],
    priceLKR: 25000,
    status: "available",
    addedAt: "2026-12-11",
  };
}

describe("catalogue", () => {
  it("is valid, has fourteen real products, and no demo seed items", () => {
    const { products, errors } = validateProducts(raw);
    expect(errors).toEqual([]);
    expect(products).toHaveLength(14);
    expect(products.every((p) => !p._seed)).toBe(true);
    expect(new Set(products.map((p) => p.id))).toEqual(
      new Set([
        "M003",
        "M006",
        "M007",
        "M008",
        "M009",
        "M010",
        "M011",
        "M012",
        "FB-ADIZERO-EVO-SL",
        "M016",
        "M017",
        "M018",
        "M019",
        "M020",
      ]),
    );
  });

  it("keeps gaps instead of inventing data", () => {
    const { products } = validateProducts(raw);
    const ultrabounce = products.find((p) => p.id === "M003")!;
    expect(ultrabounce.priceLKR).toBe(10000);
    expect(ultrabounce.dubai?.priceUsd).toBe(80);
    expect(ultrabounce.dubai?.sourceLinks?.[0]?.url).toContain("HP5773");
    const adizero = products.find((p) => p.id === "FB-ADIZERO-EVO-SL")!;
    expect(adizero.articleNo).toBe("JH6206");
    expect(adizero.priceLKR).toBe(40000);
    expect(adizero.negotiable).toBe(true);
    expect(adizero.images).toHaveLength(7);
    expect(adizero.sizes).toHaveLength(2);
    const pair = products.find((p) => p.id === "M012")!;
    expect(pair.quantity).toBe(2);
    expect(pair.bundlePriceLKR).toBeUndefined();
    expect(pair.priceLKR).toBe(7000);
    const flip = products.find((p) => p.id === "M016")!;
    expect(flip.slug).toBe("comfort-flip-flop");
    expect(flip.articleNo).toBe("EG2069");
    expect(flip.priceLKR).toBe(8000);
    expect(flip.images[0]?.src).toBe("/products/comfort-flip-flop/m016.webp");
    expect(flip.colour).toMatch(/Core Black/i);
    const whiteShorts = products.find((p) => p.id === "M017")!;
    expect(whiteShorts.slug).toBe("city-escape-shorts-white-jf3348");
    expect(whiteShorts.articleNo).toBe("JF3348");
    expect(whiteShorts.priceLKR).toBe(9500);
    expect(whiteShorts.images[0]?.src).toBe("/products/city-escape-shorts-white-jf3348/m017.webp");
    const blackShorts = products.find((p) => p.id === "M018")!;
    expect(blackShorts.slug).toBe("city-escape-shorts-black");
    expect(blackShorts.articleNo).toBeUndefined();
    expect(blackShorts.priceLKR).toBe(9500);
    expect(blackShorts.images[0]?.src).toBe("/products/city-escape-shorts-black/m018.webp");
    const runIt = products.find((p) => p.id === "M019")!;
    expect(runIt.slug).toBe("run-it-tee-white-in0075");
    expect(runIt.articleNo).toBe("IN0075");
    expect(runIt.priceLKR).toBe(8500);
    const dtm = products.find((p) => p.id === "M020")!;
    expect(dtm.slug).toBe("aeroready-designed-to-move-sport-tee-white-gm5509");
    expect(dtm.articleNo).toBe("GM5509");
    expect(dtm.priceLKR).toBe(6500);
  });
});

describe("validation errors name the product and the field", () => {
  it("catches a bad stock number", () => {
    const p = sample();
    (p.sizes as { stock: unknown }[])[0].stock = "lots";
    const { errors } = validateProducts([p]);
    expect(errors.join("\n")).toMatch(/Product "supernova-comfortglide" → sizes\[0\]\.stock:/);
  });
  it("rejects hotlinked images", () => {
    const p = sample();
    (p.images as { src: string }[])[0].src = "https://www.adidas.com/img.jpg";
    expect(validateProducts([p]).errors.join("\n")).toMatch(/images\[0\]\.src: must be a local path/);
  });
  it("rejects fractional rupees and unknown categories", () => {
    const p = sample();
    p.priceLKR = 24500.5;
    p.category = "hats";
    const e = validateProducts([p]).errors.join("\n");
    expect(e).toMatch(/priceLKR/);
    expect(e).toMatch(/category/);
  });
  it("rejects duplicate slugs and sizes", () => {
    const a = sample();
    const dup = validateProducts([a, structuredClone(a)]);
    expect(dup.errors.join("\n")).toMatch(/slug: "supernova-comfortglide" is already used/);
    const b = sample();
    (b.sizes as { label: string; stock: number }[]).push({ label: "UK 7.5", stock: 1 });
    expect(validateProducts([b]).errors.join("\n")).toMatch(/sizes: size labels must be unique/);
  });
  it("accepts an optional brand so mixed catalogues can name the item's maker", () => {
    const p = sample();
    p.brand = "Nike";
    const r = validateProducts([p]);
    expect(r.errors).toEqual([]);
    expect(r.products[0].brand).toBe("Nike");
  });
  it("accepts a missing asking price, category, colour and size", () => {
    const p = sample();
    p.priceLKR = null;
    delete p.category;
    delete p.colour;
    p.sizes = [];
    const r = validateProducts([p]);
    expect(r.errors).toEqual([]);
    expect(r.products[0].priceLKR).toBeNull();
  });
  it("accepts numeric size conversions from a spreadsheet or bot", () => {
    const p = sample();
    (p.sizes as { eu: unknown; uk: unknown }[])[0].eu = 38;
    (p.sizes as { eu: unknown; uk: unknown }[])[0].uk = 7.5;
    const r = validateProducts([p]);
    expect(r.errors).toEqual([]);
    expect(r.products[0].sizes[0].eu).toBe("38");
  });
  it("labels unnamed products by position", () => {
    expect(validateProducts([{}]).errors[0]).toMatch(/Product "#1"/);
  });
  it("complains if the file is not a list", () => {
    expect(validateProducts({}).errors[0]).toMatch(/list/);
  });
});

describe("isAdidasHost", () => {
  it("accepts adidas domains and rejects look-alikes", () => {
    expect(isAdidasHost("https://www.adidas.com/us/samba")).toBe(true);
    expect(isAdidasHost("https://www.adidas.co.uk/x")).toBe(true);
    expect(isAdidasHost("https://shop.adidas.in/x")).toBe(true);
    expect(isAdidasHost("https://www.adidas.ae/en/x")).toBe(true);
    expect(isAdidasHost("https://adidas.com.evil.com/x")).toBe(false);
    expect(isAdidasHost("https://notadidas.com/x")).toBe(false);
    expect(isAdidasHost("not a url")).toBe(false);
  });
});
