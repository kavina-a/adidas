import type { Currency } from "./schema";

const SYMBOLS: Record<Currency, string> = { LKR: "Rs", USD: "$", GBP: "£", EUR: "€", INR: "₹", AED: "AED " };

export const PRICE_ON_REQUEST = "Price on request";

/** Deterministic thousands grouping (same on server and client, so no hydration drift). */
function group(n: number): string {
  const rounded = Math.round(Math.abs(n));
  return String(rounded).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/** Rs 24,500 — no decimals. */
export function formatLKR(amount: number): string {
  return `${amount < 0 ? "-" : ""}Rs ${group(amount)}`;
}

/** Our asking price, or "Price on request" when none is set. Never invents a figure. */
export function formatAskingPrice(amount: number | null | undefined): string {
  if (amount == null) return PRICE_ON_REQUEST;
  return formatLKR(amount);
}

/** AED 549, or AED 274.50 when the source has fils. */
export function formatAED(amount: number): string {
  const hasDecimals = Math.abs(amount % 1) > 0.0001;
  const body = hasDecimals ? amount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",") : group(amount);
  return `AED ${body}`;
}

/** Any supported currency in its own style: $100, £90, €60, ₹3,999, Rs 5,000. */
export function formatMoney(amount: number, currency: Currency): string {
  if (currency === "LKR") return formatLKR(amount);
  if (currency === "AED") return formatAED(amount);
  const hasDecimals = Math.abs(amount % 1) > 0.0001;
  const body = hasDecimals ? amount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",") : group(amount);
  return `${SYMBOLS[currency]}${body}`;
}

/** DD/MM/YYYY in Sri Lankan time. */
export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "Asia/Colombo",
  }).format(d);
}

export function plural(n: number, one: string, many = `${one}s`): string {
  return `${n} ${n === 1 ? one : many}`;
}

const CLOTHING_ORDER = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "2XL", "3XL", "4XL", "ONE SIZE", "OSFM"];

/** Sort size labels: numbered sizes first by value ("UK 7" < "UK 10"), then clothing sizes in the usual order. */
export function compareSizeLabels(a: string, b: string): number {
  const rank = (label: string) => {
    if (/\d/.test(label) && !CLOTHING_ORDER.includes(label.toUpperCase())) return 0;
    return CLOTHING_ORDER.includes(label.toUpperCase()) ? 1 : 2;
  };
  const ra = rank(a);
  const rb = rank(b);
  if (ra !== rb) return ra - rb;
  if (ra === 0) {
    const na = parseFloat(a.replace(/[^\d.]/g, ""));
    const nb = parseFloat(b.replace(/[^\d.]/g, ""));
    if (na !== nb) return na - nb;
  }
  if (ra === 1) return CLOTHING_ORDER.indexOf(a.toUpperCase()) - CLOTHING_ORDER.indexOf(b.toUpperCase());
  return a.localeCompare(b, "en", { numeric: true });
}

/** "Sizes UK 7 to 10", "Size M", "Sizes S to XL", "One size". Uses only sizes in stock. */
export function sizeHint(sizes: { label: string; stock: number }[]): string {
  const labels = sizes
    .filter((s) => s.stock > 0)
    .map((s) => s.label)
    .sort(compareSizeLabels);
  if (labels.length === 0) return "";
  if (labels.length === 1) return /one size|osfm/i.test(labels[0]) ? "One size" : `Size ${labels[0]}`;
  const first = labels[0];
  const last = labels[labels.length - 1];
  const prefix = first.match(/^[A-Za-z]+\s(?=[\d.])/)?.[0] ?? "";
  if (prefix && last.startsWith(prefix)) return `Sizes ${prefix}${first.slice(prefix.length)} to ${last.slice(prefix.length)}`;
  return `Sizes ${first} to ${last}`;
}

/** "Adidas Samba OG" without doubling the brand when the name already has it. */
export function withBrand(name: string): string {
  return /^adidas\b/i.test(name) ? name : `Adidas ${name}`;
}

export function titleCaseCondition(c: string): string {
  return (
    { "new-with-tags": "New with tags", "new-no-tags": "New, no tags", "like-new": "Like new" } as Record<string, string>
  )[c] ?? c;
}

/** Known canned explanations only. Unknown wording is shown as written, never rewritten. */
export function conditionBlurb(condition: string, text: Record<string, string>): string | undefined {
  const key = condition.toLowerCase().replace(/\s+/g, "-");
  if (key === "new-with-tags" || condition === "New with tags") return text["new-with-tags"];
  if (key === "new-no-tags") return text["new-no-tags"];
  if (key === "like-new") return text["like-new"];
  return undefined;
}
