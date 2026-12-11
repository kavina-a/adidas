import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { ListPage } from "@/components/whatsapp/ListPage";
import { copy } from "@/lib/copy";

export const metadata: Metadata = {
  title: "My list",
  description: "Review the items you picked and send them on WhatsApp in one message.",
  alternates: { canonical: "/list" },
  robots: { index: false },
};

export default function Page() {
  return (
    <>
      <PageHeader title={copy.list.title} />
      <ListPage />
    </>
  );
}
