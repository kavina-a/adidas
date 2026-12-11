"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { Button, buttonClasses } from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/ui/Icons";
import { Sheet } from "@/components/ui/Sheet";
import { copyText } from "@/lib/clipboard";
import { copy } from "@/lib/copy";
import { closeSentSheet, uiStore, type UIState } from "@/lib/stores";
import { useListSummary } from "@/lib/useList";

type Sent = NonNullable<UIState["sentSheet"]>;

/**
 * Shown right after tapping Send. The list is deliberately kept: the visitor
 * may not actually press send in WhatsApp, and nothing should be lost.
 */
export function SentSheet({ sent }: { sent: Sent }) {
  const { plan } = useListSummary();
  const [copied, setCopied] = useState(false);
  const next = plan.batches[sent.index]; // batches are 0-based; sent.index is 1-based, so this is the following one

  return (
    <Sheet
      title={copy.sent.title}
      onClose={closeSentSheet}
      footer={
        <Button full variant="primary" onClick={closeSentSheet}>
          {copy.sent.done}
        </Button>
      }
    >
      <p className="text-[15px] leading-relaxed">{copy.sent.body}</p>
      <div className="mt-4 grid gap-2">
        <a href={sent.url} target="_blank" rel="noopener noreferrer" className={buttonClasses({ variant: "whatsapp", full: true })}>
          <WhatsAppIcon /> {copy.sent.tryAgain}
        </a>
        <Button
          variant="secondary"
          full
          onClick={async () => {
            const ok = await copyText(sent.message);
            setCopied(ok);
          }}
        >
          {copied ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
          {copied ? copy.list.copied : copy.list.copy}
        </Button>
        {next ? (
          <a
            href={next.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              uiStore.set((u) => ({
                ...u,
                sentSheet: { url: next.url, message: next.message, index: sent.index + 1, total: sent.total },
              }))
            }
            className={buttonClasses({ variant: "whatsapp", full: true })}
          >
            <WhatsAppIcon /> {copy.sent.next(sent.index + 1, sent.total)}
          </a>
        ) : null}
      </div>
    </Sheet>
  );
}
