import { ExternalLink, Info } from "lucide-react";
import { DiscountBadge } from "@/components/ui/Badge";
import { Popover } from "@/components/ui/Popover";
import { copy } from "@/lib/copy";
import { formatDate, formatLKR } from "@/lib/format";
import { badgeText, type PriceInfo } from "@/lib/pricing";
import type { Currency } from "@/lib/schema";
import { siteConfig } from "@/site.config";

export interface PriceBlockProps {
  priceLKR: number;
  price: PriceInfo;
  retail: { amount: number; currency: Currency; url: string; checkedAt: string };
  sold?: boolean;
}

export function PriceBlock({ priceLKR, price, retail, sold }: PriceBlockProps) {
  const rate = retail.currency === "LKR" ? null : siteConfig.fxRates[retail.currency];
  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <p className="font-ui text-4xl font-extrabold leading-none" data-testid="price">
          {formatLKR(priceLKR)}
        </p>
        {price.showStrike ? (
          <s className="font-ui text-xl font-medium text-muted" data-testid="retail-price">
            {formatLKR(price.retailLKR)}
          </s>
        ) : null}
        {price.showBadge && !sold ? <DiscountBadge text={badgeText(price)} className="text-sm" /> : null}
      </div>
      {price.showStrike && !sold ? (
        <p className="mt-2 font-ui text-base font-bold text-success">
          {copy.card.youSave(price.savingLKR)}
          {price.showBadge ? ` (${price.savingPct}%)` : ""}
        </p>
      ) : null}

      <Popover label={copy.product.how} trigger={<><Info size={16} aria-hidden="true" />{copy.product.how}</>}>
        <dl className="space-y-2">
          <div className="flex justify-between gap-4">
            <dt className="text-muted">{copy.product.howOfficial}</dt>
            <dd className="text-right font-ui font-bold">
              {price.retailOriginal} ({retail.currency})
            </dd>
          </div>
          {rate !== null ? (
            <div className="flex justify-between gap-4">
              <dt className="text-muted">{copy.product.howRate}</dt>
              <dd className="text-right font-ui font-bold">
                1 {retail.currency} = {formatLKR(rate)}
              </dd>
            </div>
          ) : null}
          <div className="flex justify-between gap-4">
            <dt className="text-muted">In rupees</dt>
            <dd className="text-right font-ui font-bold">{formatLKR(price.retailLKR)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted">{copy.product.howChecked}</dt>
            <dd className="text-right font-ui font-bold">{formatDate(retail.checkedAt)}</dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-line pt-2">
            <dt className="text-muted">Our price</dt>
            <dd className="text-right font-ui font-bold">{formatLKR(priceLKR)}</dd>
          </div>
          {price.showStrike ? (
            <div className="flex justify-between gap-4">
              <dt className="text-muted">You save</dt>
              <dd className="text-right font-ui font-bold text-success">
                {formatLKR(price.savingLKR)} ({price.savingPct}%)
              </dd>
            </div>
          ) : null}
        </dl>
        <p className="mt-3 text-xs text-muted">{copy.product.howNote}</p>
        <a
          href={retail.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex min-h-11 items-center gap-1.5 font-ui text-sm font-bold underline underline-offset-4"
        >
          {copy.product.howLink}
          <ExternalLink size={14} aria-hidden="true" />
        </a>
      </Popover>
    </div>
  );
}
