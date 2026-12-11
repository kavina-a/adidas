"use client";

import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Stamp, Tag, DiscountBadge } from "@/components/ui/Badge";
import { HeartButton } from "@/components/ui/HeartButton";
import { cn } from "@/components/ui/cn";
import { quickAdd, toggleCompare, isPurchasable } from "@/lib/actions";
import { copy } from "@/lib/copy";
import { formatAskingPrice, formatLKR, sizeHint } from "@/lib/format";
import { enquiryUrl } from "@/lib/links";
import { badgeText } from "@/lib/pricing";
import { useStore } from "@/lib/store";
import { compareStore } from "@/lib/stores";
import type { CardData } from "@/lib/types";

export const CARD_IMAGE_SIZES = "(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw";

export function ProductCard({ product: p, priority = false, heading: Heading = "h3" }: { product: CardData; priority?: boolean; heading?: "h2" | "h3" }) {
  const comparing = useStore(compareStore).includes(p.id);
  const sold = p.status === "sold";
  const reserved = p.status === "reserved";
  const left = p.sizes.reduce((n, s) => n + Math.max(s.stock, 0), 0);
  const href = `/product/${p.slug}`;
  const hint = sizeHint(p.sizes);

  return (
    <article className="group relative flex w-full min-w-0 flex-col rounded-card bg-white p-2 shadow-card">
      <div className="relative">
        <Link href={href} tabIndex={-1} aria-hidden="true" className="relative block aspect-[4/5] overflow-hidden rounded-card bg-canvas">
          <Image
            src={p.cover.src}
            alt=""
            fill
            sizes={CARD_IMAGE_SIZES}
            quality={70}
            priority={priority}
            placeholder="blur"
            blurDataURL={p.cover.blur}
            className={cn(
              "object-cover transition duration-300 group-hover:scale-[1.03]",
              sold && "opacity-60 grayscale",
            )}
          />
          {sold ? (
            <span className="absolute inset-0 grid place-items-center bg-ink/20">
              <Stamp>{copy.card.sold}</Stamp>
            </span>
          ) : null}
          {reserved ? (
            <span className="absolute inset-0 grid place-items-center bg-ink/10">
              <Stamp tone="reserved">{copy.card.reserved}</Stamp>
            </span>
          ) : null}
        </Link>

        {p.price.showBadge && !sold ? (
          <DiscountBadge text={badgeText(p.price)} className="absolute left-2 top-2" />
        ) : null}
        <HeartButton product={p} className="absolute right-1.5 top-1.5" />
        {p.demo ? <Tag tone="light" className="absolute bottom-2 right-2">DEMO</Tag> : null}
        {!sold && !reserved && p.sizes.length > 0 && left > 0 && left <= 2 ? (
          <Tag className="absolute bottom-2 left-2">{copy.card.onlyLeft(left)}</Tag>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col px-1.5 pb-1 pt-2.5">
        <Heading className="font-condensed text-[1.35rem] leading-[1.05]">
          <Link href={href}>{p.name}</Link>
        </Heading>
        {p.colour ? <p className="mt-0.5 truncate text-xs text-muted">{p.colour}</p> : null}

        <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span className={cn("font-ui text-[1.15rem] font-extrabold leading-none", sold && "text-muted")}>{formatAskingPrice(p.priceLKR)}</span>
          {p.negotiable && !sold ? (
            <span className="font-ui text-[10px] font-extrabold uppercase tracking-wide text-muted">{copy.card.negotiable}</span>
          ) : null}
          {p.price.showStrike ? (
            <s className="font-ui text-xs font-medium text-muted" aria-label={`${copy.card.originalPrice} ${formatLKR(p.price.retailLKR)}`}>
              {formatLKR(p.price.retailLKR)}
            </s>
          ) : null}
        </div>
        {hint && !sold ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}

        <div className="relative z-10 mt-auto flex items-center justify-between gap-2 pt-2">
          {sold ? (
            <a
              href={enquiryUrl(`something like the ${p.name} (${p.colour})`)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-11 items-center font-ui text-xs font-bold underline underline-offset-2"
            >
              {copy.card.soldAsk}
            </a>
          ) : (
            <>
              <label className="flex min-h-11 min-w-0 cursor-pointer items-center gap-2 font-ui text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={comparing}
                  onChange={() => toggleCompare(p)}
                  aria-label={copy.card.compareAria(p.name)}
                  className="size-5 shrink-0 cursor-pointer accent-ink"
                />
                {copy.card.compare}
              </label>
              {isPurchasable(p) ? (
                <button
                  type="button"
                  onClick={() => quickAdd(p)}
                  aria-label={copy.card.addAria(p.name)}
                  className="inline-flex size-11 shrink-0 items-center justify-center gap-1 rounded-pill bg-ink font-ui text-sm font-bold text-white transition active:scale-95 md:w-auto md:px-3.5"
                >
                  <Plus size={16} aria-hidden="true" />
                  <span className="hidden md:inline">{copy.card.add}</span>
                </button>
              ) : (
                <Link href={href} className="inline-flex min-h-11 items-center rounded-pill border-2 border-ink px-3.5 font-ui text-xs font-bold">
                  Ask me
                </Link>
              )}
            </>
          )}
        </div>
      </div>
    </article>
  );
}
