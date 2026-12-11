import type { Metadata } from "next";
import Image from "next/image";
import { Disclaimer } from "@/components/layout/Footer";
import { WhatsAppIcon } from "@/components/ui/Icons";
import { buttonClasses } from "@/components/ui/Button";
import { OwnerNote } from "@/components/ui/OwnerNote";
import { PageHeader } from "@/components/ui/PageHeader";
import { copy } from "@/lib/copy";
import { textUrl } from "@/lib/links";
import { siteConfig } from "@/site.config";

export const metadata: Metadata = {
  title: "About and contact",
  description: `Meet ${siteConfig.owner.name}, the independent reseller behind ${siteConfig.storeName}.`,
  alternates: { canonical: "/about" },
};

export default function Page() {
  const o = siteConfig.owner;
  return (
    <>
      <PageHeader title={copy.pages.about.title} />
      <OwnerNote />
      <section className="grid gap-6 rounded-sheet bg-white p-5 shadow-card md:grid-cols-[14rem_1fr] md:p-8">
        <div className="relative mx-auto aspect-square w-40 overflow-hidden rounded-pill bg-ink md:w-56">
          {o.photo ? (
            <Image src={o.photo} alt={`${o.name}, the seller`} fill sizes="224px" className="object-cover" />
          ) : (
            <span aria-hidden="true" className="grid h-full place-items-center font-condensed text-8xl text-accent-2">{o.name.charAt(0)}</span>
          )}
        </div>
        <div>
          <h2 className="font-condensed text-4xl">{o.name}, {o.location}</h2>
          <p className="mt-2 text-[15px] leading-relaxed">{o.bio}</p>
          <h3 className="mt-5 font-ui text-sm font-extrabold uppercase tracking-wider">How I source and check items</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-[15px]">
            {siteConfig.genuineProof.map((g) => <li key={g}>{g}</li>)}
          </ul>
          {siteConfig.claimGenuine ? <p className="mt-3 font-ui font-bold">Every item here is 100% genuine.</p> : null}
          <p className="mt-4 text-muted">{siteConfig.replyTime}</p>
          <a href={textUrl(`Hi ${siteConfig.storeName}! `)} target="_blank" rel="noopener noreferrer" className={buttonClasses({ variant: "whatsapp", size: "lg", className: "mt-4" })}>
            <WhatsAppIcon /> {copy.floatingWhatsApp}
          </a>
        </div>
      </section>
      <section className="mt-4 rounded-card bg-ink p-5 text-white" aria-labelledby="disc-h">
        <h2 id="disc-h" className="font-condensed text-3xl">Who I am, and who I am not</h2>
        <Disclaimer className="mt-2 text-sm leading-relaxed text-white/85" />
        <p className="mt-2 text-sm text-white/70">{copy.footer.photos} Prices are compared with the official Adidas price, with the date it was checked.</p>
      </section>
    </>
  );
}
