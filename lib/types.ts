import type { Category, Condition, Currency, Gender, Status } from "./schema";
import type { PriceInfo } from "./pricing";

export interface CardSize {
  label: string;
  eu?: string;
  uk?: string;
  us?: string;
  cm?: number;
  stock: number;
}

/**
 * The lean, serialisable shape the browser needs. Prices are computed on the
 * server from site.config.ts, so client code never needs FX rates.
 */
export interface CardData {
  id: string;
  slug: string;
  name: string;
  category: Category;
  gender: Gender;
  line?: string;
  colour: string;
  articleNo?: string;
  condition: Condition;
  cover: { src: string; alt: string; blur?: string };
  sizes: CardSize[];
  priceLKR: number;
  retailCurrency: Currency;
  /** Link to the official Adidas page for this item. */
  retailUrl: string;
  price: PriceInfo;
  /** Effective status: "sold" whenever every size has zero stock. */
  status: Status;
  featured: boolean;
  addedAt: string;
  tags: string[];
  /** Fake seed data: shown with a DEMO tag and refused in production builds. */
  demo: boolean;
}

/** One line in the visitor's enquiry list. Prices are never stored, only looked up. */
export interface ListItem {
  productId: string;
  size: string;
  qty: number;
}

/**
 * The minimum the browser needs to price, validate and display a list line.
 * The root layout ships only this (not full cards) to keep every page light.
 */
export interface ListProduct {
  id: string;
  slug: string;
  name: string;
  colour: string;
  status: Status;
  sizes: CardSize[];
  priceLKR: number;
  cover: { src: string; alt: string };
  price: { retailLKR: number; showStrike: boolean };
}

export function toListProduct(c: CardData): ListProduct {
  return {
    id: c.id,
    slug: c.slug,
    name: c.name,
    colour: c.colour,
    status: c.status,
    sizes: c.sizes,
    priceLKR: c.priceLKR,
    cover: { src: c.cover.src, alt: c.cover.alt },
    price: { retailLKR: c.price.retailLKR, showStrike: c.price.showStrike },
  };
}
