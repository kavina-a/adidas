"use client";

import { Heart, Search, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { copy } from "@/lib/copy";
import { useStore } from "@/lib/store";
import { openListSheet, savedStore } from "@/lib/stores";
import { useListSummary } from "@/lib/useList";
import { siteConfig } from "@/site.config";
import { cn } from "@/components/ui/cn";
import { SearchBox } from "./SearchBox";

function CountBadge({ n }: { n: number }) {
  if (n <= 0) return null;
  return (
    <span
      key={n}
      className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 animate-bump place-items-center rounded-pill bg-accent-1 px-1 font-ui text-[11px] font-extrabold leading-none text-ink"
    >
      {n > 99 ? "99+" : n}
    </span>
  );
}

const iconBtn = "relative grid size-11 place-items-center rounded-pill text-white transition hover:bg-white/10 active:scale-95";

export function TopBar() {
  const pathname = usePathname();
  const saved = useStore(savedStore).length;
  const { count } = useListSummary();

  const links = [
    { href: "/shop", label: copy.nav.shop },
    { href: "/categories", label: copy.nav.categories },
    { href: "/how-it-works", label: "How it works" },
  ];

  return (
    <header className="sticky top-0 z-40 bg-ink text-white">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-1 px-3 md:h-16 md:gap-4 md:px-6">
        <Link href="/" aria-label={`${siteConfig.storeName}, home`} className="mr-auto min-w-0 truncate font-condensed text-[1.7rem] leading-none md:mr-0 md:text-3xl">
          <span aria-hidden="true" className="sm:hidden">{siteConfig.shortName}</span>
          <span aria-hidden="true" className="hidden sm:inline">{siteConfig.storeName}</span>
        </Link>

        <nav aria-label="Main" className="ml-2 hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={pathname.startsWith(l.href) ? "page" : undefined}
              className={cn(
                "rounded-pill px-3.5 py-2 font-ui text-sm font-bold text-white/80 transition hover:bg-white/10 hover:text-white",
                pathname.startsWith(l.href) && "bg-white/10 text-white",
              )}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <SearchBox id="topbar-search" className="mx-2 hidden max-w-md flex-1 md:block" />

        <Link href="/shop?focus=1" aria-label="Search" className={cn(iconBtn, "md:hidden")}>
          <Search size={22} aria-hidden="true" />
        </Link>
        <Link href="/saved" aria-label={`Saved items${saved ? `, ${saved}` : ""}`} className={iconBtn}>
          <Heart size={22} aria-hidden="true" />
          <CountBadge n={saved} />
        </Link>
        <button type="button" onClick={openListSheet} aria-label={`My list${count ? `, ${count} items` : ""}`} className={iconBtn}>
          <ShoppingBag size={22} aria-hidden="true" />
          <CountBadge n={count} />
        </button>
      </div>
    </header>
  );
}
