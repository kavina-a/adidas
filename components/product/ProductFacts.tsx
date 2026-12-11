import { copy } from "@/lib/copy";
import type { Product } from "@/lib/schema";

function Row({ label, value }: { label: string; value?: string | number | null }) {
  if (value == null || value === "") return null;
  return (
    <div className="flex justify-between gap-4 border-b border-line py-3 last:border-0">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right font-ui font-bold">{value}</dd>
    </div>
  );
}

export function ProductFacts({ product: p }: { product: Product }) {
  const size = p.sizes
    .filter((s) => s.stock > 0)
    .map((s) => s.label)
    .join(" · ");
  const rows = [
    { label: copy.product.style, value: p.articleNo },
    { label: copy.product.category, value: p.category ? copy.categories[p.category].label : undefined },
    { label: copy.product.colour, value: p.colour },
    { label: copy.product.size, value: size || undefined },
    { label: copy.product.quantity, value: p.quantity },
    { label: copy.product.accordion.condition, value: p.condition },
  ].filter((r) => r.value != null && r.value !== "");

  if (rows.length === 0) return null;

  return (
    <dl className="rounded-card border border-line bg-white px-5" data-testid="product-facts">
      {rows.map((r) => (
        <Row key={r.label} label={r.label} value={r.value} />
      ))}
    </dl>
  );
}
