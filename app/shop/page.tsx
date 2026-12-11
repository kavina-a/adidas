import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductGrid } from "@/components/product/ProductGrid";
import { ShopClient } from "@/components/shop/ShopClient";
import { getCards } from "@/lib/catalog";
import { copy } from "@/lib/copy";
import { siteConfig } from "@/site.config";

export const metadata: Metadata = {
  title: "Shop Adidas at Sri Lankan prices",
  description: `Browse shoes, clothing, bags and accessories. Every price is shown next to the official Adidas price. Order on WhatsApp from ${siteConfig.storeName}.`,
  alternates: { canonical: "/shop" },
};

export default function ShopPage() {
  const cards = getCards();
  return (
    <>
      <h1 className="mb-4 font-condensed text-5xl leading-none md:text-6xl">{copy.shop.title}</h1>
      {/* Real cards (not a skeleton) are the fallback, so the first photos paint straight from the server HTML. */}
      <Suspense fallback={<ProductGrid products={cards} priorityCount={4} />}>
        <ShopClient cards={cards} />
      </Suspense>
    </>
  );
}
