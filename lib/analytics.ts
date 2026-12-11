"use client";

import { track as vercelTrack } from "@vercel/analytics";
import { siteConfig } from "@/site.config";

export type AnalyticsEvent =
  | "view_product"
  | "add_to_list"
  | "compare_add"
  | "filter_used"
  | "whatsapp_click"
  | "share";

/**
 * Cookieless analytics. Only counts and non-personal facts are ever sent:
 * never names, towns, phone numbers or message text.
 */
export function track(event: AnalyticsEvent, props?: Record<string, string | number | boolean>) {
  if (!siteConfig.analyticsEnabled) return;
  try {
    vercelTrack(event, props);
  } catch {
    /* analytics must never break the shop */
  }
}
