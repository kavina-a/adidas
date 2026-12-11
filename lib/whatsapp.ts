import { formatLKR, withBrand } from "./format";

export interface MessageLine {
  name: string;
  colour?: string;
  slug: string;
  /** e.g. "UK 8". Omit when the visitor is only asking about an item. */
  size?: string;
  qty: number;
  /** Our price per unit. Null when the owner has not set an asking price. */
  unitPrice: number | null;
  /** Official / Dubai comparison price per unit in rupees, when known. */
  unitRetail: number;
  /** Only mention the comparison price when we are genuinely cheaper. */
  showRetail: boolean;
}

export interface BuildInput {
  storeName: string;
  siteUrl: string;
  lines: MessageLine[];
  name?: string;
  town?: string;
  includeUrls: boolean;
  part?: { index: number; total: number };
}

const trimSlash = (s: string) => s.replace(/\/+$/, "");

export function productUrl(siteUrl: string, slug: string): string {
  return `${trimSlash(siteUrl)}/product/${slug}`;
}

/** Pure message builder. The template matches the one agreed with the owner exactly. */
export function buildMessage(input: BuildInput): string {
  const { storeName, siteUrl, lines, includeUrls, part } = input;
  const out: string[] = [];
  const partLabel = part && part.total > 1 ? ` (part ${part.index} of ${part.total})` : "";
  out.push(`Hi ${storeName}! I'd like to order these${partLabel}:`);
  out.push("");

  let total = 0;
  let saved = 0;
  let unpriced = 0;
  lines.forEach((l, i) => {
    const sizePart = l.size ? ` (${l.size})` : " (size to confirm)";
    const colourPart = l.colour ? `, ${l.colour}` : "";
    out.push(`${i + 1}. ${withBrand(l.name)}${colourPart}${sizePart} x${l.qty}`);
    if (l.unitPrice == null) {
      unpriced += 1;
      out.push("   Price on request");
    } else {
      const lineTotal = l.unitPrice * l.qty;
      total += lineTotal;
      const lineRetail = l.unitRetail * l.qty;
      if (l.showRetail && lineRetail > lineTotal) saved += lineRetail - lineTotal;
      const each = l.qty > 1 ? ` (${formatLKR(l.unitPrice)} each)` : "";
      const retail = l.showRetail ? `  (Adidas price about ${formatLKR(lineRetail)})` : "";
      out.push(`   ${formatLKR(lineTotal)}${each}${retail}`);
    }
    if (includeUrls) out.push(`   ${productUrl(siteUrl, l.slug)}`);
    out.push("");
  });

  if (unpriced === lines.length) out.push("Total: Price on request");
  else {
    out.push(`Total: ${formatLKR(total)}`);
    if (unpriced) out.push("Some items are price on request.");
  }
  if (saved > 0) out.push(`You save about ${formatLKR(saved)} vs Adidas prices.`);
  out.push("");
  out.push(`Name: ${input.name?.trim() ?? ""}`);
  out.push(`Delivery town: ${input.town?.trim() ?? ""}`);
  out.push("");
  out.push("Please confirm availability. Thank you!");
  return out.join("\n");
}

/** wa.me wants the number in international format with no plus sign. */
export function cleanNumber(raw: string): string {
  return raw.replace(/\D/g, "");
}

export function waUrl(number: string, message: string): string {
  return `https://wa.me/${cleanNumber(number)}?text=${encodeURIComponent(message)}`;
}

export interface Batch {
  message: string;
  url: string;
  itemCount: number;
  total: number;
}

export interface SendPlan {
  batches: Batch[];
  /** Product links were removed to make the message fit. */
  droppedUrls: boolean;
  /** The list had to be split into several messages. */
  split: boolean;
  notice: string | null;
}

export interface PlanInput {
  number: string;
  storeName: string;
  siteUrl: string;
  lines: MessageLine[];
  name?: string;
  town?: string;
  /** Maximum length of the final, URL-encoded link. */
  maxLength: number;
  batchSize: number;
}

function chunk<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

const sumTotal = (lines: MessageLine[]) =>
  lines.reduce((s, l) => s + (l.unitPrice != null ? l.unitPrice * l.qty : 0), 0);

/**
 * 1. Everything in one message with product links.
 * 2. Too long? Drop the product links first.
 * 3. Still too long? Split into batches of up to `batchSize`, halving any batch that still doesn't fit.
 */
export function planMessages(p: PlanInput): SendPlan {
  const base = { storeName: p.storeName, siteUrl: p.siteUrl, name: p.name, town: p.town };
  const fits = (m: string) => waUrl(p.number, m).length <= p.maxLength;
  const make = (lines: MessageLine[], includeUrls: boolean, part?: { index: number; total: number }): Batch => {
    const message = buildMessage({ ...base, lines, includeUrls, part });
    return { message, url: waUrl(p.number, message), itemCount: lines.length, total: sumTotal(lines) };
  };

  if (p.lines.length === 0) return { batches: [], droppedUrls: false, split: false, notice: null };

  const withUrls = make(p.lines, true);
  if (fits(withUrls.message)) return { batches: [withUrls], droppedUrls: false, split: false, notice: null };

  const noUrls = make(p.lines, false);
  if (fits(noUrls.message)) {
    return {
      batches: [noUrls],
      droppedUrls: true,
      split: false,
      notice: "Your list is long, so the product links were left out of the message to make it fit.",
    };
  }

  let groups = chunk(p.lines, Math.max(1, p.batchSize));
  for (let guard = 0; guard < 200; guard++) {
    const total = groups.length;
    const bad = groups.findIndex(
      (g, i) => g.length > 1 && !fits(buildMessage({ ...base, lines: g, includeUrls: false, part: { index: i + 1, total } })),
    );
    if (bad === -1) break;
    const g = groups[bad];
    const mid = Math.ceil(g.length / 2);
    groups = [...groups.slice(0, bad), g.slice(0, mid), g.slice(mid), ...groups.slice(bad + 1)];
  }
  const total = groups.length;
  const batches = groups.map((g, i) => make(g, false, { index: i + 1, total }));
  return {
    batches,
    droppedUrls: true,
    split: total > 1,
    notice: `Your list is long, so it will be sent as ${total} messages. Tap each button in turn.`,
  };
}

/** "Can't find it?" request that is not tied to any product. */
export function buildEnquiryMessage(storeName: string, request: string): string {
  const what = request.trim() || "an Adidas item";
  return `Hi ${storeName}! I'm looking for: ${what}.\nDo you have it, or something similar? Thank you!`;
}
