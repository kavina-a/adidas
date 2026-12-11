import type { Metadata } from "next";
import Link from "next/link";
import { CategoryStack } from "@/components/home/CategoryStack";
import { PageHeader } from "@/components/ui/PageHeader";
import { categoryCounts } from "@/lib/catalog";
import { copy } from "@/lib/copy";

export const metadata: Metadata = {
  title: "Categories",
  description: "Pick a category: shoes, clothing, bags or accessories.",
  alternates: { canonical: "/categories" },
};

export default function Page() {
  return (
    <>
      <PageHeader title="Select category" />
      <div className="mx-auto max-w-xl">
        <CategoryStack counts={categoryCounts()} tall />
        <p className="mt-5 text-center">
          <Link href="/shop" className="inline-flex min-h-11 items-center font-ui text-sm font-bold underline underline-offset-4">
            {copy.sections.viewAll}: everything in the shop
          </Link>
        </p>
      </div>
    </>
  );
}
