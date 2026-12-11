import type { Currency } from "./schema";
import { formatLKR, formatMoney } from "./format";

export type FxRates = Record<Currency, number>;

export interface PriceInfo {
  /** Official Adidas price converted to rupees (rounded). */
  retailLKR: number;
  /** retailLKR - our price. Can be zero or negative; never displayed when so. */
  savingLKR: number;
  /** Rounded percentage saving versus the official price. */
  savingPct: number;
  /** Show the "-18%" badge: only from badgeMinPct upward. */
  showBadge: boolean;
  /** Show the struck-through official price and "Save Rs X": only when we're actually cheaper. */
  showStrike: boolean;
  /** "Adidas: $100 (about Rs 30,000)" or "Adidas: Rs 36,000". */
  retailLabel: string;
  /** The official price in its own currency, e.g. "$100". */
  retailOriginal: string;
}

export const DEFAULT_BADGE_MIN_PCT = 5;

export const EMPTY_PRICE: PriceInfo = {
  retailLKR: 0,
  savingLKR: 0,
  savingPct: 0,
  showBadge: false,
  showStrike: false,
  retailLabel: "",
  retailOriginal: "",
};

/** Savings vs a known LKR comparison price (e.g. Dubai full price). Never converts AED. */
export function computeSaving(priceLKR: number, compareLKR: number, badgeMinPct = DEFAULT_BADGE_MIN_PCT): PriceInfo {
  return computePrice({ priceLKR, retail: { amount: compareLKR, currency: "LKR" } }, { LKR: 1, USD: 1, GBP: 1, EUR: 1, INR: 1 }, badgeMinPct);
}

export function toLKR(amount: number, currency: Currency, fx: FxRates): number {
  const rate = currency === "LKR" ? 1 : fx[currency];
  return Math.round(amount * rate);
}

export interface PriceInput {
  priceLKR: number;
  retail: { amount: number; currency: Currency };
}

/** The single source of truth for savings. Nothing here is ever stored in the data file. */
export function computePrice(input: PriceInput, fx: FxRates, badgeMinPct = DEFAULT_BADGE_MIN_PCT): PriceInfo {
  const { retail, priceLKR } = input;
  const retailLKR = toLKR(retail.amount, retail.currency, fx);
  const savingLKR = retailLKR - priceLKR;
  const savingPct = retailLKR > 0 ? Math.round((savingLKR / retailLKR) * 100) : 0;
  const showStrike = savingLKR > 0 && retailLKR > 0;
  const showBadge = showStrike && savingPct >= badgeMinPct;
  const retailOriginal = formatMoney(retail.amount, retail.currency);
  const retailLabel =
    retail.currency === "LKR"
      ? `Adidas: ${formatLKR(retailLKR)}`
      : `Adidas: ${retailOriginal} (about ${formatLKR(retailLKR)})`;
  return { retailLKR, savingLKR, savingPct, showBadge, showStrike, retailLabel, retailOriginal };
}

/** "-18%" — only call when showBadge is true. */
export function badgeText(info: PriceInfo): string {
  return `-${info.savingPct}%`;
}

/** Totals across lines. Savings only count lines where we're cheaper. */
export function sumLines(lines: { qty: number; priceLKR: number; retailLKR: number }[]): {
  total: number;
  retailTotal: number;
  saved: number;
} {
  let total = 0;
  let retailTotal = 0;
  let saved = 0;
  for (const l of lines) {
    total += l.priceLKR * l.qty;
    retailTotal += l.retailLKR * l.qty;
    const s = (l.retailLKR - l.priceLKR) * l.qty;
    if (s > 0) saved += s;
  }
  return { total, retailTotal, saved };
}
