"use client";

import { z } from "zod";
import { createMemoryStore, createPersistedStore } from "./store";
import type { ListItem } from "./types";

/** Bump the version suffix if the stored shape ever changes; old data is then ignored safely. */
const KEY = (name: string) => `resale:${name}:v1`;

const ListItemSchema = z.object({
  productId: z.string().min(1),
  size: z.string(),
  qty: z.number().int().min(1).max(99),
});

export const listStore = createPersistedStore<ListItem[]>({
  key: KEY("list"),
  schema: z.array(ListItemSchema).max(200),
  initial: [],
});

const idList = z.array(z.string()).max(500);
export const savedStore = createPersistedStore<string[]>({ key: KEY("saved"), schema: idList, initial: [] });
export const compareStore = createPersistedStore<string[]>({ key: KEY("compare"), schema: idList.max(4), initial: [] });
export const recentStore = createPersistedStore<string[]>({ key: KEY("recent"), schema: idList.max(24), initial: [] });

export interface Profile {
  name: string;
  town: string;
}
export const profileStore = createPersistedStore<Profile>({
  key: KEY("profile"),
  schema: z.object({ name: z.string().max(80), town: z.string().max(80) }),
  initial: { name: "", town: "" },
});

// ── Non-persisted UI state ────────────────────────────────────────────────
export interface UIState {
  listSheet: boolean;
  /** Product id whose size picker is open. */
  sizeSheetFor: string | null;
  /** The "your message is ready" sheet after tapping Send. */
  sentSheet: { url: string; message: string; index: number; total: number } | null;
}
export const uiStore = createMemoryStore<UIState>({ listSheet: false, sizeSheetFor: null, sentSheet: null });

export const openListSheet = () => uiStore.set((s) => ({ ...s, listSheet: true }));
export const closeListSheet = () => uiStore.set((s) => ({ ...s, listSheet: false }));
export const openSizeSheet = (productId: string) => uiStore.set((s) => ({ ...s, sizeSheetFor: productId }));
export const closeSizeSheet = () => uiStore.set((s) => ({ ...s, sizeSheetFor: null }));
export const closeSentSheet = () => uiStore.set((s) => ({ ...s, sentSheet: null }));

// ── Toasts ────────────────────────────────────────────────────────────────
export interface Toast {
  id: number;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}
export const toastStore = createMemoryStore<Toast[]>([]);
let toastId = 0;

export function showToast(message: string, action?: { label: string; run: () => void }, ms = action ? 6000 : 3000) {
  const id = ++toastId;
  const toast: Toast = { id, message, actionLabel: action?.label, onAction: action?.run };
  toastStore.set((list) => [...list.slice(-2), toast]);
  setTimeout(() => dismissToast(id), ms);
}
export function dismissToast(id: number) {
  toastStore.set((list) => list.filter((t) => t.id !== id));
}
