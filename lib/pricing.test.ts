import { describe, expect, it } from "vitest";
import { badgeText, computePrice, sumLines, toLKR, type FxRates } from "./pricing";

const fx: FxRates = { LKR: 1, USD: 300, GBP: 380, EUR: 330, INR: 3.6, AED: 90.5 };
const price = (amount: number, currency: FxRates extends Record<infer C, number> ? C : never, priceLKR: number) =>
  computePrice({ priceLKR, retail: { amount, currency } }, fx);

describe("toLKR", () => {
  it("converts every currency and rounds to the nearest rupee", () => {
    expect(toLKR(100, "USD", fx)).toBe(30000);
    expect(toLKR(90, "GBP", fx)).toBe(34200);
    expect(toLKR(60, "EUR", fx)).toBe(19800);
    expect(toLKR(3999, "INR", fx)).toBe(14396); // 14396.4 → 14396
    expect(toLKR(36000, "LKR", fx)).toBe(36000);
    expect(toLKR(1.5, "INR", fx)).toBe(5); // 5.4 → 5
    expect(toLKR(1.65, "INR", fx)).toBe(6); // 5.94 → 6
  });
  it("treats LKR as 1 even if someone sets another rate", () => {
    expect(toLKR(500, "LKR", { ...fx, LKR: 99 })).toBe(500);
  });
});

describe("computePrice", () => {
  it("computes saving in rupees and percent", () => {
    const p = price(100, "USD", 24500);
    expect(p.retailLKR).toBe(30000);
    expect(p.savingLKR).toBe(5500);
    expect(p.savingPct).toBe(18);
    expect(p.showBadge).toBe(true);
    expect(p.showStrike).toBe(true);
    expect(badgeText(p)).toBe("-18%");
  });

  it("rounds the percentage", () => {
    expect(price(100, "USD", 29000).savingPct).toBe(3); // 3.33 → 3
    expect(price(100, "USD", 28350).savingPct).toBe(6); // 5.5 → 6
  });

  it("shows the badge from exactly 5% upward, not below", () => {
    const at5 = price(100, "USD", 28500); // exactly 5%
    expect(at5.savingPct).toBe(5);
    expect(at5.showBadge).toBe(true);
    const at4 = price(100, "USD", 28800); // 4%
    expect(at4.savingPct).toBe(4);
    expect(at4.showBadge).toBe(false);
    expect(at4.showStrike).toBe(true); // still cheaper, so the official price is shown
  });

  it("honours a custom badge threshold", () => {
    const p = computePrice({ priceLKR: 28800, retail: { amount: 100, currency: "USD" } }, fx, 4);
    expect(p.showBadge).toBe(true);
  });

  it("shows no badge and no strikethrough when our price equals the official price", () => {
    const p = price(28, "USD", 8400);
    expect(p.savingLKR).toBe(0);
    expect(p.savingPct).toBe(0);
    expect(p.showBadge).toBe(false);
    expect(p.showStrike).toBe(false);
  });

  it("never shows a negative badge when we are more expensive", () => {
    const p = price(30, "USD", 9500);
    expect(p.savingLKR).toBe(-500);
    expect(p.savingPct).toBe(-6);
    expect(p.showBadge).toBe(false);
    expect(p.showStrike).toBe(false);
  });

  it("labels foreign prices in their own currency with the rupee equivalent", () => {
    expect(price(100, "USD", 24500).retailLabel).toBe("Original: $100 (about Rs 30,000)");
    expect(price(90, "GBP", 24900).retailLabel).toBe("Original: £90 (about Rs 34,200)");
    expect(price(60, "EUR", 14900).retailLabel).toBe("Original: €60 (about Rs 19,800)");
    expect(price(3999, "INR", 12000).retailLabel).toBe("Original: ₹3,999 (about Rs 14,396)");
    expect(price(36000, "LKR", 28500).retailLabel).toBe("Original: Rs 36,000");
  });

  it("is safe if the official price converts to zero", () => {
    const p = computePrice({ priceLKR: 100, retail: { amount: 0.0001, currency: "USD" } }, fx);
    expect(p.showBadge).toBe(false);
    expect(p.showStrike).toBe(false);
    expect(p.savingPct).toBe(0);
  });
});

describe("sumLines", () => {
  it("totals and only counts savings where we're cheaper", () => {
    const r = sumLines([
      { qty: 2, priceLKR: 24500, retailLKR: 30000 },
      { qty: 1, priceLKR: 9500, retailLKR: 9000 }, // more expensive: no negative saving
    ]);
    expect(r.total).toBe(58500);
    expect(r.retailTotal).toBe(69000);
    expect(r.saved).toBe(11000);
  });
  it("is zero for an empty list", () => {
    expect(sumLines([])).toEqual({ total: 0, retailTotal: 0, saved: 0 });
  });
});
