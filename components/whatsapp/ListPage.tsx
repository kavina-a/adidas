"use client";

import { useHydrated } from "@/lib/store";
import { copy } from "@/lib/copy";
import { useListSummary } from "@/lib/useList";
import { Skeleton } from "@/components/ui/Skeleton";
import { ClearListButton, ListEmpty, ListLines, ListTotals, ProfileFields } from "./ListView";
import { SendPanel } from "./SendPanel";

export function ListPage() {
  const summary = useListSummary();
  const hydrated = useHydrated();

  if (!hydrated) {
    return (
      <div className="space-y-3" aria-busy="true">
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
      </div>
    );
  }
  if (summary.storedCount === 0) return <ListEmpty />;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_24rem] lg:items-start">
      <section aria-label={copy.list.title} className="rounded-sheet bg-white px-4 py-2 shadow-card md:px-6">
        <ListLines summary={summary} />
        <div className="flex justify-end pb-2">
          <ClearListButton />
        </div>
      </section>
      <aside className="space-y-4 rounded-sheet bg-white p-4 shadow-card md:p-6 lg:sticky lg:top-24">
        <ListTotals summary={summary} />
        <ProfileFields />
        <SendPanel summary={summary} showPreview />
      </aside>
    </div>
  );
}
