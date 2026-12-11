import { describe, expect, it } from "vitest";
import raw from "@/data/products.json";
import { isAdidasHost, validateProducts } from "./schema";

const good = () => structuredClone((raw as unknown[])[0]) as Record<string, unknown>;

describe("seed data", () => {
  it("is valid and entirely flagged as seed", () => {
    const { products, errors } = validateProducts(raw);
    expect(errors).toEqual([]);
    expect(products).toHaveLength(14);
    expect(products.every((p) => p._seed === true)).toBe(true);
  });
  it("covers the cases the spec asks for", () => {
    const { products } = validateProducts(raw);
    expect(products.filter((p) => p.status === "reserved")).toHaveLength(2);
    expect(products.filter((p) => p.status === "sold")).toHaveLength(1);
    expect(products.some((p) => p.sizes.reduce((s, x) => s + x.stock, 0) === 1)).toBe(true);
    expect(new Set(products.map((p) => p.category))).toEqual(new Set(["shoes", "clothing", "bags", "accessories"]));
  });
});

describe("validation errors name the product and the field", () => {
  it("catches a bad stock number", () => {
    const p = good();
    (p.sizes as { stock: unknown }[])[2].stock = "lots";
    const { errors } = validateProducts([p]);
    expect(errors.join("\n")).toMatch(/Product "samba-og-cloud-white" → sizes\[2\]\.stock:/);
  });
  it("rejects hotlinked images", () => {
    const p = good();
    (p.images as { src: string }[])[0].src = "https://www.adidas.com/img.jpg";
    expect(validateProducts([p]).errors.join("\n")).toMatch(/images\[0\]\.src: must be a local path/);
  });
  it("rejects a non-Adidas official link", () => {
    const p = good();
    (p.retail as { url: string }).url = "https://example.com/shoe";
    expect(validateProducts([p]).errors.join("\n")).toMatch(/retail\.url: must be an adidas/);
  });
  it("rejects fractional rupees and unknown categories", () => {
    const p = good();
    p.priceLKR = 24500.5;
    p.category = "hats";
    const e = validateProducts([p]).errors.join("\n");
    expect(e).toMatch(/priceLKR/);
    expect(e).toMatch(/category/);
  });
  it("rejects duplicate slugs and sizes", () => {
    const a = good();
    const dup = validateProducts([a, structuredClone(a)]);
    expect(dup.errors.join("\n")).toMatch(/slug: "samba-og-cloud-white" is already used/);
    const b = good();
    (b.sizes as { label: string }[])[1].label = "UK 5";
    expect(validateProducts([b]).errors.join("\n")).toMatch(/sizes: size labels must be unique/);
  });
  it("accepts numeric size conversions from a spreadsheet or bot", () => {
    const p = good();
    (p.sizes as { eu: unknown; uk: unknown }[])[0].eu = 38;
    (p.sizes as { eu: unknown; uk: unknown }[])[0].uk = 5;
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
    expect(isAdidasHost("https://adidas.com.evil.com/x")).toBe(false);
    expect(isAdidasHost("https://notadidas.com/x")).toBe(false);
    expect(isAdidasHost("not a url")).toBe(false);
  });
});
