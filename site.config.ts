import type { Currency } from "@/lib/schema";

/**
 * Everything the owner decides lives here. Search for "[YOU FILL]" before launch.
 * Nothing in /components or /app hard-codes a price, number or policy.
 */
export const siteConfig = {
  // ── Identity ────────────────────────────────────────────────────────────
  /** [YOU FILL] Your own store name. It must NOT contain "Adidas". */
  storeName: "The Marketplace",
  /** Short form for tight spaces (top bar on small phones). */
  shortName: "Marketplace",
  /** [YOU FILL] Public site address. Set NEXT_PUBLIC_SITE_URL on Vercel. */
  siteUrl:
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000"),

  // ── WhatsApp ────────────────────────────────────────────────────────────
  /** International format, no plus sign: 94 + number without its leading 0 (0760796819 becomes 94760796819). */
  whatsappNumber: "94760796819",
  /** Used only to detect that the placeholder was never replaced. */
  whatsappPlaceholder: "94771234567",
  /** wa.me links break past roughly 2,000 characters (measured after URL-encoding). */
  whatsappMaxUrlLength: 1900,
  /** Items per message when a long list has to be split. */
  whatsappBatchSize: 10,

  // ── Money ───────────────────────────────────────────────────────────────
  /** [YOU FILL] How many rupees one unit of each currency is worth today. LKR is always 1. */
  /** AED uses ~90.5 LKR, in line with typical UAE retail conversions. */
  fxRates: { LKR: 1, USD: 300, GBP: 380, EUR: 330, INR: 3.6, AED: 90.5 } satisfies Record<Currency, number>,
  /** Warn at build time when an official price was last checked longer ago than this. */
  priceStaleDays: 30,
  /** A percentage badge only shows from this saving upward. */
  badgeMinPct: 5,

  // ── Trust ───────────────────────────────────────────────────────────────
  /**
   * [YOU FILL] Set to true ONLY when every item really is genuine and you can prove it.
   * Until then the site never says "100% genuine".
   */
  claimGenuine: false,
  /** What you can show buyers as proof. Listed next to the genuine claim. */
  genuineProof: [
    "Original packaging where the item has it",
    "Receipts on request",
    "Style code on the item so you can look it up on the brand's site",
  ],

  // ── Owner ───────────────────────────────────────────────────────────────
  owner: {
    /** [YOU FILL] */
    name: "Marketplace",
    /** [YOU FILL] Drop a photo at /public/about/owner.jpg and set this to "/about/owner.jpg". */
    photo: null as string | null,
    bio: "Sold by The Marketplace. Private seller in Ratmalana. Quality pre-loved and new items, priced to sell.",
    /** [YOU FILL] */
    location: "Ratmalana, Sri Lanka",
    instagram: null as string | null,
  },
  /** [YOU FILL] */
  replyTime: "I usually reply within a few hours, 9am to 9pm.",

  // ── Delivery & payment (placeholders: confirm before launch) ────────────
  delivery: {
    colombo: { label: "Colombo area", fee: 400, days: "1 to 2 working days" },
    island: { label: "Island-wide courier", fee: 650, days: "2 to 4 working days" },
    pickup: "Pickup in Colombo can be arranged. Ask on WhatsApp.",
  },
  payment: [
    { label: "Bank transfer", detail: "Pay before dispatch. I'll share account details on WhatsApp." },
    { label: "Cash on delivery", detail: "Colombo area only. Island-wide orders are paid in advance." },
  ],

  // ── Policies (conservative defaults: confirm before launch) ─────────────
  policies: {
    salesFinal: "All sales final.",
    privacy:
      "This site has no accounts and no checkout. Your list, saved items and compare picks stay on your own device. Analytics count visits without identifying you. WhatsApp chats are directly with me.",
  },

  /**
   * While true, pages that carry placeholder wording (delivery fees, policies,
   * size guide) show a small "owner: confirm" note outside production.
   * Set to false once you've reviewed everything.
   */
  needsOwnerReview: true,

  // ── Analytics ───────────────────────────────────────────────────────────
  analyticsEnabled: true,
};

export type SiteConfig = typeof siteConfig;

/** Production mode refuses to build with seed data or an unfilled WhatsApp number. */
export const isProductionMode = process.env.SITE_MODE === "production";
