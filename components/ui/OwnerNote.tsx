import { copy } from "@/lib/copy";
import { siteConfig } from "@/site.config";

/** A reminder for the owner. Only appears while needsOwnerReview is true, and never in production. */
export function OwnerNote() {
  if (!siteConfig.needsOwnerReview || process.env.NODE_ENV === "production") return null;
  return (
    <p role="note" className="mb-5 rounded-card border-2 border-dashed border-accent-3 bg-accent-3/20 px-4 py-3 text-sm font-medium">
      {copy.ownerReview}
    </p>
  );
}
