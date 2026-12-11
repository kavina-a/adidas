"use client";

import { Maximize2, X } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { Stamp } from "@/components/ui/Badge";
import { cn } from "@/components/ui/cn";
import { copy } from "@/lib/copy";

interface Img {
  src: string;
  alt: string;
  blur?: string;
}

function Lightbox({ images, start, onClose }: { images: Img[]; start: number; onClose: () => void }) {
  const [index, setIndex] = useState(start);
  const [zoomed, setZoomed] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") setIndex((i) => Math.min(i + 1, images.length - 1));
      if (e.key === "ArrowLeft") setIndex((i) => Math.max(i - 1, 0));
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      previous?.focus?.();
    };
  }, [images.length, onClose]);

  const img = images[index];
  return (
    <div role="dialog" aria-modal="true" aria-label="Photo viewer" className="fixed inset-0 z-[80] flex flex-col bg-ink animate-fade-in">
      <div className="flex items-center justify-between px-4 py-3 text-white">
        <p className="font-ui text-sm font-bold" aria-live="polite">
          {copy.product.gallery.photo(index + 1, images.length)}
        </p>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label={copy.product.gallery.close}
          className="grid size-11 place-items-center rounded-pill bg-white/10"
        >
          <X size={22} aria-hidden="true" />
        </button>
      </div>
      <div className={cn("relative min-h-0 flex-1", zoomed ? "overflow-auto" : "overflow-hidden")}>
        <button
          type="button"
          onClick={() => setZoomed((z) => !z)}
          aria-label={zoomed ? "Zoom out" : "Zoom in"}
          className={cn("relative block", zoomed ? "h-[180%] w-[180%] cursor-zoom-out md:h-[200%] md:w-[200%]" : "h-full w-full cursor-zoom-in")}
        >
          <Image src={img.src} alt={img.alt} fill sizes="(min-width: 768px) 100vw, 200vw" quality={85} className="object-contain" priority />
        </button>
      </div>
      {images.length > 1 ? (
        <div className="flex justify-center gap-2 px-4 py-3">
          {images.map((im, i) => (
            <button
              key={im.src}
              type="button"
              onClick={() => {
                setIndex(i);
                setZoomed(false);
              }}
              aria-label={copy.product.gallery.photo(i + 1, images.length)}
              aria-current={i === index}
              className={cn("relative size-14 overflow-hidden rounded-tile ring-2", i === index ? "ring-white" : "opacity-60 ring-transparent")}
            >
              <Image src={im.src} alt="" fill sizes="56px" quality={50} className="object-cover" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function ProductGallery({ images, sold, name }: { images: Img[]; sold: boolean; name: string }) {
  const scroller = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState<number | null>(null);
  const closeZoom = useCallback(() => setZoom(null), []);

  function onScroll() {
    const el = scroller.current;
    if (!el) return;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    if (i !== active) setActive(i);
  }
  function goTo(i: number) {
    const el = scroller.current;
    if (!el) return;
    el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
    setActive(i);
  }

  return (
    <div className="md:sticky md:top-24 md:self-start">
      <div className="relative overflow-hidden rounded-sheet bg-canvas">
        <div
          ref={scroller}
          onScroll={onScroll}
          className="hide-scrollbar flex snap-x snap-mandatory overflow-x-auto"
          role="group"
          aria-roledescription="carousel"
          aria-label={`${name} photos`}
        >
          {images.map((im, i) => (
            <button
              key={im.src}
              type="button"
              onClick={() => setZoom(i)}
              aria-label={`${copy.product.gallery.zoom}: ${im.alt}`}
              className="relative aspect-[4/5] w-full shrink-0 cursor-zoom-in snap-center"
            >
              <Image
                src={im.src}
                alt={im.alt}
                fill
                sizes="(min-width: 1024px) 45vw, (min-width: 768px) 50vw, 100vw"
                quality={70}
                priority={i === 0}
                fetchPriority={i === 0 ? "high" : "auto"}
                placeholder={im.blur ? "blur" : "empty"}
                blurDataURL={im.blur}
                className={cn("object-cover", sold && "opacity-60 grayscale")}
              />
            </button>
          ))}
        </div>
        {sold ? (
          <div className="pointer-events-none absolute inset-0 grid place-items-center bg-ink/15">
            <Stamp>{copy.product.stampSold}</Stamp>
          </div>
        ) : null}
        <span className="pointer-events-none absolute bottom-3 right-3 grid size-10 place-items-center rounded-pill bg-ink/70 text-white">
          <Maximize2 size={16} aria-hidden="true" />
        </span>
        {images.length > 1 ? (
          <p className="pointer-events-none absolute bottom-3 left-3 rounded-pill bg-ink/70 px-3 py-1.5 font-ui text-xs font-bold text-white" aria-hidden="true">
            {active + 1} / {images.length}
          </p>
        ) : null}
      </div>

      {images.length > 1 ? (
        <ul className="mt-3 flex gap-2.5" aria-label="Choose a photo">
          {images.map((im, i) => (
            <li key={im.src}>
              <button
                type="button"
                onClick={() => goTo(i)}
                aria-label={copy.product.gallery.photo(i + 1, images.length)}
                aria-current={i === active}
                className={cn(
                  "relative block size-16 overflow-hidden rounded-tile bg-canvas ring-2 transition md:size-20",
                  i === active ? "ring-ink" : "ring-transparent opacity-70 hover:opacity-100",
                )}
              >
                <Image src={im.src} alt="" fill sizes="80px" quality={50} className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {zoom !== null ? <Lightbox images={images} start={zoom} onClose={closeZoom} /> : null}
    </div>
  );
}
