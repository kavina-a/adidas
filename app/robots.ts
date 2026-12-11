import type { MetadataRoute } from "next";
import { siteConfig } from "@/site.config";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/list", "/saved", "/compare", "/recent", "/styleguide"] }],
    sitemap: `${siteConfig.siteUrl.replace(/\/+$/, "")}/sitemap.xml`,
  };
}
