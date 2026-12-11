"use client";

import { Heart, House, ShoppingBag, Store, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { WhatsAppIcon } from "@/components/ui/Icons";
import { cn } from "@/components/ui/cn";
import { useCatalog } from "@/components/CatalogProvider";
import { track } from "@/lib/analytics";
import { copy } from "@/lib/copy";
import { formatLKR } from "@/lib/format";
import { useStore } from "@/lib/store";
import { compareStore, openListSheet, savedStore, uiStore } from "@/lib/stores";
import { useListSummary } from "@/lib/useList";

function ListBar() {
  const s = useListSummary();
  if (s.count === 0 || s.plan.batches.length === 0) return null;
  const batch = s.plan.batches[0];
  const multi = s.plan.batches.length > 1;
  const label = `${copy.items(s.count)} · ${formatLKR(s.total)}`;

  return (
    <div className="pointer-events-auto flex w-full max-w-xl items-center gap-1 rounded-pill bg-ink-2 p-1.5 text-white shadow-float ring-1 ring-white/10 animate-fade-in">
      <button
        type="button"
        onClick={openListSheet}
        aria-label={`Open my list, ${label}`}
        className="relative grid size-12 shrink-0 place-items-center rounded-pill bg-ink-3 transition active:scale-95"
      >
        <ShoppingBag size={22} aria-hidden="true" />
        <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-pill bg-accent-1 px-1 font-ui text-[11px] font-extrabold text-ink">
          {s.count}
        </span>
      </button>
      {multi ? (
        <Link
          href="/list"
          className="flex min-h-12 flex-1 items-center justify-between gap-2 rounded-pill bg-[#25d366] px-4 text-ink transition active:scale-[0.98]"
        >
          <span className="min-w-0 leading-tight">
            <span className="block truncate font-ui text-sm font-extrabold">{copy.list.bar}</span>
            <span className="block truncate font-ui text-xs font-semibold opacity-80">{label} · long list</span>
          </span>
          <WhatsAppIcon />
        </Link>
      ) : (
        <a
          href={batch.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => {
            track("whatsapp_click", { items: s.count, total: s.total });
            uiStore.set((u) => ({ ...u, sentSheet: { url: batch.url, message: batch.message, index: 1, total: 1 } }));
          }}
          className="flex min-h-12 flex-1 items-center justify-between gap-2 rounded-pill bg-[#25d366] px-4 text-ink transition active:scale-[0.98]"
        >
          <span className="min-w-0 leading-tight">
            <span className="block truncate font-ui text-sm font-extrabold">{copy.list.bar}</span>
            <span className="block truncate font-ui text-xs font-semibold opacity-80">{label}</span>
          </span>
          <WhatsAppIcon />
        </a>
      )}
    </div>
  );
}

function CompareBar() {
  const ids = useStore(compareStore);
  const { byId } = useCatalog();
  if (ids.length === 0) return null;
  const items = ids.map((id) => byId.get(id)).filter((x): x is NonNullable<typeof x> => !!x);
  return (
    <div className="pointer-events-auto flex w-full max-w-xl items-center gap-2 rounded-pill bg-white p-1.5 pl-2 text-ink shadow-float ring-1 ring-ink/10 animate-fade-in">
      <ul className="flex flex-1 items-center gap-2" aria-label="Items to compare">
        {items.map((p) => (
          <li key={p.id} className="relative">
            <div className="relative size-11 overflow-hidden rounded-tile bg-canvas">
              <Image src={p.cover.src} alt="" fill sizes="44px" quality={50} className="object-cover" />
            </div>
            <button
              type="button"
              aria-label={copy.compare.remove(p.name)}
              onClick={() => compareStore.set((x) => x.filter((i) => i !== p.id))}
              className="absolute -right-1.5 -top-1.5 grid size-6 place-items-center rounded-pill bg-ink text-white ring-2 ring-white"
            >
              <X size={12} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
      <Link
        href="/compare"
        className="inline-flex min-h-11 shrink-0 items-center rounded-pill bg-ink px-5 font-ui text-sm font-bold text-white transition active:scale-95"
      >
        {copy.compare.bar(ids.length)}
      </Link>
    </div>
  );
}

const NAV = [
  { href: "/", label: copy.nav.home, Icon: House },
  { href: "/shop", label: copy.nav.shop, Icon: Store },
  { href: "/saved", label: copy.nav.saved, Icon: Heart },
  { href: "/list", label: copy.nav.list, Icon: ShoppingBag },
] as const;

function BottomNav() {
  const pathname = usePathname();
  const saved = useStore(savedStore).length;
  const { count } = useListSummary();
  const badge = (href: string) => (href === "/saved" ? saved : href === "/list" ? count : 0);
  return (
    <nav
      aria-label="Quick navigation"
      className="pointer-events-auto flex items-center gap-1 rounded-pill bg-ink p-1.5 shadow-float ring-1 ring-white/10 md:hidden"
    >
      {NAV.map(({ href, label, Icon }) => {
        const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
        const n = badge(href);
        return (
          <Link
            key={href}
            href={href}
            aria-label={n ? `${label}, ${n}` : label}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative flex h-12 items-center justify-center rounded-pill font-ui text-sm font-bold transition-[background-color,color,padding] duration-200 ease-out",
              active ? "gap-2 bg-white px-5 text-ink" : "w-12 text-white/80",
            )}
          >
            <Icon size={21} aria-hidden="true" />
            <span
              className={cn(
                "overflow-hidden whitespace-nowrap transition-[max-width,opacity] duration-200 ease-out",
                active ? "max-w-24 opacity-100" : "max-w-0 opacity-0",
              )}
            >
              {label}
            </span>
            {n > 0 ? (
              <span
                key={n}
                aria-hidden="true"
                className="absolute right-0.5 top-0.5 grid h-[18px] min-w-[18px] animate-bump place-items-center rounded-pill bg-accent-1 px-1 font-ui text-[10px] font-extrabold text-ink"
              >
                {n}
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}

/**
 * One fixed stack at the bottom: compare bar, list bar, then the floating nav.
 * Stacked in a single flex column so they can never overlap each other.
 */
export function BottomDock() {
  const pathname = usePathname();
  const onProduct = pathname.startsWith("/product/");
  const hideList = pathname === "/list";
  const hideCompare = pathname === "/compare";
  // The product page has its own sticky action bar; it publishes its height here.
  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex flex-col items-center gap-2 px-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)]"
      style={{ bottom: "var(--action-bar-h, 0px)" }}
    >
      {!hideCompare ? <CompareBar /> : null}
      {!hideList ? <ListBar /> : null}
      {!onProduct ? <BottomNav /> : null}
    </div>
  );
}

