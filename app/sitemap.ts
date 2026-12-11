import type { MetadataRoute } from "next";
import { getProducts } from "@/lib/catalog";
import { siteConfig } from "@/site.config";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteConfig.siteUrl.replace(/\/+$/, "");
  const pages = ["", "/shop", "/categories", "/how-it-works", "/delivery-and-payment", "/faq", "/about"];
  return [
    ...pages.map((p) => ({ url: `${base}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7 })),
    ...getProducts().filter((p) => !p._seed).map((p) => ({ url: `${base}/product/${p.slug}`, lastModified: p.addedAt, changeFrequency: "weekly" as const, priority: 0.8 })),
  ];
}
