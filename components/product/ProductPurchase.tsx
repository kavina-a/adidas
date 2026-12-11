"use client";

import { Check, ExternalLink, Heart, Plus, Scale, Share2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button, ButtonLink, buttonClasses } from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/ui/Icons";
import { QtyStepper } from "@/components/ui/QtyStepper";
import { cn } from "@/components/ui/cn";
import { addSizeToList, isPurchasable, toggleCompare, toggleSaved } from "@/lib/actions";
import { track } from "@/lib/analytics";
import { copyText } from "@/lib/clipboard";
import { copy } from "@/lib/copy";
import { enquiryUrl, textUrl } from "@/lib/links";
import { useStore } from "@/lib/store";
import { compareStore, savedStore, showToast } from "@/lib/stores";
import type { CardData } from "@/lib/types";
import { buildMessage } from "@/lib/whatsapp";
import { siteConfig } from "@/site.config";
import { SizeGuideButton } from "./SizeGuide";
import { SizePicker } from "./SizePicker";

/** Publishes the sticky bar's height so the bottom dock can sit above it. */
function ActionBar({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const set = () => document.documentElement.style.setProperty("--action-bar-h", `${el.offsetHeight}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => {
      ro.disconnect();
      document.documentElement.style.removeProperty("--action-bar-h");
    };
  }, []);
  return (
    <div
      ref={ref}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur md:hidden"
    >
      {children}
    </div>
  );
}

function SecondaryActions({
  p,
  retailUrl,
  saved,
  comparing,
  onShare,
}: {
  p: CardData;
  retailUrl?: string;
  saved: boolean;
  comparing: boolean;
  onShare: () => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {retailUrl ? (
        <ButtonLink href={retailUrl} external variant="secondary" size="sm" className="col-span-2 sm:col-span-1">
          <ExternalLink size={16} aria-hidden="true" /> <span className="truncate">{copy.product.checkOriginal}</span>
        </ButtonLink>
      ) : null}
      <Button variant="secondary" size="sm" aria-pressed={saved} onClick={() => toggleSaved(p)}>
        <Heart size={16} aria-hidden="true" fill={saved ? "currentColor" : "none"} />
        {saved ? copy.product.saved : copy.product.save}
      </Button>
      <Button variant="secondary" size="sm" aria-pressed={comparing} onClick={() => toggleCompare(p)}>
        <Scale size={16} aria-hidden="true" />
        {comparing ? copy.product.comparing : copy.product.compare}
      </Button>
      <Button variant="secondary" size="sm" onClick={onShare}>
        <Share2 size={16} aria-hidden="true" />
        {copy.product.share}
      </Button>
    </div>
  );
}

export function ProductPurchase({ product: p, retailUrl }: { product: CardData; retailUrl?: string }) {
  const [size, setSize] = useState<string | null>(() => {
    const open = p.sizes.filter((s) => s.stock > 0);
    return open.length === 1 ? open[0].label : null;
  });
  const [qty, setQty] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const pickerRef = useRef<HTMLDivElement>(null);
  const saved = useStore(savedStore).includes(p.id);
  const comparing = useStore(compareStore).includes(p.id);

  const stock = p.sizes.find((s) => s.label === size)?.stock ?? 0;
  const maxQty = Math.max(stock, 1);
  const qtyShown = Math.min(qty, maxQty);
  const purchasable = isPurchasable(p);

  const askUrl = useMemo(() => {
    const message = buildMessage({
      storeName: siteConfig.storeName,
      siteUrl: siteConfig.siteUrl,
      includeUrls: true,
      lines: [
        {
          name: p.name,
          colour: p.colour,
          slug: p.slug,
          size: size ?? undefined,
          qty: qtyShown,
          unitPrice: p.priceLKR,
          unitRetail: p.price.retailLKR,
          showRetail: p.price.showStrike && p.priceLKR != null,
        },
      ],
    });
    return textUrl(message);
  }, [p, size, qtyShown]);

  function onAdd() {
    if (!size) {
      pickerRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      pickerRef.current?.querySelector<HTMLElement>("button:not([disabled])")?.focus();
      showToast(copy.product.pickSize);
      return;
    }
    if (addSizeToList(p, size, qtyShown)) {
      setJustAdded(true);
      window.setTimeout(() => setJustAdded(false), 1600);
    }
  }

  async function onShare() {
    const url = `${siteConfig.siteUrl.replace(/\/+$/, "")}/product/${p.slug}`;
    track("share", { product: p.slug });
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: `${p.name} | ${siteConfig.storeName}`, url });
        return;
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
      }
    }
    showToast((await copyText(url)) ? copy.toast.linkCopied : url);
  }

  const addLabel = justAdded ? copy.product.added : size || !purchasable ? copy.product.addToList : copy.product.pickSize;
  const AddIcon = justAdded ? Check : Plus;

  if (p.status === "sold" || p.status === "reserved") {
    const sold = p.status === "sold";
    return (
      <div className="space-y-4">
        <div className="rounded-card bg-ink p-5 text-white">
          <p className="font-condensed text-3xl leading-none">{sold ? copy.product.soldTitle : copy.product.reservedTitle}</p>
          <p className="mt-2 text-sm text-white/80">{sold ? copy.product.soldBody : copy.product.reservedBody}</p>
          <a
            href={enquiryUrl(sold ? `something like the ${p.name}` : `the ${p.name}, if it becomes available`)}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClasses({ variant: "whatsapp", full: true, className: "mt-4" })}
          >
            <WhatsAppIcon /> {sold ? copy.product.soldAsk : copy.product.reservedAsk}
          </a>
        </div>
        <SecondaryActions p={p} retailUrl={retailUrl} saved={saved} comparing={comparing} onShare={onShare} />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {p.sizes.length > 0 ? (
        <div ref={pickerRef}>
          <div className="mb-2 flex items-center justify-between">
            <h2 className="font-ui text-sm font-extrabold uppercase tracking-wider">{copy.product.size}</h2>
            <SizeGuideButton />
          </div>
          <SizePicker sizes={p.sizes} value={size} onChange={(s) => { setSize(s); setQty(1); }} />
        </div>
      ) : null}

      {purchasable ? (
        <div className="hidden items-center gap-3 md:flex">
          <QtyStepper value={qtyShown} max={maxQty} onChange={setQty} />
          <Button size="lg" className="flex-1" onClick={onAdd} data-testid="add-to-list">
            <AddIcon size={18} aria-hidden="true" /> {addLabel}
          </Button>
        </div>
      ) : null}
      <a
        href={askUrl}
        target="_blank"
        rel="noopener noreferrer"
        data-testid="ask-whatsapp"
        onClick={() => track("whatsapp_click", { items: 1, total: (p.priceLKR ?? 0) * qtyShown })}
        className={buttonClasses({ variant: "whatsapp", size: "lg", full: true })}
      >
        <WhatsAppIcon /> {copy.product.askWhatsApp}
      </a>

      <SecondaryActions p={p} retailUrl={retailUrl} saved={saved} comparing={comparing} onShare={onShare} />

      {purchasable ? (
        <ActionBar>
          <div className="mx-auto flex max-w-xl items-center gap-2">
            <div className="flex flex-1 items-center justify-between gap-1 rounded-pill bg-ink p-1.5 ring-2 ring-ink">
              <QtyStepper value={qtyShown} max={maxQty} onChange={setQty} tone="dark" />
              <button
                type="button"
                onClick={onAdd}
                data-testid="add-to-list-mobile"
                className={cn(
                  "inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-pill bg-white px-4 font-ui text-[15px] font-bold text-ink transition active:scale-[0.97]",
                  !size && "bg-accent-3",
                )}
              >
                <AddIcon size={18} aria-hidden="true" />
                {addLabel}
              </button>
            </div>
            <a
              href={askUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={copy.product.askWhatsApp}
              onClick={() => track("whatsapp_click", { items: 1, total: (p.priceLKR ?? 0) * qtyShown })}
              className="grid size-[3.75rem] shrink-0 place-items-center rounded-pill bg-[#25d366] text-ink transition active:scale-95"
            >
              <WhatsAppIcon width={26} height={26} />
            </a>
          </div>
        </ActionBar>
      ) : null}
    </div>
  );
}
