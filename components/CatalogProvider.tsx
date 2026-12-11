"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { ListProduct } from "@/lib/types";

interface CatalogValue {
  items: ListProduct[];
  byId: Map<string, ListProduct>;
}
const Ctx = createContext<CatalogValue>({ items: [], byId: new Map() });

/** Lean catalogue so the list can price items and flag stale ones on the client. */
export function CatalogProvider({ items, children }: { items: ListProduct[]; children: ReactNode }) {
  const value = useMemo(() => ({ items, byId: new Map(items.map((c) => [c.id, c])) }), [items]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useCatalog = () => useContext(Ctx);
