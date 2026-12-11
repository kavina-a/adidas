"use client";

import { useSyncExternalStore } from "react";
import type { z } from "zod";

/**
 * Tiny external stores on top of useSyncExternalStore. Server render and the
 * first client render both see `initial`, so there is never a hydration
 * mismatch; real values appear right after hydration.
 */

export interface Store<T> {
  get(): T;
  getServer(): T;
  set(next: T | ((prev: T) => T)): void;
  subscribe(cb: () => void): () => void;
}

export function createMemoryStore<T>(initial: T): Store<T> {
  let value = initial;
  const listeners = new Set<() => void>();
  return {
    get: () => value,
    getServer: () => initial,
    set(next) {
      value = typeof next === "function" ? (next as (p: T) => T)(value) : next;
      listeners.forEach((l) => l());
    },
    subscribe(cb) {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
  };
}

/**
 * Persisted in localStorage under a versioned key. Bad or tampered data is
 * ignored (we fall back to `initial`), and a blocked/full localStorage just
 * means the value lives in memory for this visit.
 */
export function createPersistedStore<T>(opts: { key: string; schema: z.ZodType<T>; initial: T }): Store<T> {
  const { key, schema, initial } = opts;
  const listeners = new Set<() => void>();
  let value = initial;
  let lastRaw: string | null | undefined; // undefined = never read
  let storageBroken = false;

  function read(): T {
    if (typeof window === "undefined" || storageBroken) return value;
    let raw: string | null;
    try {
      raw = window.localStorage.getItem(key);
    } catch {
      storageBroken = true;
      return value;
    }
    if (raw === lastRaw) return value;
    lastRaw = raw;
    if (raw === null) {
      value = initial;
      return value;
    }
    try {
      const parsed = schema.safeParse(JSON.parse(raw));
      value = parsed.success ? parsed.data : initial;
    } catch {
      value = initial;
    }
    return value;
  }

  const emit = () => listeners.forEach((l) => l());
  const onStorage = (e: StorageEvent) => {
    if (e.key === key || e.key === null) emit();
  };

  return {
    get: read,
    getServer: () => initial,
    set(next) {
      const resolved = typeof next === "function" ? (next as (p: T) => T)(read()) : next;
      value = resolved;
      try {
        const raw = JSON.stringify(resolved);
        window.localStorage.setItem(key, raw);
        lastRaw = raw;
      } catch {
        storageBroken = true;
      }
      emit();
    },
    subscribe(cb) {
      if (listeners.size === 0 && typeof window !== "undefined") window.addEventListener("storage", onStorage);
      listeners.add(cb);
      return () => {
        listeners.delete(cb);
        if (listeners.size === 0 && typeof window !== "undefined") window.removeEventListener("storage", onStorage);
      };
    },
  };
}

export function useStore<T>(store: Store<T>): T {
  return useSyncExternalStore(store.subscribe, store.get, store.getServer);
}

const noop = () => () => {};
/** False during server render and hydration, true afterwards. */
export function useHydrated(): boolean {
  return useSyncExternalStore(noop, () => true, () => false);
}
