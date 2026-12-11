"use client";

import { useMemo } from "react";
import { Button } from "@/components/ui/Button";
import { Sheet } from "@/components/ui/Sheet";
import { cn } from "@/components/ui/cn";
import { copy } from "@/lib/copy";
import { availableLines, availableSizes, type ShopFilters } from "@/lib/filters";
import { CATEGORIES, GENDERS, type Category, type Gender } from "@/lib/schema";
import type { CardData } from "@/lib/types";

const pill = "inline-flex min-h-11 items-center rounded-pill border-2 px-4 font-ui text-sm font-bold transition active:scale-95";
const on = "border-ink bg-ink text-white";
const off = "border-line bg-white hover:border-ink";

function toggle<T>(list: T[], v: T): T[] {
  return list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="border-b border-line py-4 last:border-0">
      <legend className="mb-2.5 font-ui text-xs font-extrabold uppercase tracking-wider">{title}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

export function FilterSheet({
  cards,
  filters,
  count,
  onChange,
  onReset,
  onClose,
}: {
  cards: CardData[];
  filters: ShopFilters;
  count: number;
  onChange: (patch: Partial<ShopFilters>) => void;
  onReset: () => void;
  onClose: () => void;
}) {
  const sizes = useMemo(() => availableSizes(cards), [cards]);
  const lines = useMemo(() => availableLines(cards), [cards]);
  const num = (v: string) => (v === "" ? null : Math.max(0, Math.round(Number(v))) || null);
  const field = "min-h-12 w-full rounded-tile border border-line bg-white px-4 font-ui text-[15px] outline-none focus:border-ink";

  return (
    <Sheet
      title={copy.shop.sheet.title}
      onClose={onClose}
      size="lg"
      footer={
        <div className="flex gap-2">
          <Button variant="secondary" onClick={onReset}>{copy.shop.sheet.reset}</Button>
          <Button full onClick={onClose}>{copy.shop.sheet.show(count)}</Button>
        </div>
      }
    >
      <Group title={copy.shop.sheet.category}>
        {CATEGORIES.map((c: Category) => (
          <button key={c} type="button" aria-pressed={filters.categories.includes(c)} onClick={() => onChange({ categories: toggle(filters.categories, c) })} className={cn(pill, filters.categories.includes(c) ? on : off)}>
            {copy.categories[c].label}
          </button>
        ))}
      </Group>
      <Group title={copy.shop.sheet.gender}>
        {GENDERS.map((g: Gender) => (
          <button key={g} type="button" aria-pressed={filters.genders.includes(g)} onClick={() => onChange({ genders: toggle(filters.genders, g) })} className={cn(pill, filters.genders.includes(g) ? on : off)}>
            {copy.shop.genders[g]}
          </button>
        ))}
      </Group>
      <Group title={copy.shop.sheet.size}>
        {sizes.map((s) => (
          <button key={s} type="button" aria-pressed={filters.sizes.includes(s)} onClick={() => onChange({ sizes: toggle(filters.sizes, s) })} className={cn(pill, "min-w-14 justify-center px-3", filters.sizes.includes(s) ? on : off)}>
            {s}
          </button>
        ))}
      </Group>
      <fieldset className="border-b border-line py-4">
        <legend className="mb-2.5 font-ui text-xs font-extrabold uppercase tracking-wider">{copy.shop.sheet.price}</legend>
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="mb-1 block text-xs text-muted">{copy.shop.sheet.min}</span>
            <input inputMode="numeric" pattern="[0-9]*" value={filters.minPrice ?? ""} onChange={(e) => onChange({ minPrice: num(e.target.value) })} className={field} placeholder="0" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs text-muted">{copy.shop.sheet.max}</span>
            <input inputMode="numeric" pattern="[0-9]*" value={filters.maxPrice ?? ""} onChange={(e) => onChange({ maxPrice: num(e.target.value) })} className={field} placeholder="Any" />
          </label>
        </div>
      </fieldset>
      <Group title={copy.shop.sheet.discount}>
        {[0, 10, 20, 30].map((d) => (
          <button key={d} type="button" aria-pressed={filters.minDiscount === d} onClick={() => onChange({ minDiscount: d })} className={cn(pill, filters.minDiscount === d ? on : off)}>
            {d === 0 ? "Any" : `${d}% or more`}
          </button>
        ))}
      </Group>
      {lines.length > 0 ? (
        <Group title={copy.shop.sheet.line}>
          {lines.map((l) => (
            <button key={l} type="button" aria-pressed={filters.lines.includes(l)} onClick={() => onChange({ lines: toggle(filters.lines, l) })} className={cn(pill, filters.lines.includes(l) ? on : off)}>
              {l}
            </button>
          ))}
        </Group>
      ) : null}
      <div className="py-4">
        <label className="flex min-h-12 cursor-pointer items-center justify-between gap-3 font-ui text-[15px] font-bold">
          {copy.shop.sheet.hideSold}
          <input type="checkbox" role="switch" checked={filters.hideSold} onChange={(e) => onChange({ hideSold: e.target.checked })} className="size-6 accent-ink" />
        </label>
      </div>
    </Sheet>
  );
}
