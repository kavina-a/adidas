import { describe, expect, it } from "vitest";
import { computePrice } from "./pricing";
import { addToList, changeSize, itemKey, removeItem, resolveList, setQty } from "./list";
import type { CardData } from "./types";

const fx = { LKR: 1, USD: 300, GBP: 380, EUR: 330, INR: 3.6, AED: 90.5 };
function card(over: Partial<CardData> = {}): CardData {
  return {
    id: "a",
    slug: "a",
    name: "A",
    category: "shoes",
    gender: "unisex",
    colour: "White",
    condition: "new-with-tags",
    cover: { src: "/products/a/1.webp", alt: "a" },
    sizes: [
      { label: "UK 7", stock: 2 },
      { label: "UK 8", stock: 0 },
    ],
    priceLKR: 24500,
    retailCurrency: "USD",
    retailUrl: "https://www.adidas.com/",
    price: computePrice({ priceLKR: 24500, retail: { amount: 100, currency: "USD" } }, fx),
    status: "available",
    featured: false,
    addedAt: "2026-12-01",
    tags: [],
    demo: false,
    ...over,
  };
}

describe("addToList", () => {
  it("adds a new line", () => {
    const r = addToList([], "a", "UK 7", 1, 2);
    expect(r.items).toEqual([{ productId: "a", size: "UK 7", qty: 1 }]);
    expect(r.added).toBe(1);
    expect(r.capped).toBe(false);
  });
  it("merges the same item and size into one line", () => {
    const r = addToList([{ productId: "a", size: "UK 7", qty: 1 }], "a", "UK 7", 1, 3);
    expect(r.items).toHaveLength(1);
    expect(r.items[0].qty).toBe(2);
  });
  it("keeps different sizes on separate lines", () => {
    const r = addToList([{ productId: "a", size: "UK 7", qty: 1 }], "a", "UK 9", 1, 3);
    expect(r.items).toHaveLength(2);
  });
  it("caps quantity at stock and says so", () => {
    const r = addToList([{ productId: "a", size: "UK 7", qty: 2 }], "a", "UK 7", 1, 2);
    expect(r.added).toBe(0);
    expect(r.capped).toBe(true);
    expect(r.items[0].qty).toBe(2);
    const r2 = addToList([], "a", "UK 7", 5, 2);
    expect(r2.items[0].qty).toBe(2);
    expect(r2.capped).toBe(true);
  });
});

describe("list edits", () => {
  const items = [
    { productId: "a", size: "UK 7", qty: 1 },
    { productId: "a", size: "UK 9", qty: 1 },
  ];
  it("sets quantity within bounds", () => {
    expect(setQty(items, itemKey(items[0]), 5, 3)[0].qty).toBe(3);
    expect(setQty(items, itemKey(items[0]), 0, 3)[0].qty).toBe(1);
  });
  it("removes a line", () => {
    expect(removeItem(items, itemKey(items[0]))).toHaveLength(1);
  });
  it("merges when changing to a size that is already listed", () => {
    const r = changeSize(items, itemKey(items[0]), "UK 9", 5);
    expect(r).toHaveLength(1);
    expect(r[0]).toEqual({ productId: "a", size: "UK 9", qty: 2 });
  });
});

describe("resolveList", () => {
  const cat = (...cards: CardData[]) => new Map(cards.map((c) => [c.id, c]));

  it("prices lines from the current catalogue", () => {
    const { lines, stale } = resolveList([{ productId: "a", size: "UK 7", qty: 2 }], cat(card()));
    expect(stale).toHaveLength(0);
    expect(lines[0].lineTotal).toBe(49000);
    expect(lines[0].maxQty).toBe(2);
  });
  it("flags sold items and leaves them out of the lines", () => {
    const r = resolveList([{ productId: "a", size: "UK 7", qty: 1 }], cat(card({ status: "sold" })));
    expect(r.lines).toHaveLength(0);
    expect(r.stale[0].reason).toBe("sold");
  });
  it("flags reserved items", () => {
    const r = resolveList([{ productId: "a", size: "UK 7", qty: 1 }], cat(card({ status: "reserved" })));
    expect(r.stale[0].reason).toBe("reserved");
  });
  it("flags a size that ran out of stock", () => {
    const r = resolveList([{ productId: "a", size: "UK 8", qty: 1 }], cat(card()));
    expect(r.stale[0].reason).toBe("size-sold-out");
  });
  it("flags a size that no longer exists", () => {
    const r = resolveList([{ productId: "a", size: "UK 99", qty: 1 }], cat(card()));
    expect(r.stale[0].reason).toBe("size-sold-out");
  });
  it("flags products that were removed from the catalogue", () => {
    const r = resolveList([{ productId: "gone", size: "M", qty: 1 }], cat(card()));
    expect(r.stale[0].reason).toBe("removed");
  });
  it("reduces quantity to the stock that is left instead of dropping the line", () => {
    const { lines } = resolveList([{ productId: "a", size: "UK 7", qty: 9 }], cat(card()));
    expect(lines[0].qty).toBe(2);
  });
});
