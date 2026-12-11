"use client";

import { Ruler } from "lucide-react";
import { useState } from "react";
import { Sheet } from "@/components/ui/Sheet";
import { copy } from "@/lib/copy";
import { clothingSizes, shoeSizes, sizeGuideNotes } from "@/lib/sizeGuide";
import { siteConfig } from "@/site.config";

const th = "px-3 py-2 text-left font-ui text-xs font-bold uppercase tracking-wide text-muted";
const td = "px-3 py-2.5 font-ui text-sm";

export function SizeGuideButton({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={
          className ??
          "inline-flex min-h-11 items-center gap-1.5 font-ui text-sm font-bold underline decoration-dotted underline-offset-4"
        }
      >
        <Ruler size={16} aria-hidden="true" />
        {copy.product.sizeGuide}
      </button>
      {open ? (
        <Sheet title={copy.product.sizeGuide} onClose={() => setOpen(false)} size="lg">
          <p className="text-sm text-muted">EU, UK, US and foot length side by side. Approximate, because fit varies by model.</p>

          <h3 className="mt-5 font-condensed text-2xl">Shoes</h3>
          <div className="mt-2 overflow-x-auto rounded-card border border-line">
            <table className="w-full min-w-[20rem]">
              <thead className="bg-canvas">
                <tr>
                  <th className={th}>UK</th>
                  <th className={th}>EU</th>
                  <th className={th}>US</th>
                  <th className={th}>Foot (cm)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {shoeSizes.map((r) => (
                  <tr key={r.uk}>
                    <td className={`${td} font-bold`}>{r.uk}</td>
                    <td className={td}>{r.eu}</td>
                    <td className={td}>{r.us}</td>
                    <td className={td}>{r.cm}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h3 className="mt-6 font-condensed text-2xl">Clothing</h3>
          <div className="mt-2 overflow-x-auto rounded-card border border-line">
            <table className="w-full min-w-[20rem]">
              <thead className="bg-canvas">
                <tr>
                  <th className={th}>Size</th>
                  <th className={th}>Chest</th>
                  <th className={th}>UK</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {clothingSizes.map((r) => (
                  <tr key={r.size}>
                    <td className={`${td} font-bold`}>{r.size}</td>
                    <td className={td}>{r.chest}</td>
                    <td className={td}>{r.uk}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="mt-5 list-disc space-y-1.5 pl-5 text-sm">
            {sizeGuideNotes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
          {siteConfig.needsOwnerReview && process.env.NODE_ENV !== "production" ? (
            <p className="mt-4 rounded-tile bg-accent-3/40 p-3 text-xs">{copy.ownerReview}</p>
          ) : null}
        </Sheet>
      ) : null}
    </>
  );
}
