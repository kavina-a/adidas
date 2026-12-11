"use client";

import { AlertTriangle, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { QtyStepper } from "@/components/ui/QtyStepper";
import { Button, ButtonLink } from "@/components/ui/Button";
import { clearList, removeFromList } from "@/lib/actions";
import { copy } from "@/lib/copy";
import { compareSizeLabels, formatLKR } from "@/lib/format";
import { changeSize, itemKey, setQty, STALE_TEXT, type ResolvedLine, type StaleLine } from "@/lib/list";
import { useStore } from "@/lib/store";
import { listStore, profileStore } from "@/lib/stores";
import type { ListSummary } from "@/lib/useList";

function Thumb({ src, name }: { src: string; name: string }) {
  return (
    <div className="relative size-20 shrink-0 overflow-hidden rounded-tile bg-canvas">
      <Image src={src} alt={name} fill sizes="80px" quality={60} className="object-cover" />
    </div>
  );
}

function Line({ l, onNavigate }: { l: ResolvedLine; onNavigate?: () => void }) {
  const key = itemKey(l.item);
  const sizes = [...l.product.sizes].filter((s) => s.stock > 0 || s.label === l.item.size).sort((a, b) => compareSizeLabels(a.label, b.label));
  return (
    <li className="flex gap-3 py-4" data-testid="list-line">
      <Link href={`/product/${l.product.slug}`} onClick={onNavigate} tabIndex={-1} aria-hidden="true">
        <Thumb src={l.product.cover.src} name="" />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <Link href={`/product/${l.product.slug}`} onClick={onNavigate} className="block truncate font-condensed text-xl leading-tight">
              {l.product.name}
            </Link>
            {l.product.colour ? <p className="truncate text-xs text-muted">{l.product.colour}</p> : null}
          </div>
          <button
            type="button"
            onClick={() => removeFromList(l.item)}
            aria-label={`${copy.list.remove} ${l.product.name}, size ${l.item.size}`}
            className="-mr-2 -mt-1 grid size-11 shrink-0 place-items-center rounded-pill text-muted transition hover:bg-canvas hover:text-danger"
          >
            <Trash2 size={18} aria-hidden="true" />
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="sr-only" htmlFor={`size-${key}`}>
            {copy.list.size}
          </label>
          <select
            id={`size-${key}`}
            value={l.item.size}
            onChange={(e) => {
              const next = l.product.sizes.find((s) => s.label === e.target.value);
              listStore.set((items) => changeSize(items, key, e.target.value, next?.stock ?? 0));
            }}
            className="min-h-11 rounded-pill border border-line bg-white px-4 font-ui text-sm font-bold"
          >
            {sizes.map((s) => (
              <option key={s.label} value={s.label}>
                {s.label}
              </option>
            ))}
          </select>
          <QtyStepper value={l.qty} max={l.maxQty} onChange={(n) => listStore.set((items) => setQty(items, key, n, l.maxQty))} label={`${copy.list.qty}, ${l.product.name}`} />
        </div>
        <p className="font-ui text-base font-extrabold">
          {l.lineTotal != null ? formatLKR(l.lineTotal) : copy.product.priceOnRequest}
          {l.qty > 1 && l.unitPrice != null ? <span className="ml-2 text-xs font-medium text-muted">{formatLKR(l.unitPrice)} each</span> : null}
        </p>
      </div>
    </li>
  );
}

function StaleRow({ s }: { s: StaleLine }) {
  return (
    <li className="flex gap-3 py-3" data-testid="stale-line">
      {s.product ? <Thumb src={s.product.cover.src} name="" /> : null}
      <div className="min-w-0 flex-1">
        <p className="truncate font-condensed text-xl leading-tight">{s.product?.name ?? "Item"}</p>
        <p className="text-xs text-muted">Size {s.item.size}</p>
        <p className="mt-1 flex items-start gap-1.5 text-sm font-medium text-warning">
          <AlertTriangle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
          {STALE_TEXT[s.reason]}
        </p>
      </div>
      <button
        type="button"
        onClick={() => removeFromList(s.item)}
        aria-label={`${copy.list.remove} ${s.product?.name ?? "item"}`}
        className="-mr-2 grid size-11 shrink-0 place-items-center rounded-pill text-muted hover:bg-white hover:text-danger"
      >
        <Trash2 size={18} aria-hidden="true" />
      </button>
    </li>
  );
}

export function ListEmpty({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="py-10 text-center">
      <p className="font-condensed text-4xl">{copy.list.empty.title}</p>
      <p className="mx-auto mt-2 max-w-xs text-muted">{copy.list.empty.body}</p>
      <ButtonLink href="/shop" className="mt-5" onClick={onNavigate}>
        {copy.list.empty.cta}
      </ButtonLink>
    </div>
  );
}

export function ListLines({ summary, onNavigate }: { summary: ListSummary; onNavigate?: () => void }) {
  const { lines, stale } = summary;
  return (
    <>
      {stale.length > 0 ? (
        <section aria-label={copy.list.flagged} className="mb-2 rounded-card bg-accent-3/30 px-4 py-2">
          <h3 className="pt-2 font-ui text-xs font-extrabold uppercase tracking-wider">{copy.list.flagged}</h3>
          <ul className="divide-y divide-ink/10">
            {stale.map((s) => (
              <StaleRow key={itemKey(s.item)} s={s} />
            ))}
          </ul>
        </section>
      ) : null}
      {lines.length > 0 ? (
        <ul className="divide-y divide-line">
          {lines.map((l) => (
            <Line key={itemKey(l.item)} l={l} onNavigate={onNavigate} />
          ))}
        </ul>
      ) : stale.length > 0 ? (
        <p className="py-3 text-sm text-muted">{copy.list.allFlagged}</p>
      ) : null}
    </>
  );
}

export function ListTotals({ summary }: { summary: ListSummary }) {
  if (summary.lines.length === 0) return null;
  return (
    <div className="rounded-card bg-canvas p-4">
      <div className="flex items-baseline justify-between">
        <span className="font-ui text-sm font-bold">{copy.list.subtotal}</span>
        <span className="font-ui text-2xl font-extrabold" data-testid="list-total">
          {formatLKR(summary.total)}
        </span>
      </div>
      {summary.saved > 0 ? <p className="mt-1 font-ui text-sm font-bold text-success">{copy.list.saved(summary.saved)}</p> : null}
      <p className="mt-2 text-xs text-muted">Delivery is confirmed with you on WhatsApp.</p>
    </div>
  );
}

export function ProfileFields() {
  const profile = useStore(profileStore);
  const field = "min-h-12 w-full rounded-tile border border-line bg-white px-4 text-[15px] outline-none focus:border-ink";
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div>
        <label htmlFor="p-name" className="mb-1 block font-ui text-xs font-bold">
          {copy.list.name}
        </label>
        <input
          id="p-name"
          autoComplete="name"
          value={profile.name}
          maxLength={80}
          onChange={(e) => profileStore.set((p) => ({ ...p, name: e.target.value }))}
          className={field}
        />
      </div>
      <div>
        <label htmlFor="p-town" className="mb-1 block font-ui text-xs font-bold">
          {copy.list.town}
        </label>
        <input
          id="p-town"
          autoComplete="address-level2"
          value={profile.town}
          maxLength={80}
          onChange={(e) => profileStore.set((p) => ({ ...p, town: e.target.value }))}
          className={field}
        />
      </div>
      <p className="text-xs text-muted sm:col-span-2">{copy.list.remembered}</p>
    </div>
  );
}

export function ClearListButton({ disabled }: { disabled?: boolean }) {
  return (
    <Button variant="ghost" size="sm" onClick={clearList} disabled={disabled} className="text-danger">
      <Trash2 size={16} aria-hidden="true" />
      {copy.list.clear}
    </Button>
  );
}
