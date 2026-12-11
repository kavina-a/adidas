import { siteConfig } from "@/site.config";
import { buildEnquiryMessage, waUrl } from "./whatsapp";

/** wa.me link with a short "can you help me find…" message. */
export function enquiryUrl(request = ""): string {
  return waUrl(siteConfig.whatsappNumber, buildEnquiryMessage(siteConfig.storeName, request));
}

/** wa.me link with arbitrary text. */
export function textUrl(text: string): string {
  return waUrl(siteConfig.whatsappNumber, text);
}
