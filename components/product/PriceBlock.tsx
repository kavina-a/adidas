import { ExternalLink } from "lucide-react";
import { DiscountBadge } from "@/components/ui/Badge";
import { copy } from "@/lib/copy";
import { formatAED, formatAskingPrice, formatLKR } from "@/lib/format";
import { badgeText, type PriceInfo } from "@/lib/pricing";
import type { DubaiPrice } from "@/lib/schema";

export interface PriceBlockProps {
  priceLKR: number | null;
  bundlePriceLKR?: number;
  price: PriceInfo;
  dubai?: DubaiPrice;
  sold?: boolean;
}

function hasDubai(d?: DubaiPrice): boolean {
  if (!d) return false;
  return !!(
    d.priceAed ||
    d.priceLkr ||
    d.salePriceAed ||
    d.salePriceLkr ||
    d.tagWasAed ||
    d.tagNowAed ||
    d.note ||
    (d.sourceLinks && d.sourceLinks.length)
  );
}

function MoneyLine({ label, aed, lkr }: { label: string; aed?: number | null; lkr?: number | null }) {
  if (aed == null && lkr == null) return null;
  const parts: string[] = [];
  if (aed != null) parts.push(formatAED(aed));
  if (lkr != null) parts.push(formatLKR(lkr));
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right font-ui font-bold">{parts.join(" · ")}</dd>
    </div>
  );
}

export function PriceBlock({ priceLKR, bundlePriceLKR, price, dubai, sold }: PriceBlockProps) {
  const dubaiBlock = hasDubai(dubai);
  return (
    <div className="space-y-4">
      <div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <p className="font-ui text-4xl font-extrabold leading-none" data-testid="price">
            {formatAskingPrice(priceLKR)}
          </p>
          {price.showStrike && priceLKR != null ? (
            <s className="font-ui text-xl font-medium text-muted" data-testid="retail-price">
              {formatLKR(price.retailLKR)}
            </s>
          ) : null}
          {price.showBadge && !sold ? <DiscountBadge text={badgeText(price)} className="text-sm" /> : null}
        </div>
        {bundlePriceLKR != null ? (
          <p className="mt-2 font-ui text-base font-bold" data-testid="bundle-price">
            {copy.product.bundle}: {formatLKR(bundlePriceLKR)}
            {priceLKR != null ? <span className="ml-2 text-sm font-medium text-muted">({formatLKR(priceLKR)} {copy.product.each})</span> : null}
          </p>
        ) : null}
        {price.showStrike && !sold && priceLKR != null ? (
          <p className="mt-2 font-ui text-base font-bold text-success">
            {copy.card.youSave(price.savingLKR)}
            {price.showBadge ? ` (${price.savingPct}%)` : ""}
          </p>
        ) : null}
      </div>

      {dubaiBlock ? (
        <div className="rounded-card border border-line bg-white p-4" data-testid="dubai-price">
          <p className="font-ui text-xs font-extrabold uppercase tracking-wider text-muted">{copy.product.dubai}</p>
          <dl className="mt-3 space-y-2 text-sm">
            <MoneyLine label={copy.product.dubaiFull} aed={dubai?.priceAed} lkr={dubai?.priceLkr} />
            <MoneyLine label={copy.product.dubaiSale} aed={dubai?.salePriceAed} lkr={dubai?.salePriceLkr} />
            {dubai?.tagWasAed != null || dubai?.tagNowAed != null ? (
              <div className="flex justify-between gap-4">
                <dt className="text-muted">{copy.product.dubaiTag}</dt>
                <dd className="text-right font-ui font-bold">
                  {dubai.tagWasAed != null ? `${copy.product.dubaiWas} ${formatAED(dubai.tagWasAed)}` : ""}
                  {dubai.tagWasAed != null && dubai.tagNowAed != null ? " · " : ""}
                  {dubai.tagNowAed != null ? `${copy.product.dubaiNow} ${formatAED(dubai.tagNowAed)}` : ""}
                </dd>
              </div>
            ) : null}
          </dl>
          {dubai?.note ? <p className="mt-3 text-xs leading-relaxed text-muted">{dubai.note}</p> : null}
          {dubai?.sourceLinks?.length ? (
            <ul className="mt-3 space-y-1">
              {dubai.sourceLinks.map((href) => (
                <li key={href}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-1.5 font-ui text-sm font-bold underline underline-offset-4"
                  >
                    {copy.product.checkOriginal}
                    <ExternalLink size={14} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
