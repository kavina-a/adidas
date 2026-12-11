import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { IdGrid } from "@/components/shop/SavedGrid";
import { getCards } from "@/lib/catalog";
import { copy } from "@/lib/copy";

export const metadata: Metadata = {
  title: "Saved",
  description: "Items you saved on this device.",
  alternates: { canonical: "/saved" },
  robots: { index: false },
};

export default function Page() {
  return (
    <>
      <PageHeader title={copy.saved.title} />
      <IdGrid cards={getCards()} source="saved" empty={copy.saved.empty} />
    </>
  );
}
