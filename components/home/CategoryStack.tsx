import Link from "next/link";
import { cn } from "@/components/ui/cn";
import { copy } from "@/lib/copy";
import { CATEGORIES, type Category } from "@/lib/schema";

const ACCENTS = [
  { border: "border-accent-1", bg: "bg-accent-1" },
  { border: "border-accent-2", bg: "bg-accent-2" },
  { border: "border-accent-3", bg: "bg-accent-3" },
  { border: "border-accent-4", bg: "bg-accent-4" },
] as const;
const STYLE: Record<Category, { border: string; bg: string }> = {
  shoes: ACCENTS[0],
  clothing: ACCENTS[1],
  bags: ACCENTS[2],
  accessories: ACCENTS[3],
};

/**
 * Layered, folded tab cards (style reference 2). Each card overlaps the one
 * above and carries its own accent tab on the top right.
 */
export function CategoryStack({ counts, tall = false }: { counts: Record<string, number>; tall?: boolean }) {
  return (
    <ul className="flex flex-col rounded-sheet bg-ink p-3 pt-5 md:p-5 md:pt-7" aria-label={copy.sections.categories}>
      {CATEGORIES.map((cat, i) => {
        const s = STYLE[cat] ?? ACCENTS[i % ACCENTS.length];
        const n = counts[cat] ?? 0;
        return (
          <li key={cat} className={cn("relative", i > 0 && "-mt-5")} style={{ zIndex: i + 1 }}>
            <span aria-hidden="true" className={cn("tab-ear absolute -top-3 right-0 h-4 w-[46%]", s.bg)} />
            <Link
              href={`/shop?cat=${cat}`}
              className={cn(
                "relative block rounded-t-[22px] border-x-[3px] border-t-[3px] bg-ink px-5 pb-8 pt-5 text-white transition-transform duration-200 hover:-translate-y-0.5",
                s.border,
                tall ? "min-h-36" : "min-h-28",
              )}
            >
              <span className="block font-condensed text-4xl leading-none md:text-5xl">{copy.categories[cat].label}</span>
              <span className="mt-1.5 block font-ui text-xs font-bold uppercase tracking-wider text-white/75">
                {copy.items(n).toUpperCase()}
              </span>
            </Link>
          </li>
        );
      })}
      <li aria-hidden="true" className="-mt-5 h-6 rounded-b-[22px] bg-ink" style={{ zIndex: 0 }} />
    </ul>
  );
}
