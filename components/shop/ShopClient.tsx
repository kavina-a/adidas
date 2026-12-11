"use client";

import { Search, SlidersHorizontal, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ProductGrid } from "@/components/product/ProductGrid";
import { Button, buttonClasses } from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/ui/Icons";
import { cn } from "@/components/ui/cn";
import { track } from "@/lib/analytics";
import { copy } from "@/lib/copy";
import {
  DEFAULT_FILTERS,
  SORT_LABELS,
  activeFilterCount,
  filterAndSort,
  hasAnyFilter,
  parseFilters,
  serializeFilters,
  type ShopFilters,
  type SortKey,
} from "@/lib/filters";
import { enquiryUrl } from "@/lib/links";
import type { CardData } from "@/lib/types";
import { formatLKR } from "@/lib/format";
import { FilterSheet } from "./FilterSheet";

const chip = "inline-flex min-h-11 shrink-0 items-center rounded-pill border-2 px-4 font-ui text-sm font-bold transition active:scale-95";

export function ShopClient({ cards }: { cards: CardData[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const filters = useMemo(() => parseFilters(params), [params]);
  const [typed, setTyped] = useState<string | null>(null); // what's in the box while URL catches up
  const [sheet, setSheet] = useState(false);
  const [underOpen, setUnderOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const focusRequested = params.get("focus") === "1";

  useEffect(() => {
    if (focusRequested) input.current?.focus();
  }, [focusRequested]);

  const q = typed ?? filters.q;
  const live = useMemo(() => ({ ...filters, q }), [filters, q]);
  const results = useMemo(() => filterAndSort(cards, live), [cards, live]);

  function push(next: ShopFilters) {
    const qs = serializeFilters(next);
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    track("filter_used", { filters: activeFilterCount(next), sort: next.sort, search: next.q.trim() !== "" });
  }
  const update = (patch: Partial<ShopFilters>) => push({ ...filters, q: typed ?? filters.q, ...patch });

  function onType(value: string) {
    setTyped(value);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      push({ ...filters, q: value });
      setTyped(null);
    }, 350);
  }

  const n = activeFilterCount(live);
  const isAll = !hasAnyFilter(live);
  const chipOn = (on: boolean) => (on ? "border-ink bg-ink text-white" : "border-line bg-white text-ink hover:border-ink");

  return (
    <div>
      <div className="relative">
        <label htmlFor="shop-search" className="sr-only">Search the shop</label>
        <Search size={18} aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
        <input
          ref={input}
          id="shop-search"
          type="search"
          enterKeyHint="search"
          autoComplete="off"
          value={q}
          onChange={(e) => onType(e.target.value)}
          placeholder={copy.shop.searchPlaceholder}
          className="h-12 w-full rounded-pill border border-line bg-white pl-11 pr-4 font-ui text-[15px] outline-none focus:border-ink"
        />
      </div>

      <div className="hide-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0" role="group" aria-label="Quick filters">
        <button type="button" aria-pressed={isAll} onClick={() => push(DEFAULT_FILTERS)} className={cn(chip, chipOn(isAll))}>{copy.shop.chips.all}</button>
        <button type="button" aria-pressed={live.newIn} onClick={() => update({ newIn: !live.newIn, sort: "newest" })} className={cn(chip, chipOn(live.newIn))}>{copy.shop.chips.newIn}</button>
        <button type="button" aria-pressed={live.sort === "saving"} onClick={() => update({ sort: live.sort === "saving" ? "newest" : "saving" })} className={cn(chip, chipOn(live.sort === "saving"))}>{copy.shop.chips.savings}</button>
        <button type="button" aria-pressed={live.maxPrice !== null} aria-expanded={underOpen} onClick={() => setUnderOpen((o) => !o)} className={cn(chip, chipOn(live.maxPrice !== null))}>
          {live.maxPrice !== null ? `Under ${formatLKR(live.maxPrice)}` : copy.shop.chips.under}
        </button>
      </div>
      {underOpen ? (
        <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Maximum price">
          {copy.shop.underOptions.map((v) => (
            <button key={v} type="button" aria-pressed={live.maxPrice === v} onClick={() => { update({ maxPrice: live.maxPrice === v ? null : v }); setUnderOpen(false); }} className={cn(chip, "min-h-11", chipOn(live.maxPrice === v))}>
              {formatLKR(v)}
            </button>
          ))}
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Button variant="secondary" size="sm" onClick={() => setSheet(true)} aria-haspopup="dialog">
          <SlidersHorizontal size={16} aria-hidden="true" />
          {copy.shop.filters}{n ? ` (${n})` : ""}
        </Button>
        <label className="relative inline-flex">
          <span className="sr-only">{copy.shop.sort}</span>
          <select
            value={live.sort}
            onChange={(e) => update({ sort: e.target.value as SortKey })}
            className="min-h-11 appearance-none rounded-pill border-2 border-ink bg-white pl-4 pr-9 font-ui text-sm font-bold"
          >
            {(Object.keys(SORT_LABELS) as SortKey[]).map((k) => (
              <option key={k} value={k}>{SORT_LABELS[k]}</option>
            ))}
          </select>
          <span aria-hidden="true" className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs">▾</span>
        </label>
        <p className="ml-auto font-ui text-sm font-bold" aria-live="polite" data-testid="result-count">{copy.shop.results(results.length)}</p>
        {!isAll ? (
          <button type="button" onClick={() => { setTyped(null); push(DEFAULT_FILTERS); }} className="inline-flex min-h-11 items-center gap-1 font-ui text-sm font-bold underline underline-offset-4">
            <X size={14} aria-hidden="true" /> {copy.shop.clearAll}
          </button>
        ) : null}
      </div>

      <div className="mt-4">
        {results.length > 0 ? (
          <ProductGrid products={results} />
        ) : (
          <div className="rounded-sheet bg-white px-6 py-12 text-center shadow-card" data-testid="empty-state">
            <p className="font-condensed text-4xl md:text-5xl">{copy.shop.empty.title}</p>
            <p className="mx-auto mt-2 max-w-sm text-muted">{copy.shop.empty.body}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button variant="secondary" onClick={() => { setTyped(null); push(DEFAULT_FILTERS); }}>{copy.shop.empty.clear}</Button>
              <a href={enquiryUrl(live.q.trim() || copy.shop.askText)} target="_blank" rel="noopener noreferrer" className={buttonClasses({ variant: "whatsapp" })}>
                <WhatsAppIcon /> {copy.shop.empty.ask}
              </a>
            </div>
          </div>
        )}
      </div>

      {sheet ? (
        <FilterSheet cards={cards} filters={live} count={results.length} onChange={update} onReset={() => push({ ...DEFAULT_FILTERS, q: live.q })} onClose={() => setSheet(false)} />
      ) : null}
    </div>
  );
}
