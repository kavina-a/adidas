import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { IdGrid } from "@/components/shop/SavedGrid";
import { getCards } from "@/lib/catalog";
import { copy } from "@/lib/copy";

export const metadata: Metadata = {
  title: "Recently viewed",
  description: "Items you looked at recently on this device.",
  alternates: { canonical: "/recent" },
  robots: { index: false },
};

export default function Page() {
  return (
    <>
      <PageHeader title={copy.recent.title} />
      <IdGrid cards={getCards()} source="recent" empty={copy.recent.empty} />
    </>
  );
}
