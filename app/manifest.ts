import type { MetadataRoute } from "next";
import { siteConfig } from "@/site.config";

// No service worker on purpose: a cached price is worse than a slow load.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteConfig.storeName,
    short_name: siteConfig.shortName,
    description: "Quality pre-loved and new items at friendly prices. Order on WhatsApp.",
    start_url: "/",
    display: "standalone",
    background_color: "#0f1a1a",
    theme_color: "#0f1a1a",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
