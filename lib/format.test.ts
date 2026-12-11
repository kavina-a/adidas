import { describe, expect, it } from "vitest";
import { compareSizeLabels, formatAED, formatAskingPrice, formatDate, formatLKR, formatMoney, sizeHint, withBrand } from "./format";

describe("money formatting", () => {
  it("formats rupees with separators and no decimals", () => {
    expect(formatLKR(24500)).toBe("Rs 24,500");
    expect(formatLKR(999)).toBe("Rs 999");
    expect(formatLKR(1250000)).toBe("Rs 1,250,000");
    expect(formatLKR(0)).toBe("Rs 0");
    expect(formatLKR(1234.6)).toBe("Rs 1,235");
  });
  it("formats other currencies", () => {
    expect(formatMoney(100, "USD")).toBe("$100");
    expect(formatMoney(89.99, "GBP")).toBe("£89.99");
    expect(formatMoney(3999, "INR")).toBe("₹3,999");
    expect(formatMoney(5000, "LKR")).toBe("Rs 5,000");
  });
  it("formats AED without inventing a rupee conversion", () => {
    expect(formatAED(549)).toBe("AED 549");
    expect(formatAED(274.5)).toBe("AED 274.50");
  });
  it("says Price on request when there is no asking price", () => {
    expect(formatAskingPrice(null)).toBe("Price on request");
    expect(formatAskingPrice(undefined)).toBe("Price on request");
    expect(formatAskingPrice(25000)).toBe("Rs 25,000");
  });
});

describe("formatDate", () => {
  it("uses DD/MM/YYYY in Colombo time", () => {
    expect(formatDate("2026-12-02")).toBe("02/12/2026");
    // 20:00 UTC on the 1st is already the 2nd in Sri Lanka (UTC+5:30)
    expect(formatDate("2026-12-01T20:00:00Z")).toBe("02/12/2026");
  });
});

describe("sizes", () => {
  it("sorts numerically and by clothing order", () => {
    expect(["UK 10", "UK 7", "UK 8.5"].sort(compareSizeLabels)).toEqual(["UK 7", "UK 8.5", "UK 10"]);
    expect(["XL", "S", "M", "XS"].sort(compareSizeLabels)).toEqual(["XS", "S", "M", "XL"]);
  });
  it("builds size hints from in-stock sizes only", () => {
    expect(
      sizeHint([
        { label: "UK 7", stock: 1 },
        { label: "UK 8", stock: 0 },
        { label: "UK 10", stock: 2 },
      ]),
    ).toBe("Sizes UK 7 to 10");
    expect(sizeHint([{ label: "M", stock: 1 }])).toBe("Size M");
    expect(sizeHint([{ label: "One size", stock: 1 }])).toBe("One size");
    expect(sizeHint([{ label: "S", stock: 1 }, { label: "XL", stock: 1 }])).toBe("Sizes S to XL");
    expect(sizeHint([{ label: "S", stock: 0 }])).toBe("");
  });
});

describe("withBrand", () => {
  it("adds Adidas once", () => {
    expect(withBrand("Samba OG")).toBe("Adidas Samba OG");
    expect(withBrand("Adidas Samba OG")).toBe("Adidas Samba OG");
  });
});
