"use client";

import { useRef, useState } from "react";
import type { UnitImage } from "@/content/units";
import { Photo } from "./photo";
import { useI18n } from "@/i18n/client";
import { fmt } from "@/i18n/format";

/** Touch: swipe the row. Keyboard: Tab to a photo, Enter to enlarge, arrows to move. */
export function Gallery({ images, unitName }: { images: UnitImage[]; unitName: string }) {
  const { t, f } = useI18n();
  const row = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [current, setCurrent] = useState<number | null>(null);

  const scroll = (dir: 1 | -1) => row.current?.scrollBy({ left: dir * row.current.clientWidth * 0.8, behavior: "smooth" });
  const show = (i: number) => {
    setCurrent(i);
    dialog.current?.showModal();
  };
  const step = (dir: 1 | -1) => setCurrent((c) => (c === null ? c : (c + dir + images.length) % images.length));

  return (
    <section aria-label={fmt(t.gallery.section, { room: unitName })}>
      <div ref={row} className="snap-row gap-3 px-[clamp(1.25rem,4vw,3.5rem)]" tabIndex={0} role="group" aria-label={t.gallery.row}>
        {images.map((image, i) => (
          <button key={image.src} type="button" onClick={() => show(i)} className="group relative w-[86vw] max-w-[62rem] sm:w-[70vw]" aria-label={fmt(t.gallery.enlarge, { n: i + 1, total: images.length })}>
            <Photo image={image} sizes="(min-width: 640px) 70vw, 86vw" preload={i === 0} className="aspect-[16/10] h-auto w-full object-cover" />
          </button>
        ))}
      </div>
      <div className="shell mt-4 flex items-center justify-between">
        <p className="text-sm text-muted">
          {f.plural(images.length, t.gallery.count)} · {t.gallery.hint}
        </p>
        <div className="flex gap-2">
          <button type="button" className="grid size-11 place-items-center border border-stone hover:border-ink" onClick={() => scroll(-1)} aria-label={t.gallery.back}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
          </button>
          <button type="button" className="grid size-11 place-items-center border border-stone hover:border-ink" onClick={() => scroll(1)} aria-label={t.gallery.forward}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
          </button>
        </div>
      </div>

      <dialog
        ref={dialog}
        className="sheet on-dark"
        aria-label={fmt(t.gallery.enlarged, { room: unitName })}
        onClose={() => setCurrent(null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
      >
        {current !== null ? (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between px-4 py-3 sm:px-8">
              <p className="text-sm text-white/80" aria-live="polite">
                {current + 1} / {images.length}
              </p>
              <form method="dialog">
                <button className="grid size-11 place-items-center border border-white/60 hover:bg-white hover:text-ink" aria-label={t.gallery.close} autoFocus>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg>
                </button>
              </form>
            </div>
            <div className="relative min-h-0 flex-1 px-2 sm:px-16">
              <Photo image={images[current]} sizes="100vw" className="mx-auto h-full w-full object-contain" />
              {images.length > 1 ? (
                <>
                  <button type="button" className="absolute left-2 top-1/2 grid size-11 -translate-y-1/2 place-items-center bg-black/50 hover:bg-white hover:text-ink" onClick={() => step(-1)} aria-label={t.gallery.previous}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
                  </button>
                  <button type="button" className="absolute right-2 top-1/2 grid size-11 -translate-y-1/2 place-items-center bg-black/50 hover:bg-white hover:text-ink" onClick={() => step(1)} aria-label={t.gallery.next}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
                  </button>
                </>
              ) : null}
            </div>
            <p className="px-4 py-4 text-center text-sm text-white/75 sm:px-8">{images[current].alt}</p>
          </div>
        ) : null}
      </dialog>
    </section>
  );
}
