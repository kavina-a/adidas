"use client";

import { useEffect } from "react";
import { track } from "@/lib/analytics";
import { pushRecent } from "@/lib/actions";

/** Records the visit in "recently viewed" (on this device) and counts the view (no personal data). */
export function TrackView({ id, slug }: { id: string; slug: string }) {
  useEffect(() => {
    pushRecent(id);
    track("view_product", { product: slug });
  }, [id, slug]);
  return null;
}
