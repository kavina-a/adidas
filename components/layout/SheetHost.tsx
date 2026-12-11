"use client";

import dynamic from "next/dynamic";
import { useStore } from "@/lib/store";
import { uiStore } from "@/lib/stores";

// Sheets load only when first opened, keeping them out of every page's initial JavaScript.
const ListSheet = dynamic(() => import("@/components/whatsapp/ListSheet").then((m) => m.ListSheet), { ssr: false });
const SizeSheet = dynamic(() => import("@/components/whatsapp/SizeSheet").then((m) => m.SizeSheet), { ssr: false });
const SentSheet = dynamic(() => import("@/components/whatsapp/SentSheet").then((m) => m.SentSheet), { ssr: false });

export function SheetHost() {
  const ui = useStore(uiStore);
  return (
    <>
      {ui.listSheet ? <ListSheet /> : null}
      {ui.sizeSheetFor ? <SizeSheet productId={ui.sizeSheetFor} /> : null}
      {ui.sentSheet ? <SentSheet sent={ui.sentSheet} /> : null}
    </>
  );
}
