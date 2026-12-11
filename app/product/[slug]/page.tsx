import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Disclaimer } from "@/components/layout/Footer";
import { PriceBlock } from "@/components/product/PriceBlock";
import { ProductFacts } from "@/components/product/ProductFacts";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ProductRow } from "@/components/product/ProductGrid";
import { ProductLinks } from "@/components/product/ProductLinks";
import { ProductPurchase } from "@/components/product/ProductPurchase";
import { TrackView } from "@/components/product/TrackView";
import { Tag } from "@/components/ui/Badge";
import { getBlur, getProduct, getProducts, getRelated, toCardData } from "@/lib/catalog";
import { copy } from "@/lib/copy";
import { conditionBlurb, formatAskingPrice, formatLKR, titleCaseCondition } from "@/lib/format";
import { siteConfig } from "@/site.config";

export const dynamicParams = false;
export function generateStaticParams() {
  return getProducts().map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) return {};
  const c = toCardData(p);
  const saving = c.price.showStrike ? ` Save ${formatLKR(c.price.savingLKR)} vs the Dubai price.` : "";
  const title = p.colour ? `Adidas ${p.name}, ${p.colour}` : `Adidas ${p.name}`;
  const description = `${formatAskingPrice(p.priceLKR ?? null)}.${saving} ${p.description ?? ""}`.slice(0, 200);
  return {
    title,
    description,
    alternates: { canonical: `/product/${slug}` },
    openGraph: { title: `${title} | ${formatAskingPrice(p.priceLKR ?? null)}`, description, type: "website", url: `/product/${slug}` },
    robots: p._seed ? { index: false } : undefined,
  };
}

const ACCORDION = "group rounded-card border border-line bg-white";
const SUMMARY = "flex min-h-14 cursor-pointer list-none items-center justify-between px-5 font-ui text-[15px] font-bold [&::-webkit-details-marker]:hidden";

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) notFound();
  const c = toCardData(p);
  const base = siteConfig.siteUrl.replace(/\/+$/, "");
  const related = getRelated(slug);
  const sold = c.status === "sold";
  const conditionExtra = p.condition ? conditionBlurb(p.condition, copy.product.conditionText) : undefined;

  const offer =
    p.priceLKR != null
      ? {
          "@type": "Offer",
          url: `${base}/product/${p.slug}`,
          priceCurrency: "LKR",
          price: p.priceLKR,
          availability: sold
            ? "https://schema.org/SoldOut"
            : c.status === "reserved"
              ? "https://schema.org/LimitedAvailability"
              : "https://schema.org/InStock",
          seller: { "@type": "Organization", name: siteConfig.storeName },
        }
      : undefined;

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: p.name,
      description: p.description,
      sku: p.articleNo ?? p.id,
      color: p.colour,
      brand: { "@type": "Brand", name: "Adidas" },
      image: p.images.map((i) => `${base}${i.src}`),
      itemCondition: p.condition?.toLowerCase().includes("new")
        ? "https://schema.org/NewCondition"
        : p.condition
          ? "https://schema.org/UsedCondition"
          : undefined,
      offers: offer,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: base },
        { "@type": "ListItem", position: 2, name: "Shop", item: `${base}/shop` },
        ...(p.category
          ? [{ "@type": "ListItem", position: 3, name: copy.categories[p.category].label, item: `${base}/shop?cat=${p.category}` }]
          : []),
        { "@type": "ListItem", position: p.category ? 4 : 3, name: p.name, item: `${base}/product/${p.slug}` },
      ],
    },
  ];

  return (
    <article className="pb-28 md:pb-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <TrackView id={p.id} slug={p.slug} />

      <nav aria-label="Breadcrumb" className="mb-3 text-xs text-muted">
        <ol className="flex flex-wrap items-center gap-x-1.5">
          <li><Link href="/" className="underline-offset-2 hover:underline">Home</Link></li>
          <li aria-hidden="true">/</li>
          <li><Link href="/shop" className="underline-offset-2 hover:underline">Shop</Link></li>
          {p.category ? (
            <>
              <li aria-hidden="true">/</li>
              <li>
                <Link href={`/shop?cat=${p.category}`} className="underline-offset-2 hover:underline">
                  {copy.categories[p.category].label}
                </Link>
              </li>
            </>
          ) : null}
        </ol>
      </nav>

      <div className="grid gap-6 md:grid-cols-2 md:gap-10">
        <ProductGallery
          name={p.name}
          sold={sold}
          images={p.images.map((i) => ({ ...i, blur: getBlur(i.src) }))}
        />

        <div className="space-y-6">
          <header>
            <div className="flex flex-wrap items-center gap-2">
              {p.condition ? <Tag tone="light">{titleCaseCondition(p.condition)}</Tag> : null}
              {p.line ? <Tag tone="light">{p.line}</Tag> : null}
              {p._seed ? <Tag tone="warn">DEMO ITEM</Tag> : null}
            </div>
            <h1 className="mt-3 font-condensed text-5xl leading-[0.95] md:text-6xl">{p.name}</h1>
            {p.colour || p.articleNo ? (
              <p className="mt-1 text-[15px] text-muted">
                {p.colour}
                {p.colour && p.articleNo ? " · " : null}
                {p.articleNo ? (
                  <>
                    {copy.product.article} <span className="font-ui font-bold text-ink">{p.articleNo}</span>
                  </>
                ) : null}
              </p>
            ) : null}
          </header>

          <PriceBlock priceLKR={p.priceLKR ?? null} bundlePriceLKR={p.bundlePriceLKR} price={c.price} dubai={p.dubai} sold={sold} />

          <ProductFacts product={p} />

          <ProductPurchase product={c} retailUrl={c.retailUrl} />

          <ProductLinks product={p} />

          <div className="space-y-2.5">
            {p.description ? (
              <details className={ACCORDION} open>
                <summary className={SUMMARY}>
                  {copy.product.accordion.description}
                  <span aria-hidden="true" className="text-xl transition group-open:rotate-45">+</span>
                </summary>
                <p className="whitespace-pre-line px-5 pb-5 text-[15px] leading-relaxed">{p.description}</p>
              </details>
            ) : null}
            {p.condition ? (
              <details className={ACCORDION}>
                <summary className={SUMMARY}>
                  {copy.product.accordion.condition}
                  <span aria-hidden="true" className="text-xl transition group-open:rotate-45">+</span>
                </summary>
                <p className="px-5 pb-5 text-[15px] leading-relaxed">
                  <strong>{titleCaseCondition(p.condition)}.</strong>
                  {conditionExtra ? ` ${conditionExtra}` : null}
                  {siteConfig.claimGenuine ? <> {siteConfig.genuineProof.join(". ")}.</> : null}
                </p>
              </details>
            ) : null}
            <details className={ACCORDION}>
              <summary className={SUMMARY}>
                {copy.product.accordion.delivery}
                <span aria-hidden="true" className="text-xl transition group-open:rotate-45">+</span>
              </summary>
              <ul className="space-y-1 px-5 pb-5 text-[15px]">
                <li>{siteConfig.delivery.colombo.label}: {formatLKR(siteConfig.delivery.colombo.fee)}, {siteConfig.delivery.colombo.days}</li>
                <li>{siteConfig.delivery.island.label}: {formatLKR(siteConfig.delivery.island.fee)}, {siteConfig.delivery.island.days}</li>
                <li><Link href="/delivery-and-payment" className="font-bold underline underline-offset-4">Delivery and payment details</Link></li>
              </ul>
            </details>
            <details className={ACCORDION}>
              <summary className={SUMMARY}>
                {copy.product.accordion.returns}
                <span aria-hidden="true" className="text-xl transition group-open:rotate-45">+</span>
              </summary>
              <p className="px-5 pb-5 text-[15px] leading-relaxed">{siteConfig.policies.returns} {siteConfig.policies.exchange}</p>
            </details>
          </div>

          <Disclaimer className="text-xs leading-relaxed text-muted" />
        </div>
      </div>

      {related.length > 0 ? (
        <section className="mt-12" aria-labelledby="related-h">
          <h2 id="related-h" className="mb-3 font-condensed text-4xl">{copy.sections.related}</h2>
          <ProductRow products={related} label={copy.sections.related} />
        </section>
      ) : null}
    </article>
  );
}
