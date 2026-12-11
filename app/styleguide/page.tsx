import { notFound } from "next/navigation";
import { DiscountBadge, Stamp, Tag } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ProductCard } from "@/components/product/ProductCard";
import { CategoryStack } from "@/components/home/CategoryStack";
import { getCards } from "@/lib/catalog";

const swatches = ["ink", "ink-2", "surface", "canvas", "line", "muted", "accent-1", "accent-2", "accent-3", "accent-4", "accent-5", "accent-6", "success", "warning", "danger"];

/** Development only: tokens, buttons, chips, cards, badges. Returns 404 in production. */
export default function Styleguide() {
  if (process.env.NODE_ENV === "production") notFound();
  const cards = getCards();
  return (
    <div className="space-y-10">
      <h1 className="font-condensed text-6xl">Styleguide</h1>
      <section>
        <h2 className="mb-3 font-condensed text-3xl">Colour tokens</h2>
        <ul className="grid grid-cols-3 gap-2 md:grid-cols-5">
          {swatches.map((s) => (
            <li key={s} className="rounded-tile border border-line p-2 text-xs">
              <span className="block h-12 rounded-tile border border-line" style={{ background: `var(--color-${s})` }} />
              {s}
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="mb-3 font-condensed text-3xl">Type</h2>
        <p className="font-condensed text-6xl">Display, condensed</p>
        <p className="font-ui text-xl font-bold">UI text, Plus Jakarta Sans</p>
        <p>Body text, Heebo. Radii: 12 / 20 / 28 / pill.</p>
      </section>
      <section className="flex flex-wrap items-center gap-3">
        <Button>Primary</Button><Button variant="secondary">Secondary</Button><Button variant="whatsapp">WhatsApp</Button>
        <Button variant="accent">Accent</Button><Button variant="ghost">Ghost</Button>
        <DiscountBadge text="-18%" /><Tag>Only 1 left</Tag><Tag tone="light">Like new</Tag><Stamp>SOLD</Stamp>
      </section>
      <section className="max-w-xl"><CategoryStack counts={{ shoes: 6, clothing: 5, bags: 1, accessories: 1 }} /></section>
      <section className="grid max-w-3xl grid-cols-2 gap-3 md:grid-cols-3">
        {cards.slice(0, 3).map((c) => <ProductCard key={c.id} product={c} />)}
      </section>
    </div>
  );
}
