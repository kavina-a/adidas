"use client";

import { useMemo } from "react";
import { useCatalog } from "@/components/CatalogProvider";
import { siteConfig } from "@/site.config";
import { resolveList, type ResolvedLine, type StaleLine } from "./list";
import { sumLines } from "./pricing";
import { useStore } from "./store";
import { listStore, profileStore } from "./stores";
import { planMessages, type MessageLine, type SendPlan } from "./whatsapp";

export interface ListSummary {
  lines: ResolvedLine[];
  stale: StaleLine[];
  /** Everything stored, including flagged items (for the badge count in the header). */
  storedCount: number;
  count: number;
  total: number;
  saved: number;
  plan: SendPlan;
  name: string;
  town: string;
}

export function toMessageLine(l: ResolvedLine): MessageLine {
  return {
    name: l.product.name,
    colour: l.product.colour,
    slug: l.product.slug,
    size: l.size?.label,
    qty: l.qty,
    unitPrice: l.unitPrice,
    unitRetail: l.unitRetail,
    showRetail: l.product.price.showStrike,
  };
}

/** The visitor's list, priced against the current catalogue, with the WhatsApp plan ready to send. */
export function useListSummary(): ListSummary {
  const items = useStore(listStore);
  const { name, town } = useStore(profileStore);
  const { byId } = useCatalog();
  return useMemo(() => {
    const { lines, stale } = resolveList(items, byId);
    const { total, saved } = sumLines(
      lines
        .filter((l) => l.unitPrice != null)
        .map((l) => ({ qty: l.qty, priceLKR: l.unitPrice as number, retailLKR: l.unitRetail })),
    );
    const plan = planMessages({
      number: siteConfig.whatsappNumber,
      storeName: siteConfig.storeName,
      siteUrl: siteConfig.siteUrl,
      lines: lines.map(toMessageLine),
      name,
      town,
      maxLength: siteConfig.whatsappMaxUrlLength,
      batchSize: siteConfig.whatsappBatchSize,
    });
    const count = lines.reduce((n, l) => n + l.qty, 0);
    return { lines, stale, storedCount: items.length, count, total, saved, plan, name, town };
  }, [items, byId, name, town]);
}
