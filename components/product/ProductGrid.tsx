import type { ReactNode } from "react";
import { ProductCard } from "./ProductCard";
import type { CardData } from "@/lib/types";

export function ProductGrid({ products, priorityCount = 2 }: { products: CardData[]; priorityCount?: number }) {
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-4">
      {products.map((p, i) => (
        <li key={p.id} className="flex min-w-0">
          <div className="flex w-full min-w-0">
            <ProductCard product={p} priority={i < priorityCount} heading="h2" />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Swipeable row of cards. Bleeds to the screen edge on phones. */
export function ProductRow({ products, label }: { products: CardData[]; label: string }): ReactNode {
  if (products.length === 0) return null;
  return (
    <ul
      aria-label={label}
      className="hide-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 pb-3 md:mx-0 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:px-0 lg:grid-cols-4"
    >
      {products.map((p) => (
        <li key={p.id} className="flex w-[44vw] max-w-[230px] shrink-0 snap-start md:w-auto md:max-w-none">
          <div className="flex w-full">
            <ProductCard product={p} />
          </div>
        </li>
      ))}
    </ul>
  );
}
