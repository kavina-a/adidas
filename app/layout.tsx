import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Bebas_Neue, Heebo, Plus_Jakarta_Sans } from "next/font/google";
import { CatalogProvider } from "@/components/CatalogProvider";
import { BottomDock } from "@/components/layout/BottomDock";
import { FloatingWhatsApp } from "@/components/layout/FloatingWhatsApp";
import { Footer } from "@/components/layout/Footer";
import { SheetHost } from "@/components/layout/SheetHost";
import { TopBar } from "@/components/layout/TopBar";
import { Toaster } from "@/components/ui/Toaster";
import { getCards } from "@/lib/catalog";
import { copy } from "@/lib/copy";
import { toListProduct } from "@/lib/types";
import { siteConfig } from "@/site.config";
import "./globals.css";

const heebo = Heebo({ subsets: ["latin"], variable: "--font-heebo", display: "swap" });
const bebas = Bebas_Neue({ subsets: ["latin"], weight: "400", variable: "--font-bebas", display: "swap" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" });

const description = `${siteConfig.storeName}: a small, changing selection of Adidas shoes, clothing and bags at Sri Lankan prices, with the official Adidas price shown next to ours. Order on WhatsApp.`;

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.siteUrl),
  title: { default: `${siteConfig.storeName} | Adidas at Sri Lankan prices`, template: `%s | ${siteConfig.storeName}` },
  description,
  applicationName: siteConfig.storeName,
  openGraph: { siteName: siteConfig.storeName, type: "website", locale: "en_LK", description },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#0f1a1a",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const items = getCards().map(toListProduct);
  return (
    <html lang="en-LK" className={`${heebo.variable} ${bebas.variable} ${jakarta.variable}`}>
      <body>
        <a
          href="#main"
          className="sr-only z-[100] rounded-pill bg-white px-4 py-3 font-ui font-bold text-ink focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
        >
          {copy.nav.skip}
        </a>
        <CatalogProvider items={items}>
          <TopBar />
          <main id="main" className="mx-auto w-full max-w-7xl px-4 pb-8 pt-4 md:px-6 md:pt-6">
            {children}
          </main>
          <Footer />
          <BottomDock />
          <FloatingWhatsApp />
          <SheetHost />
          <Toaster />
        </CatalogProvider>
        {siteConfig.analyticsEnabled ? <Analytics /> : null}
      </body>
    </html>
  );
}
