import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { copy } from "@/lib/copy";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Answers about ordering on WhatsApp, prices, sizes, genuine items and returns.",
  alternates: { canonical: "/faq" },
};

export default function Page() {
  const ld = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: copy.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <PageHeader title={copy.pages.faq.title} />
      <div className="divide-y divide-line rounded-sheet bg-white px-5 shadow-card">
        {copy.faq.map((f) => (
          <details key={f.q} className="group py-1">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 font-ui text-base font-bold [&::-webkit-details-marker]:hidden">
              {f.q}
              <span aria-hidden="true" className="text-2xl transition group-open:rotate-45">+</span>
            </summary>
            <p className="pb-4 text-[15px] leading-relaxed text-muted">{f.a}</p>
          </details>
        ))}
      </div>
    </>
  );
}
