import Link from "next/link";
import { copy } from "@/lib/copy";
import { siteConfig } from "@/site.config";
import { WhatsAppIcon } from "@/components/ui/Icons";
import { textUrl } from "@/lib/links";

export function Disclaimer({ className }: { className?: string }) {
  return (
    <p className={className} data-testid="disclaimer">
      {copy.disclaimer}
    </p>
  );
}

export function Footer() {
  return (
    <footer className="mt-10 bg-ink px-4 pb-44 pt-12 text-white md:pb-14">
      <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-[1.2fr_1fr_1fr]">
        <div>
          <p className="font-condensed text-4xl leading-none">{siteConfig.storeName}</p>
          <p className="mt-3 max-w-sm text-sm text-white/75">{copy.footer.tagline}</p>
          <p className="mt-2 max-w-sm text-sm text-white/65">{siteConfig.replyTime}</p>
          <a
            href={textUrl(`Hi ${siteConfig.storeName}! `)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex min-h-12 items-center gap-2 rounded-pill bg-[#25d366] px-5 font-ui text-sm font-bold text-ink"
          >
            <WhatsAppIcon /> {copy.floatingWhatsApp}
          </a>
        </div>
        <nav aria-label="Footer">
          <h2 className="font-ui text-xs font-bold uppercase tracking-widest text-white/60">{copy.footer.help}</h2>
          <ul className="mt-3 grid grid-cols-2 gap-x-4 md:grid-cols-1">
            {copy.footer.links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="flex min-h-11 items-center text-[15px] text-white/90 underline-offset-4 hover:underline">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className="font-ui text-xs font-bold uppercase tracking-widest text-white/60">{copy.footer.contact}</h2>
          <p className="mt-3 text-sm text-white/85">
            {copy.pages.about.soldBy}
          </p>
          <p className="mt-1 text-sm text-white/70">{siteConfig.owner.location}</p>
          {siteConfig.owner.instagram ? (
            <a href={siteConfig.owner.instagram} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex min-h-11 items-center text-sm underline underline-offset-4">
              Instagram
            </a>
          ) : null}
          <p className="mt-3 text-xs text-white/60">{copy.footer.photos}</p>
        </div>
      </div>
      <div className="mx-auto mt-10 max-w-7xl border-t border-white/15 pt-6">
        <Disclaimer className="max-w-3xl text-xs leading-relaxed text-white/70" />
        <p className="mt-3 text-xs text-white/50">
          © {new Date().getFullYear()} {siteConfig.storeName}
        </p>
      </div>
    </footer>
  );
}
