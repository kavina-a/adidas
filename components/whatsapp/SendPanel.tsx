"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { buttonClasses } from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/ui/Icons";
import { cn } from "@/components/ui/cn";
import { track } from "@/lib/analytics";
import { copyText } from "@/lib/clipboard";
import { copy } from "@/lib/copy";
import { enquiryUrl } from "@/lib/links";
import { showToast, uiStore } from "@/lib/stores";
import type { ListSummary } from "@/lib/useList";

/**
 * The send buttons. Each is a real <a target="_blank">, never window.open after
 * async work, so pop-up blockers stay out of the way. Tapping one records a
 * count-only analytics event and shows the "your message is ready" sheet; the
 * default navigation to WhatsApp is left alone.
 */
export function SendPanel({ summary, showPreview = false }: { summary: ListSummary; showPreview?: boolean }) {
  const { plan, count, total } = summary;
  const [copied, setCopied] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const many = plan.batches.length > 1;
  const disabled = plan.batches.length === 0;

  async function onCopy() {
    const text = plan.batches.map((b) => b.message).join("\n\n----------\n\n");
    const ok = await copyText(text);
    if (ok) {
      setCopied(true);
      showToast(copy.list.copied);
      window.setTimeout(() => setCopied(false), 2000);
    } else {
      showToast(copy.list.copyFailed);
    }
  }

  return (
    <div className="space-y-3">
      {plan.notice ? (
        <p role="note" className="rounded-tile bg-accent-3/35 px-3 py-2 text-sm font-medium">
          {plan.notice}
        </p>
      ) : null}

      <div className="space-y-2">
        {disabled ? (
          <span aria-disabled="true" className={buttonClasses({ variant: "whatsapp", size: "lg", full: true, className: "opacity-50" })}>
            <WhatsAppIcon /> {copy.list.send}
          </span>
        ) : (
          plan.batches.map((b, i) => (
            <a
              key={i}
              href={b.url}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="send-whatsapp"
              onClick={() => {
                track("whatsapp_click", { items: b.itemCount, total: b.total });
                uiStore.set((u) => ({ ...u, sentSheet: { url: b.url, message: b.message, index: i + 1, total: plan.batches.length } }));
              }}
              className={buttonClasses({ variant: "whatsapp", size: "lg", full: true })}
            >
              <WhatsAppIcon />
              {many ? copy.list.sendPart(i + 1, plan.batches.length) : copy.list.send}
            </a>
          ))
        )}
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <button
          type="button"
          onClick={onCopy}
          disabled={disabled}
          className="inline-flex min-h-11 items-center gap-2 font-ui text-sm font-bold underline underline-offset-4 disabled:opacity-40"
        >
          {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
          {copied ? copy.list.copied : copy.list.copy}
        </button>
        {showPreview && !disabled ? (
          <button
            type="button"
            aria-expanded={previewOpen}
            onClick={() => setPreviewOpen((o) => !o)}
            className="inline-flex min-h-11 items-center font-ui text-sm font-bold underline underline-offset-4"
          >
            {previewOpen ? copy.list.hidePreview : copy.list.preview}
          </button>
        ) : null}
        <a
          href={enquiryUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className={cn("inline-flex min-h-11 items-center font-ui text-sm font-bold underline underline-offset-4")}
        >
          {copy.list.messageMe}
        </a>
      </div>
      <span className="sr-only" aria-live="polite">
        {count} items, total {total}
      </span>

      {previewOpen ? (
        <div className="space-y-2">
          {plan.batches.map((b, i) => (
            <pre
              key={i}
              className="max-h-64 overflow-auto whitespace-pre-wrap rounded-tile bg-canvas p-3 font-sans text-xs leading-relaxed"
            >
              {b.message}
            </pre>
          ))}
        </div>
      ) : null}
    </div>
  );
}
