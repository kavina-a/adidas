import type { ReactNode } from "react";
import { cn } from "./cn";

/** Coral discount badge. Dark text, because white on coral fails contrast. */
export function DiscountBadge({ text, className }: { text: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-pill bg-accent-1 px-2.5 py-1 font-ui text-xs font-extrabold leading-none text-ink",
        className,
      )}
    >
      {text}
    </span>
  );
}

export function Tag({
  children,
  tone = "dark",
  className,
}: {
  children: ReactNode;
  tone?: "dark" | "light" | "warn" | "yellow";
  className?: string;
}) {
  const tones = {
    dark: "bg-ink text-accent-2",
    light: "bg-white text-ink border border-line",
    warn: "bg-accent-3 text-ink",
    yellow: "bg-accent-3 text-ink",
  } as const;
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-pill px-2.5 py-1 font-ui text-[11px] font-bold leading-none",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Words, never colour alone: SOLD / RESERVED stamps. */
export function Stamp({ children, tone = "sold" }: { children: ReactNode; tone?: "sold" | "reserved" }) {
  return (
    <span
      className={cn(
        "-rotate-6 rounded-tile border-[3px] px-4 py-1.5 font-condensed text-3xl leading-none tracking-wider",
        tone === "sold" ? "border-white bg-ink/80 text-white" : "border-ink bg-accent-3 text-ink",
      )}
    >
      {children}
    </span>
  );
}
