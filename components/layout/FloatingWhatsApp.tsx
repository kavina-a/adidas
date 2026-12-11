import { WhatsAppIcon } from "@/components/ui/Icons";
import { copy } from "@/lib/copy";
import { textUrl } from "@/lib/links";
import { siteConfig } from "@/site.config";

/** Desktop only. On phones the bottom dock already owns the thumb zone. */
export function FloatingWhatsApp() {
  return (
    <a
      href={textUrl(`Hi ${siteConfig.storeName}! `)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={copy.floatingWhatsApp}
      className="fixed bottom-6 right-6 z-30 hidden size-14 place-items-center rounded-pill bg-[#25d366] text-ink shadow-float transition hover:scale-105 md:grid"
    >
      <WhatsAppIcon width={28} height={28} />
    </a>
  );
}
