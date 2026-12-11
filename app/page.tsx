import Link from "next/link";
import { CategoryStack } from "@/components/home/CategoryStack";
import { SearchBox } from "@/components/layout/SearchBox";
import { ProductRow } from "@/components/product/ProductGrid";
import { ButtonLink } from "@/components/ui/Button";
import { categoryCounts, getCards } from "@/lib/catalog";
import { copy } from "@/lib/copy";
import { siteConfig } from "@/site.config";

export default function Home() {
  const cards = getCards();
  const live = cards.filter((c) => c.status !== "sold");
  const savings = [...live].filter((c) => c.price.showBadge).sort((a, b) => b.price.savingPct - a.price.savingPct).slice(0, 8);
  const justIn = [...live].sort((a, b) => Date.parse(b.addedAt) - Date.parse(a.addedAt)).slice(0, 8);
  const topPct = savings[0]?.price.savingPct ?? 0;
  const counts = categoryCounts();

  return (
    <div className="space-y-10 md:space-y-14">
      {/* Hero: dark card, big condensed headline */}
      <section aria-labelledby="hero-h" className="relative overflow-hidden rounded-sheet bg-ink px-5 pb-6 pt-8 text-white md:px-12 md:py-16">
        <p aria-hidden="true" className="outline-word absolute -right-4 top-2 text-[7.5rem] md:text-[14rem]">
          {copy.hero.outlineWord}
        </p>
        <div className="relative">
          <h1 id="hero-h" className="font-condensed text-[4.2rem] leading-[0.88] md:text-[8rem]">
            {copy.hero.headline[0]}
            <br />
            <span className="text-accent-2">{copy.hero.headline[1]}</span>
          </h1>
          <p className="mt-4 max-w-md font-ui text-base font-semibold text-white/85 md:text-xl">{copy.hero.promise}</p>
          <p className="mt-2 max-w-lg text-sm leading-relaxed text-white/70 md:text-base">{copy.hero.sub}</p>
          <SearchBox id="home-search" className="mt-6 max-w-lg" />
          <div className="mt-4 flex flex-wrap gap-3">
            <ButtonLink href="/shop" variant="light" size="lg">{copy.hero.shopNow}</ButtonLink>
            <ButtonLink href="/how-it-works" variant="outline-light" size="lg">
              {copy.hero.howItWorks}
            </ButtonLink>
          </div>
          <p className="mt-5 text-sm text-white/65">{siteConfig.replyTime}</p>
        </div>
      </section>

      {/* Category tab-cards */}
      <section aria-labelledby="cat-h">
        <div className="mb-3 flex items-end justify-between">
          <h2 id="cat-h" className="font-condensed text-4xl md:text-5xl">{copy.sections.categories}</h2>
          <Link href="/categories" className="inline-flex min-h-11 items-center font-ui text-sm font-bold underline underline-offset-4">{copy.sections.viewAll}</Link>
        </div>
        <div className="mx-auto max-w-2xl md:max-w-3xl"><CategoryStack counts={counts} /></div>
      </section>

      {/* Biggest savings banner + row */}
      {savings.length > 0 ? (
        <section aria-labelledby="sav-h">
          <Link
            href="/shop?sort=saving"
            className="relative mb-4 block overflow-hidden rounded-sheet bg-ink px-6 py-7 text-white md:px-10 md:py-10"
          >
            <p aria-hidden="true" className="outline-word absolute -bottom-3 right-2 text-8xl md:text-[9rem]">SALE</p>
            <p className="relative font-ui text-xs font-bold uppercase tracking-widest text-accent-2">{copy.banner.eyebrow}</p>
            <p className="relative mt-1 font-condensed text-5xl leading-none md:text-7xl">
              Get your special deal
            </p>
            <p className="relative mt-1 font-condensed text-6xl leading-none text-accent-1 md:text-8xl">{copy.banner.upTo(topPct)}</p>
            <span className="relative mt-4 inline-flex min-h-11 items-center rounded-pill bg-white px-5 font-ui text-sm font-bold text-ink">{copy.banner.cta}</span>
          </Link>
          <div className="mb-3 flex items-end justify-between">
            <h2 id="sav-h" className="font-condensed text-4xl md:text-5xl">{copy.sections.biggestSavings}</h2>
            <Link href="/shop?sort=saving" className="inline-flex min-h-11 items-center font-ui text-sm font-bold underline underline-offset-4">{copy.sections.viewAll}</Link>
          </div>
          <ProductRow products={savings} label={copy.sections.biggestSavings} />
        </section>
      ) : null}

      <section aria-labelledby="new-h">
        <div className="mb-3 flex items-end justify-between">
          <h2 id="new-h" className="font-condensed text-4xl md:text-5xl">{copy.sections.justIn}</h2>
          <Link href="/shop?sort=newest" className="inline-flex min-h-11 items-center font-ui text-sm font-bold underline underline-offset-4">{copy.sections.viewAll}</Link>
        </div>
        <ProductRow products={justIn} label={copy.sections.justIn} />
      </section>

      {/* Trust strip */}
      <section aria-labelledby="trust-h" className="rounded-sheet bg-white p-5 shadow-card md:p-8">
        <h2 id="trust-h" className="font-condensed text-4xl md:text-5xl">{copy.sections.trust}</h2>
        <ul className="mt-4 grid gap-4 md:grid-cols-3">
          {copy.trust.map((t, i) => (
            <li key={t.title} className="rounded-card bg-canvas p-4">
              <span aria-hidden="true" className="mb-2 block h-1.5 w-10 rounded-pill" style={{ background: ["var(--color-accent-1)", "var(--color-accent-2)", "var(--color-accent-3)"][i] }} />
              <p className="font-ui text-base font-extrabold">{t.title}</p>
              <p className="mt-1 text-sm text-muted">{t.body}</p>
            </li>
          ))}
        </ul>
        {siteConfig.claimGenuine ? (
          <p className="mt-4 rounded-card bg-ink p-4 text-sm text-white">
            <strong className="font-ui text-accent-2">100% genuine.</strong> {siteConfig.genuineProof.join(". ")}.
          </p>
        ) : null}
      </section>

      {/* How it works */}
      <section aria-labelledby="how-h">
        <h2 id="how-h" className="mb-3 font-condensed text-4xl md:text-5xl">{copy.sections.howSteps}</h2>
        <ol className="grid gap-3 md:grid-cols-3">
          {copy.steps.map((s, i) => (
            <li key={s.title} className="flex gap-4 rounded-card bg-white p-4 shadow-card">
              <span className="grid size-12 shrink-0 place-items-center rounded-pill bg-ink font-condensed text-3xl text-accent-2">{i + 1}</span>
              <div>
                <p className="font-ui text-base font-extrabold">{s.title}</p>
                <p className="mt-1 text-sm text-muted">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* FAQ teaser */}
      <section aria-labelledby="faq-h" className="rounded-sheet bg-white p-5 shadow-card md:p-8">
        <h2 id="faq-h" className="font-condensed text-4xl md:text-5xl">{copy.sections.faq}</h2>
        <div className="mt-3 divide-y divide-line">
          {copy.faq.slice(0, 3).map((f) => (
            <details key={f.q} className="group py-1">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 font-ui text-[15px] font-bold [&::-webkit-details-marker]:hidden">
                {f.q}<span aria-hidden="true" className="text-xl transition group-open:rotate-45">+</span>
              </summary>
              <p className="pb-3 text-[15px] leading-relaxed text-muted">{f.a}</p>
            </details>
          ))}
        </div>
        <Link href="/faq" className="mt-2 inline-flex min-h-11 items-center font-ui text-sm font-bold underline underline-offset-4">All questions</Link>
      </section>
    </div>
  );
}
