import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { ComparePage } from "@/components/compare/ComparePage";
import { getCards } from "@/lib/catalog";
import { copy } from "@/lib/copy";

export const metadata: Metadata = {
  title: "Compare",
  description: "Compare up to four items side by side.",
  alternates: { canonical: "/compare" },
  robots: { index: false },
};

export default function Page() {
  return (
    <>
      <PageHeader title={copy.compare.title} />
      <ComparePage cards={getCards()} />
    </>
  );
}
