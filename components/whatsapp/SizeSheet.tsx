"use client";

import Image from "next/image";
import { useState } from "react";
import { useCatalog } from "@/components/CatalogProvider";
import { SizePicker } from "@/components/product/SizePicker";
import { SizeGuideButton } from "@/components/product/SizeGuide";
import { Button } from "@/components/ui/Button";
import { Sheet } from "@/components/ui/Sheet";
import { addSizeToList } from "@/lib/actions";
import { copy } from "@/lib/copy";
import { formatAskingPrice } from "@/lib/format";
import { closeSizeSheet } from "@/lib/stores";

/** Opens from a card's Add button when more than one size is in stock. */
export function SizeSheet({ productId }: { productId: string }) {
  const { byId } = useCatalog();
  const p = byId.get(productId);
  const [size, setSize] = useState<string | null>(null);
  if (!p) return null;
  return (
    <Sheet
      title={copy.sizeSheet.title(p.name)}
      onClose={closeSizeSheet}
      footer={
        <Button
          full
          size="lg"
          disabled={!size}
          onClick={() => {
            if (size && addSizeToList(p, size)) closeSizeSheet();
          }}
        >
          {size ? copy.sizeSheet.confirm : copy.sizeSheet.pick}
        </Button>
      }
    >
      <div className="mb-4 flex items-center gap-3">
        <div className="relative size-16 shrink-0 overflow-hidden rounded-tile bg-canvas">
          <Image src={p.cover.src} alt="" fill sizes="64px" quality={60} className="object-cover" />
        </div>
        <div className="min-w-0">
          <p className="truncate font-condensed text-2xl leading-none">{p.name}</p>
          <p className="mt-1 font-ui text-base font-extrabold">{formatAskingPrice(p.priceLKR)}</p>
        </div>
      </div>
      <SizePicker sizes={p.sizes} value={size} onChange={setSize} />
      <div className="mt-3">
        <SizeGuideButton />
      </div>
    </Sheet>
  );
}
