import { ExternalLink } from "lucide-react";
import { copy } from "@/lib/copy";
import { formatLKR } from "@/lib/format";
import type { Product } from "@/lib/schema";

export function ProductLinks({ product: p }: { product: Product }) {
  const comparisons = (p.sriLankaComparisons ?? []).filter((c) => c.label);
  const fb = p.fbListingUrl;
  if (comparisons.length === 0 && !fb) return null;

  return (
    <div className="space-y-4">
      {comparisons.length > 0 ? (
        <section aria-labelledby="similar-h" data-testid="sl-comparisons">
          <h2 id="similar-h" className="font-ui text-sm font-extrabold uppercase tracking-wider text-muted">
            {copy.product.similar}
          </h2>
          <ul className="mt-2 divide-y divide-line overflow-hidden rounded-card border border-line bg-white">
            {comparisons.map((c) => (
              <li key={`${c.label}-${c.url ?? ""}`} className="flex items-start justify-between gap-3 px-5 py-3">
                <div className="min-w-0">
                  {c.url ? (
                    <a
                      href={c.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-1.5 font-ui text-sm font-bold underline underline-offset-4"
                    >
                      {c.label}
                      <ExternalLink size={14} aria-hidden="true" />
                    </a>
                  ) : (
                    <p className="py-2 text-sm">{c.label}</p>
                  )}
                </div>
                {c.priceLkr != null ? <p className="shrink-0 py-2 font-ui text-sm font-extrabold">{formatLKR(c.priceLkr)}</p> : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {fb ? (
        <a
          href={fb}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="fb-listing"
          className="inline-flex min-h-11 items-center gap-1.5 font-ui text-sm font-bold underline underline-offset-4"
        >
          {copy.product.facebook}
          <ExternalLink size={14} aria-hidden="true" />
        </a>
      ) : null}
    </div>
  );
}
