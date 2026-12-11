"use client";

import { cn } from "@/components/ui/cn";
import { copy } from "@/lib/copy";
import { compareSizeLabels } from "@/lib/format";
import type { CardSize } from "@/lib/types";

/** Round size buttons. Out-of-stock sizes are crossed out and can't be picked. */
export function SizePicker({
  sizes,
  value,
  onChange,
  label = copy.product.size,
}: {
  sizes: CardSize[];
  value: string | null;
  onChange: (label: string) => void;
  label?: string;
}) {
  const sorted = [...sizes].sort((a, b) => compareSizeLabels(a.label, b.label));
  const chosen = sorted.find((s) => s.label === value);
  return (
    <div>
      <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2.5">
        {sorted.map((s) => {
          const out = s.stock <= 0;
          const selected = s.label === value;
          return (
            <button
              key={s.label}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-disabled={out}
              disabled={out}
              onClick={() => onChange(s.label)}
              className={cn(
                "relative grid min-h-14 min-w-14 place-items-center rounded-pill border-2 px-3.5 py-2 font-ui text-[15px] font-bold transition active:scale-95",
                s.label.length > 12 && "max-w-full text-left leading-tight",
                selected ? "border-ink bg-ink text-white" : "border-line bg-white text-ink hover:border-ink",
                out && "cursor-not-allowed border-line bg-canvas text-muted line-through decoration-2 opacity-60",
              )}
            >
              {s.label}
              {out ? <span className="sr-only"> ({copy.product.outOfStock})</span> : null}
            </button>
          );
        })}
      </div>
      {chosen ? (
        <p className="mt-3 text-sm text-muted" aria-live="polite">
          <span className="font-ui font-bold text-ink">{chosen.label}</span>
          {chosen.uk && !chosen.label.includes(chosen.uk) ? ` · UK ${chosen.uk}` : ""}
          {chosen.eu ? ` · EU ${chosen.eu}` : ""}
          {chosen.us ? ` · US ${chosen.us}` : ""}
          {chosen.cm ? ` · ${chosen.cm} cm` : ""}
          <span className="mt-0.5 block font-ui text-xs font-bold text-warning">
            {chosen.stock <= 2 ? copy.product.sizesLeft(chosen.stock) : ""}
          </span>
        </p>
      ) : null}
    </div>
  );
}
