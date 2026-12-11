"use client";

import { Minus, Plus } from "lucide-react";
import { cn } from "./cn";

export function QtyStepper({
  value,
  max,
  onChange,
  tone = "light",
  label = "Quantity",
}: {
  value: number;
  max: number;
  onChange: (n: number) => void;
  tone?: "light" | "dark";
  label?: string;
}) {
  const btn = cn(
    "grid size-11 place-items-center rounded-pill transition active:scale-90 disabled:opacity-35",
    tone === "dark" ? "text-white hover:bg-white/10" : "text-ink hover:bg-ink/5",
  );
  return (
    <div
      role="group"
      aria-label={label}
      className={cn("inline-flex items-center rounded-pill", tone === "dark" ? "bg-ink-3" : "border border-line bg-white")}
    >
      <button type="button" className={btn} aria-label="Decrease quantity" disabled={value <= 1} onClick={() => onChange(value - 1)}>
        <Minus size={18} aria-hidden="true" />
      </button>
      <span aria-live="polite" className={cn("min-w-8 text-center font-ui text-base font-bold", tone === "dark" && "text-white")}>
        {value}
      </span>
      <button type="button" className={btn} aria-label="Increase quantity" disabled={value >= max} onClick={() => onChange(value + 1)}>
        <Plus size={18} aria-hidden="true" />
      </button>
    </div>
  );
}
