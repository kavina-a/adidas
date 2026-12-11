"use client";

import { ProductGrid } from "@/components/product/ProductGrid";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/PageHeader";
import { ProductGridSkeleton } from "@/components/ui/Skeleton";
import { useHydrated, useStore } from "@/lib/store";
import { recentStore, savedStore } from "@/lib/stores";
import type { CardData } from "@/lib/types";

/** Shows the cards whose ids are in the visitor's saved or recently-viewed list (kept on their device). */
export function IdGrid({
  cards,
  source,
  empty,
}: {
  cards: CardData[];
  source: "saved" | "recent";
  empty: { title: string; body: string; cta: string };
}) {
  const ids = useStore(source === "saved" ? savedStore : recentStore);
  const hydrated = useHydrated();
  if (!hydrated) return <ProductGridSkeleton count={4} />;
  const items = ids.map((id) => cards.find((c) => c.id === id)).filter((c): c is CardData => !!c);
  if (items.length === 0) {
    return <EmptyState title={empty.title} body={empty.body} action={<ButtonLink href="/shop">{empty.cta}</ButtonLink>} />;
  }
  return <ProductGrid products={items} priorityCount={0} />;
}
