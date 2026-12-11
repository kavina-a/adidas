import type { ReactNode } from "react";

export function PageHeader({ title, intro, children }: { title: string; intro?: string; children?: ReactNode }) {
  return (
    <header className="mb-5 md:mb-8">
      <h1 className="font-condensed text-5xl leading-[0.95] md:text-6xl">{title}</h1>
      {intro ? <p className="mt-2 max-w-2xl text-[15px] text-muted md:text-base">{intro}</p> : null}
      {children}
    </header>
  );
}

export function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-sheet bg-white px-6 py-12 text-center shadow-card">
      <p className="font-condensed text-4xl md:text-5xl">{title}</p>
      <p className="mx-auto mt-2 max-w-sm text-muted">{body}</p>
      {action ? <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div> : null}
    </div>
  );
}
