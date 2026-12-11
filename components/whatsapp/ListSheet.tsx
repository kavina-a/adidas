"use client";

import Link from "next/link";
import { Sheet } from "@/components/ui/Sheet";
import { copy } from "@/lib/copy";
import { closeListSheet } from "@/lib/stores";
import { useListSummary } from "@/lib/useList";
import { ClearListButton, ListEmpty, ListLines, ListTotals, ProfileFields } from "./ListView";
import { SendPanel } from "./SendPanel";

export function ListSheet() {
  const summary = useListSummary();
  const empty = summary.storedCount === 0;
  return (
    <Sheet
      title={copy.list.title}
      onClose={closeListSheet}
      size="lg"
      footer={empty ? undefined : <SendPanel summary={summary} />}
    >
      {empty ? (
        <ListEmpty onNavigate={closeListSheet} />
      ) : (
        <div className="space-y-4">
          <ListLines summary={summary} onNavigate={closeListSheet} />
          <ListTotals summary={summary} />
          <ProfileFields />
          <div className="flex items-center justify-between">
            <ClearListButton />
            <Link href="/list" onClick={closeListSheet} className="inline-flex min-h-11 items-center font-ui text-sm font-bold underline underline-offset-4">
              Open full page
            </Link>
          </div>
        </div>
      )}
    </Sheet>
  );
}
