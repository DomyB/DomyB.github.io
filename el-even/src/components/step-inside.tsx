"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useI18n } from "@/i18n/client";
import { fmt } from "@/i18n/format";

export type StepFrame = { src: string; alt: string; caption: string; focus?: string };

const FRAME_MS = 5600;

/** "Step inside": the door opens, a few steps in, and the sequence settles on the
    room's real view or defining feature. Stills get a slow push-in and a
    crossfade; real footage plays first when a unit has it. Nothing here is
    required to see the room or to book: it opens only on request, closes with
    Escape, can be stepped through by keyboard, and becomes a plain manual
    gallery for reduced motion or data-saving connections. Media loads on open. */
export function StepInside({
  unitName,
  frames,
  video,
  bookHref,
  endsOn,
}: {
  unitName: string;
  frames: StepFrame[];
  video?: { src: string; poster: string };
  bookHref: string;
  endsOn: "view" | "feature";
}) {
  const { t } = useI18n();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [manual, setManual] = useState(false); // reduced motion or save-data: no autoplay
  const [videoDone, setVideoDone] = useState(!video);
  const last = frames.length - 1;
  const atEnd = index === last;

  const start = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    const light = Boolean(connection?.saveData) || /2g/.test(connection?.effectiveType ?? "");
    setManual(reduce || light);
    setPlaying(!(reduce || light));
    setVideoDone(!video || reduce || light);
    setIndex(0);
    setOpen(true);
    dialog.current?.showModal();
    document.documentElement.style.overflow = "hidden";
  };

  const onClose = useCallback(() => {
    setOpen(false);
    document.documentElement.style.overflow = "";
  }, []);

  useEffect(() => () => void (document.documentElement.style.overflow = ""), []);

  // Walk forward one frame at a time, then stop and let the last image settle.
  useEffect(() => {
    if (!open || !playing || !videoDone || atEnd) return;
    const t = window.setTimeout(() => setIndex((i) => Math.min(i + 1, last)), FRAME_MS);
    return () => window.clearTimeout(t);
  }, [open, playing, videoDone, atEnd, index, last]);

  const go = (next: number) => {
    setVideoDone(true);
    setIndex(Math.max(0, Math.min(last, next)));
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") go(index + 1);
    else if (e.key === "ArrowLeft") go(index - 1);
    else if (e.key === "End") go(last);
    else if (e.key === "Home") go(0);
    else if (e.key === " " && (e.target as HTMLElement).tagName !== "BUTTON" && (e.target as HTMLElement).tagName !== "A") {
      e.preventDefault();
      setPlaying((p) => !p);
    }
  };

  const frame = frames[index];
  return (
    <>
      <button type="button" className="btn btn-outline" onClick={start} aria-haspopup="dialog">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M5 21V4.5L14 3v18M14 5h5v16M3 21h18" />
          <circle cx="10.5" cy="12.5" r=".9" fill="currentColor" />
        </svg>
        {t.stepInside.open}
      </button>

      <dialog ref={dialog} className="sheet on-dark" aria-label={fmt(t.stepInside.dialog, { room: unitName })} onClose={onClose} onKeyDown={onKeyDown}>
        {open ? (
          <div className="relative h-full w-full overflow-hidden">
            {frames.map((f, i) => (
              <div key={f.src} className="frame" data-active={i === index && videoDone} data-final={i === last} data-paused={!playing && !manual} aria-hidden={i !== index}>
                {/* Only the current and the next frame are fetched eagerly. */}
                <Image
                  src={f.src}
                  alt={i === index ? f.alt : ""}
                  fill
                  sizes="100vw"
                  loading={i <= index + 1 ? "eager" : "lazy"}
                  unoptimized={f.src.endsWith(".svg")}
                  className="frame-media object-cover"
                  style={f.focus ? { objectPosition: f.focus } : undefined}
                />
              </div>
            ))}

            {video && !videoDone ? (
              <video
                className="absolute inset-0 h-full w-full object-cover"
                src={video.src}
                poster={video.poster}
                autoPlay
                muted
                playsInline
                onEnded={() => go(last)}
                onError={() => setVideoDone(true)}
              />
            ) : null}

            {/* Top controls */}
            <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-3 bg-gradient-to-b from-black/55 to-transparent px-4 pb-10 pt-4 sm:px-8 sm:pt-6">
              <p className="eyebrow text-white/85">{unitName}</p>
              <div className="flex items-center gap-2">
                {!atEnd ? (
                  <button type="button" className="btn btn-light btn-sm" onClick={() => go(last)}>
                    {endsOn === "view" ? t.stepInside.skipToView : t.stepInside.skipToEnd}
                  </button>
                ) : null}
                <form method="dialog">
                  <button className="grid size-11 place-items-center border border-white/70 hover:bg-white hover:text-ink" aria-label={t.stepInside.close} autoFocus>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                      <path d="M5 5l14 14M19 5L5 19" />
                    </svg>
                  </button>
                </form>
              </div>
            </div>

            {/* Bottom bar: kept low and narrow so the final image stays clear. */}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/35 to-transparent px-4 pb-5 pt-16 sm:px-8 sm:pb-7">
              <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
                <div className="min-w-0">
                  <p className="display text-3xl sm:text-4xl">{unitName}</p>
                  <p key={index} className="rise mt-1 text-white/85" aria-live="polite">
                    {fmt(t.stepInside.progress, { n: index + 1, total: frames.length })} · {frame.caption}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" className="grid size-11 place-items-center border border-white/50 hover:bg-white hover:text-ink disabled:opacity-40" onClick={() => go(index - 1)} disabled={index === 0} aria-label={t.stepInside.previous}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
                  </button>
                  {!manual && !atEnd ? (
                    <button type="button" className="grid size-11 place-items-center border border-white/50 hover:bg-white hover:text-ink" onClick={() => setPlaying((p) => !p)} aria-label={playing ? t.stepInside.pause : t.stepInside.play}>
                      {playing ? (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5h3v14H7zM14 5h3v14h-3z" /></svg>
                      ) : (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5l11 7-11 7z" /></svg>
                      )}
                    </button>
                  ) : null}
                  <button type="button" className="grid size-11 place-items-center border border-white/50 hover:bg-white hover:text-ink disabled:opacity-40" onClick={() => go(index + 1)} disabled={atEnd} aria-label={t.stepInside.next}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
                  </button>
                  <Link href={bookHref} className="btn btn-primary ml-2">
                    {t.stepInside.book}
                  </Link>
                </div>
              </div>
              <div className="mt-4 flex gap-1.5" aria-hidden="true">
                {frames.map((f, i) => (
                  <span key={f.src} className={`h-0.5 flex-1 ${i <= index ? "bg-white" : "bg-white/30"}`} />
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </dialog>
    </>
  );
}
