import type { CardSize, ListItem, ListProduct } from "./types";

export type StaleReason = "removed" | "sold" | "reserved" | "size-sold-out";

export interface ResolvedLine {
  item: ListItem;
  product: ListProduct;
  size: CardSize | null;
  /** Quantity after capping to current stock. */
  qty: number;
  maxQty: number;
  unitPrice: number | null;
  unitRetail: number;
  lineTotal: number | null;
}

export interface StaleLine {
  item: ListItem;
  product: ListProduct | null;
  reason: StaleReason;
}

export const STALE_TEXT: Record<StaleReason, string> = {
  removed: "No longer in the shop. Not included in your message.",
  sold: "Sold. Not included in your message.",
  reserved: "Reserved for another buyer. Not included in your message.",
  "size-sold-out": "This size has sold out. Pick another size or remove it. Not included in your message.",
};

export const itemKey = (i: Pick<ListItem, "productId" | "size">) => `${i.productId}::${i.size}`;

/**
 * Turn the stored list (ids, sizes, quantities only) into priced lines using the
 * CURRENT catalogue. Anything that has sold, been reserved or lost its size is
 * separated out so it is flagged in the UI and left out of the message.
 */
export function resolveList(
  items: ListItem[],
  catalogue: Map<string, ListProduct>,
): { lines: ResolvedLine[]; stale: StaleLine[] } {
  const lines: ResolvedLine[] = [];
  const stale: StaleLine[] = [];
  for (const item of items) {
    const product = catalogue.get(item.productId) ?? null;
    if (!product) {
      stale.push({ item, product: null, reason: "removed" });
      continue;
    }
    if (product.status === "sold") {
      stale.push({ item, product, reason: "sold" });
      continue;
    }
    if (product.status === "reserved") {
      stale.push({ item, product, reason: "reserved" });
      continue;
    }
    const size = product.sizes.find((s) => s.label === item.size) ?? null;
    if (!size || size.stock <= 0) {
      stale.push({ item, product, reason: "size-sold-out" });
      continue;
    }
    const qty = Math.min(Math.max(1, item.qty), size.stock);
    const unitPrice = product.priceLKR;
    lines.push({
      item,
      product,
      size,
      qty,
      maxQty: size.stock,
      unitPrice,
      unitRetail: product.price.retailLKR,
      lineTotal: unitPrice != null ? unitPrice * qty : null,
    });
  }
  return { lines, stale };
}

export interface AddResult {
  items: ListItem[];
  /** How many were actually added (0 if already at the cap). */
  added: number;
  /** True when the requested quantity was reduced to fit stock. */
  capped: boolean;
}

/** Same product + size merges into one line; quantity never exceeds stock. */
export function addToList(items: ListItem[], productId: string, size: string, qty: number, stock: number): AddResult {
  const want = Math.max(1, Math.floor(qty));
  const idx = items.findIndex((i) => i.productId === productId && i.size === size);
  const current = idx >= 0 ? items[idx].qty : 0;
  const next = Math.min(current + want, Math.max(stock, 0));
  const added = next - current;
  const capped = current + want > stock;
  if (added <= 0) return { items, added: 0, capped: true };
  if (idx >= 0) {
    const copy = items.slice();
    copy[idx] = { ...copy[idx], qty: next };
    return { items: copy, added, capped };
  }
  return { items: [...items, { productId, size, qty: next }], added, capped };
}

export function setQty(items: ListItem[], key: string, qty: number, stock: number): ListItem[] {
  const q = Math.min(Math.max(1, Math.floor(qty)), Math.max(stock, 1));
  return items.map((i) => (itemKey(i) === key ? { ...i, qty: q } : i));
}

export function removeItem(items: ListItem[], key: string): ListItem[] {
  return items.filter((i) => itemKey(i) !== key);
}

/** Switch a line to another size. If that size is already in the list the two lines merge. */
export function changeSize(items: ListItem[], key: string, newSize: string, stockOfNew: number): ListItem[] {
  const target = items.find((i) => itemKey(i) === key);
  if (!target || target.size === newSize) return items;
  const without = items.filter((i) => itemKey(i) !== key);
  return addToList(without, target.productId, newSize, target.qty, stockOfNew).items;
}
