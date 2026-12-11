"use client";

import { X } from "lucide-react";
import { dismissToast, toastStore } from "@/lib/stores";
import { useStore } from "@/lib/store";

export function Toaster() {
  const toasts = useStore(toastStore);
  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="pointer-events-none fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+9.5rem)] z-[70] flex flex-col items-center gap-2 px-4 md:bottom-8"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          className="pointer-events-auto flex w-full max-w-sm animate-toast-in items-center gap-3 rounded-card bg-ink px-4 py-3 text-sm font-medium text-white shadow-float"
        >
          <span className="flex-1 leading-snug">{t.message}</span>
          {t.actionLabel && t.onAction ? (
            <button
              type="button"
              onClick={() => {
                t.onAction?.();
                dismissToast(t.id);
              }}
              className="min-h-11 rounded-pill px-3 font-ui font-bold text-accent-2 underline underline-offset-2"
            >
              {t.actionLabel}
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => dismissToast(t.id)}
            aria-label="Dismiss"
            className="grid size-9 shrink-0 place-items-center rounded-pill text-white/70 hover:text-white"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
}
