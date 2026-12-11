"use client";

import { Heart } from "lucide-react";
import { useState } from "react";
import { toggleSaved } from "@/lib/actions";
import { copy } from "@/lib/copy";
import { savedStore } from "@/lib/stores";
import { useStore } from "@/lib/store";
import { cn } from "./cn";

export function HeartButton({
  product,
  className,
  tone = "overlay",
}: {
  product: { id: string; name: string };
  className?: string;
  tone?: "overlay" | "plain";
}) {
  const saved = useStore(savedStore).includes(product.id);
  const [pop, setPop] = useState(false);
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? copy.card.unsave(product.name) : copy.card.save(product.name)}
      onClick={() => {
        toggleSaved(product);
        setPop(true);
      }}
      className={cn(
        "grid size-11 place-items-center rounded-pill transition active:scale-90",
        tone === "overlay" ? "bg-ink/80 text-white backdrop-blur" : "border-2 border-ink bg-white text-ink",
        className,
      )}
    >
      <Heart
        size={20}
        aria-hidden="true"
        className={cn(pop && "animate-pop")}
        onAnimationEnd={() => setPop(false)}
        fill={saved ? "currentColor" : "none"}
        color={saved && tone === "overlay" ? "#f07a54" : "currentColor"}
      />
    </button>
  );
}
