"use client";

import { track } from "./analytics";
import { addToList, itemKey, removeItem } from "./list";
import { compareStore, listStore, openSizeSheet, recentStore, savedStore, showToast } from "./stores";
import type { ListItem, ListProduct } from "./types";
import { copy } from "./copy";

export function inStockSizes(p: ListProduct) {
  return p.sizes.filter((s) => s.stock > 0);
}

export function isPurchasable(p: ListProduct) {
  return p.status === "available" && inStockSizes(p).length > 0;
}

/** Add one size to the list, merging and capping at stock. Returns false if nothing was added. */
export function addSizeToList(p: ListProduct, size: string, qty = 1): boolean {
  const stock = p.sizes.find((s) => s.label === size)?.stock ?? 0;
  const result = addToList(listStore.get(), p.id, size, qty, stock);
  if (result.added > 0) {
    listStore.set(result.items);
    track("add_to_list", { product: p.slug, size, qty: result.added });
    showToast(copy.toast.added(p.name, size));
    if (result.capped) showToast(copy.toast.capped(stock));
    return true;
  }
  showToast(copy.toast.capped(stock));
  return false;
}

/**
 * Quick add from a card. One size left: add straight away. Several: open the
 * size sheet so the buyer picks (never guess a size).
 */
export function quickAdd(p: ListProduct) {
  if (!isPurchasable(p)) return;
  const sizes = inStockSizes(p);
  if (sizes.length === 1) addSizeToList(p, sizes[0].label);
  else openSizeSheet(p.id);
}

export function removeFromList(item: ListItem) {
  const before = listStore.get();
  const index = before.findIndex((i) => itemKey(i) === itemKey(item));
  listStore.set(removeItem(before, itemKey(item)));
  showToast(copy.toast.removed, {
    label: copy.toast.undo,
    run: () =>
      listStore.set((now) => {
        if (now.some((i) => itemKey(i) === itemKey(item))) return now;
        const copyList = now.slice();
        copyList.splice(Math.min(index, copyList.length), 0, item);
        return copyList;
      }),
  });
}

export function clearList() {
  const before = listStore.get();
  if (before.length === 0) return;
  listStore.set([]);
  showToast(copy.toast.cleared, { label: copy.toast.undo, run: () => listStore.set(before) });
}

export function toggleSaved(p: Pick<ListProduct, "id" | "name">) {
  const has = savedStore.get().includes(p.id);
  savedStore.set((ids) => (has ? ids.filter((i) => i !== p.id) : [p.id, ...ids]));
  showToast(has ? copy.toast.unsaved(p.name) : copy.toast.saved(p.name));
}

/** 3 items on phones, 4 on bigger screens. */
export function compareLimit(): number {
  if (typeof window === "undefined") return 3;
  return window.matchMedia("(min-width: 768px)").matches ? 4 : 3;
}

export function toggleCompare(p: Pick<ListProduct, "id" | "slug" | "name">) {
  const ids = compareStore.get();
  if (ids.includes(p.id)) {
    compareStore.set(ids.filter((i) => i !== p.id));
    return;
  }
  const limit = compareLimit();
  if (ids.length >= limit) {
    showToast(copy.toast.compareFull(limit));
    return;
  }
  compareStore.set([...ids, p.id]);
  track("compare_add", { product: p.slug });
}

export function pushRecent(id: string) {
  recentStore.set((ids) => [id, ...ids.filter((i) => i !== id)].slice(0, 24));
}
