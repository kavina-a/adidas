"use client";

import { ExternalLink, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/PageHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/components/ui/cn";
import { quickAdd, isPurchasable } from "@/lib/actions";
import { copy } from "@/lib/copy";
import { formatAskingPrice, formatLKR, sizeHint, titleCaseCondition } from "@/lib/format";
import { useHydrated, useStore } from "@/lib/store";
import { compareStore } from "@/lib/stores";
import type { CardData } from "@/lib/types";

interface Row {
  key: string;
  label: string;
  cells: ReactNode[];
  raw: string[];
  best?: number[];
}

function bestIndexes(values: (number | null)[], mode: "min" | "max"): number[] {
  const nums = values.filter((v): v is number => v !== null);
  if (nums.length < 2) return [];
  const target = mode === "min" ? Math.min(...nums) : Math.max(...nums);
  if (nums.every((n) => n === target)) return [];
  return values.flatMap((v, i) => (v === target ? [i] : []));
}

export function ComparePage({ cards }: { cards: CardData[] }) {
  const ids = useStore(compareStore);
  const hydrated = useHydrated();
  const [diffOnly, setDiffOnly] = useState(false);
  const items = useMemo(() => ids.map((id) => cards.find((c) => c.id === id)).filter((c): c is CardData => !!c), [ids, cards]);

  const rows: Row[] = useMemo(() => {
    const r = copy.compare.rows;
    const text = (key: string, label: string, f: (c: CardData) => string): Row => ({ key, label, cells: items.map(f), raw: items.map(f) });
    return [
      { key: "price", label: r.price, cells: items.map((c) => <strong key={c.id} className="font-ui text-lg">{formatAskingPrice(c.priceLKR)}</strong>), raw: items.map((c) => String(c.priceLKR ?? "")), best: bestIndexes(items.map((c) => c.priceLKR), "min") },
      text("retail", r.retail, (c) => (c.price.retailLKR ? formatLKR(c.price.retailLKR) : "")),
      { key: "savingRs", label: r.savingRs, cells: items.map((c) => (c.price.showStrike ? formatLKR(c.price.savingLKR) : "None")), raw: items.map((c) => String(c.price.showStrike ? c.price.savingLKR : 0)), best: bestIndexes(items.map((c) => (c.price.showStrike ? c.price.savingLKR : 0)), "max") },
      { key: "savingPct", label: r.savingPct, cells: items.map((c) => (c.price.showStrike ? `${c.price.savingPct}%` : "None")), raw: items.map((c) => String(c.price.showStrike ? c.price.savingPct : 0)), best: bestIndexes(items.map((c) => (c.price.showStrike ? c.price.savingPct : 0)), "max") },
      text("condition", r.condition, (c) => (c.condition ? titleCaseCondition(c.condition) : "")),
      text("category", r.category, (c) => (c.category ? `${copy.categories[c.category].label}${c.line ? `, ${c.line}` : ""}` : "")),
      text("colour", r.colour, (c) => c.colour ?? ""),
      text("sizes", r.sizes, (c) => sizeHint(c.sizes).replace(/^Sizes? /, "") || "None in stock"),
      text("article", r.article, (c) => c.articleNo ?? "Not listed"),
    ];
  }, [items]);

  if (!hydrated) return <Skeleton className="h-96" />;
  if (items.length === 0) {
    return <EmptyState title={copy.compare.empty.title} body={copy.compare.empty.body} action={<ButtonLink href="/shop">{copy.compare.empty.cta}</ButtonLink>} />;
  }

  const visible = diffOnly ? rows.filter((row) => new Set(row.raw).size > 1) : rows;
  const th = "sticky left-0 z-10 w-28 min-w-28 border-b border-line bg-canvas px-3 py-3 text-left align-top font-ui text-xs font-extrabold uppercase tracking-wide text-muted md:w-40";
  const td = "min-w-[10.5rem] snap-start border-b border-line bg-white px-3 py-3 align-top text-sm md:min-w-0";

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <label className="flex min-h-11 cursor-pointer items-center gap-2.5 font-ui text-sm font-bold">
          <input type="checkbox" checked={diffOnly} onChange={(e) => setDiffOnly(e.target.checked)} className="size-5 accent-ink" />
          {copy.compare.differences}
        </label>
        <Button variant="ghost" size="sm" onClick={() => compareStore.set([])}>{copy.compare.clear}</Button>
      </div>
      {items.length < 2 ? <p className="mb-3 rounded-tile bg-accent-3/35 px-3 py-2 text-sm font-medium">{copy.compare.needTwo}</p> : null}

      <div className="-mx-4 snap-x snap-mandatory overflow-x-auto scroll-pl-28 md:mx-0 md:rounded-sheet" tabIndex={0} role="region" aria-label="Comparison table, scrolls sideways">
        <table className="w-full border-separate border-spacing-0 overflow-hidden bg-white md:rounded-sheet">
          <thead>
            <tr>
              <th scope="col" className={cn(th, "top-0")}><span className="sr-only">Item</span></th>
              {items.map((c) => (
                <th key={c.id} scope="col" className="min-w-[10.5rem] snap-start border-b border-line bg-white p-3 text-left align-top md:min-w-0">
                  <div className="relative">
                    <Link href={`/product/${c.slug}`} className="relative block aspect-[4/5] overflow-hidden rounded-card bg-canvas">
                      <Image src={c.cover.src} alt="" fill sizes="(min-width: 768px) 22vw, 170px" quality={65} className={cn("object-cover", c.status === "sold" && "opacity-60 grayscale")} />
                    </Link>
                    <button type="button" onClick={() => compareStore.set((x) => x.filter((i) => i !== c.id))} aria-label={copy.compare.remove(c.name)} className="absolute right-1.5 top-1.5 grid size-11 place-items-center rounded-pill bg-ink/85 text-white">
                      <X size={18} aria-hidden="true" />
                    </button>
                  </div>
                  <Link href={`/product/${c.slug}`} className="mt-2 block font-condensed text-2xl leading-none">{c.name}</Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((row) => (
              <tr key={row.key}>
                <th scope="row" className={th}>{row.label}</th>
                {row.cells.map((cell, i) => {
                  const best = row.best?.includes(i);
                  return (
                    <td key={items[i].id} className={cn(td, best && "bg-accent-2/40 font-bold")}>
                      {cell}
                      {best ? <span className="mt-0.5 block font-ui text-[11px] font-extrabold uppercase text-success">{copy.compare.best}</span> : null}
                    </td>
                  );
                })}
              </tr>
            ))}
            <tr>
              <th scope="row" className={th}>{copy.compare.rows.link}</th>
              {items.map((c) => (
                <td key={c.id} className={td}>
                  {c.retailUrl ? (
                    <a href={c.retailUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1 font-ui text-sm font-bold underline underline-offset-4">
                      {copy.product.checkOriginal} <ExternalLink size={13} aria-hidden="true" />
                    </a>
                  ) : null}
                </td>
              ))}
            </tr>
            <tr>
              <th scope="row" className={cn(th, "border-b-0")}><span className="sr-only">Add</span></th>
              {items.map((c) => (
                <td key={c.id} className={cn(td, "border-b-0")}>
                  {isPurchasable(c) ? <Button size="sm" full onClick={() => quickAdd(c)}>{copy.compare.add}</Button> : <span className="text-sm text-muted">{c.status === "sold" ? "Sold" : "Reserved"}</span>}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
