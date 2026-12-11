import { ExternalLink } from "lucide-react";
import { DiscountBadge } from "@/components/ui/Badge";
import { sourceHref, sourceLabel } from "@/lib/catalog";
import { copy } from "@/lib/copy";
import { formatAskingPrice, formatLKR } from "@/lib/format";
import { badgeText, type PriceInfo } from "@/lib/pricing";
import type { DubaiPrice } from "@/lib/schema";

export interface PriceBlockProps {
  priceLKR: number | null;
  bundlePriceLKR?: number;
  negotiable?: boolean;
  price: PriceInfo;
  dubai?: DubaiPrice;
  sold?: boolean;
}

export function PriceBlock({ priceLKR, bundlePriceLKR, negotiable, price, dubai, sold }: PriceBlockProps) {
  const links = dubai?.sourceLinks ?? [];
  return (
    <div className="space-y-4">
      <div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <p className="font-ui text-4xl font-extrabold leading-none" data-testid="price">
            {formatAskingPrice(priceLKR)}
          </p>
          {negotiable && !sold ? (
            <span className="inline-flex items-center rounded-pill bg-accent-3 px-2.5 py-1 font-ui text-xs font-extrabold uppercase tracking-wide" data-testid="negotiable">
              {copy.card.negotiable}
            </span>
          ) : null}
          {price.showBadge && !sold ? <DiscountBadge text={badgeText(price)} className="text-sm" /> : null}
        </div>
        {price.showStrike && priceLKR != null ? (
          <p className="mt-2 text-sm text-muted" data-testid="original-price">
            <span className="mr-2 font-ui text-xs font-extrabold uppercase tracking-wider">{copy.card.originalPrice}</span>
            <s className="font-ui font-medium">{formatLKR(price.retailLKR)}</s>
            {price.retailOriginal ? <span className="ml-1.5 text-xs">({price.retailOriginal})</span> : null}
          </p>
        ) : null}
        {bundlePriceLKR != null ? (
          <p className="mt-2 font-ui text-base font-bold" data-testid="bundle-price">
            {copy.product.bundle}: {formatLKR(bundlePriceLKR)}
            {priceLKR != null ? (
              <span className="ml-2 text-sm font-medium text-muted">
                ({formatLKR(priceLKR)} {copy.product.each})
              </span>
            ) : null}
          </p>
        ) : null}
      </div>

      {links.length ? (
        <ul className="space-y-1" data-testid="original-links">
          {links.map((link) => (
            <li key={sourceHref(link)}>
              <a
                href={sourceHref(link)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-1.5 font-ui text-sm font-bold underline underline-offset-4"
              >
                {sourceLabel(link)}
                <ExternalLink size={14} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
