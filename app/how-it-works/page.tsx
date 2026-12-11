import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { copy } from "@/lib/copy";

export const metadata: Metadata = {
  title: "How it works",
  description: "No accounts, no checkout. Pick items, send your list on WhatsApp, confirm, pay and receive.",
  alternates: { canonical: "/how-it-works" },
};

export default function Page() {
  const p = copy.pages.howItWorks;
  return (
    <>
      <PageHeader title={p.title} intro={p.intro} />
      <ol className="grid gap-3 md:grid-cols-2">
        {p.steps.map((s) => (
          <li key={s.title} className="rounded-card bg-white p-5 shadow-card">
            <h2 className="font-condensed text-3xl">{s.title}</h2>
            <p className="mt-1 text-[15px] text-muted">{s.body}</p>
          </li>
        ))}
      </ol>
      <ButtonLink href="/shop" size="lg" className="mt-6">{copy.hero.shopNow}</ButtonLink>
    </>
  );
}
