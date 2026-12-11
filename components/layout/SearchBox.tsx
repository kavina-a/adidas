import { Search } from "lucide-react";
import { copy } from "@/lib/copy";
import { cn } from "@/components/ui/cn";

/**
 * A plain GET form to /shop?q=… — works even before JavaScript loads,
 * and the Shop page reads `q` from the URL.
 */
export function SearchBox({ className, tone = "dark", id }: { className?: string; tone?: "dark" | "light"; id?: string }) {
  return (
    <form action="/shop" method="get" role="search" className={cn("relative", className)}>
      <label htmlFor={id ?? "site-search"} className="sr-only">
        Search the shop
      </label>
      <Search
        size={18}
        aria-hidden="true"
        className={cn("pointer-events-none absolute left-4 top-1/2 -translate-y-1/2", tone === "dark" ? "text-white/60" : "text-muted")}
      />
      <input
        id={id ?? "site-search"}
        name="q"
        type="search"
        enterKeyHint="search"
        autoComplete="off"
        placeholder={copy.hero.searchPlaceholder}
        className={cn(
          "h-12 w-full rounded-pill pl-11 pr-4 font-ui text-[15px] outline-none transition placeholder:font-normal",
          tone === "dark"
            ? "bg-ink-3 text-white placeholder:text-white/55 focus:bg-ink-2"
            : "border border-line bg-white text-ink placeholder:text-muted",
        )}
      />
    </form>
  );
}
