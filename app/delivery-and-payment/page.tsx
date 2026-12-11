import type { Metadata } from "next";
import { OwnerNote } from "@/components/ui/OwnerNote";
import { PageHeader } from "@/components/ui/PageHeader";
import { copy } from "@/lib/copy";
import { formatLKR } from "@/lib/format";
import { siteConfig } from "@/site.config";

export const metadata: Metadata = {
  title: "Delivery and payment",
  description: "Delivery areas, fees, timings, payment methods, returns and exchanges.",
  alternates: { canonical: "/delivery-and-payment" },
};

const card = "rounded-card bg-white p-5 shadow-card";

export default function Page() {
  const d = siteConfig.delivery;
  return (
    <>
      <PageHeader title={copy.pages.delivery.title} intro={siteConfig.replyTime} />
      <OwnerNote />
      <div className="grid gap-4 md:grid-cols-2">
        <section className={card} aria-labelledby="del-h">
          <h2 id="del-h" className="font-condensed text-3xl">Delivery</h2>
          <ul className="mt-2 space-y-3 text-[15px]">
            {[d.colombo, d.island].map((x) => (
              <li key={x.label}>
                <strong className="font-ui">{x.label}</strong>: {formatLKR(x.fee)}
                <br />
                <span className="text-muted">{x.days}</span>
              </li>
            ))}
            <li className="text-muted">{d.pickup}</li>
          </ul>
        </section>
        <section className={card} aria-labelledby="pay-h">
          <h2 id="pay-h" className="font-condensed text-3xl">Payment</h2>
          <ul className="mt-2 space-y-3 text-[15px]">
            {siteConfig.payment.map((x) => (
              <li key={x.label}>
                <strong className="font-ui">{x.label}</strong>
                <br />
                <span className="text-muted">{x.detail}</span>
              </li>
            ))}
          </ul>
        </section>
        <section className={card} aria-labelledby="ret-h">
          <h2 id="ret-h" className="font-condensed text-3xl">Returns</h2>
          <p className="mt-2 text-[15px] leading-relaxed">{siteConfig.policies.returns}</p>
        </section>
        <section className={card} aria-labelledby="exc-h">
          <h2 id="exc-h" className="font-condensed text-3xl">Exchanges</h2>
          <p className="mt-2 text-[15px] leading-relaxed">{siteConfig.policies.exchange}</p>
        </section>
        <section className={`${card} md:col-span-2`} aria-labelledby="priv-h">
          <h2 id="priv-h" className="font-condensed text-3xl">Privacy</h2>
          <p className="mt-2 text-[15px] leading-relaxed">{siteConfig.policies.privacy}</p>
        </section>
      </div>
    </>
  );
}
