"use client";

import Image, { getImageProps } from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useI18n } from "@/i18n/client";

export type TourPhoto = { src: string; alt: string; width: number; height: number; focus?: string; title?: string; line: string };
export type TourStop = {
  id: string;
  name: string;
  /** Empty for the rooms everyone shares. */
  numeral: string;
  /** Storey, counted from the ground (0). */
  level: number;
  mood: string;
  summary: string;
  floor: string | null;
  facts: string[];
  /** "160 € per night", when the room can be booked. */
  rate: string | null;
  href: string;
  hrefLabel: string;
  bookHref: string | null;
  photos: TourPhoto[];
};
export type TourStart = { stop: number; photo: number; rect: DOMRect | null };

const EASE = "cubic-bezier(0.22, 0.61, 0.36, 1)";
const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const clipTo = (r: DOMRect | null) => {
  if (!r || r.bottom < 0 || r.top > window.innerHeight) return "inset(48% 48% 48% 48%)";
  return `inset(${Math.max(0, r.top)}px ${Math.max(0, window.innerWidth - r.right)}px ${Math.max(0, window.innerHeight - r.bottom)}px ${Math.max(0, r.left)}px)`;
};
/** The photograph a few pixels wide: there at once, blurred by its size, until the real one arrives. */
const tiny = (p: TourPhoto) => getImageProps({ src: p.src, alt: "", width: 32, height: Math.round((32 * p.height) / p.width) }).props.src;
/** Horizontal part of an object-position, from 0 to 1. */
const focusX = (p: TourPhoto) => (p.focus ? parseFloat(p.focus) / 100 : 0.5);

/** The visit. Floors are stacked as they are in the house, roof at the top, so
    scrolling up and down is taking the stairs; each floor is a strip of whole
    photographs, so dragging sideways is looking around the room. Both are the
    browser's own scrolling. It opens on request, closes with Escape or the
    phone's back button, and every step can also be taken from the keyboard. */
export function HouseTour({
  stops,
  start,
  rectOf,
  onStop,
  onClosed,
}: {
  stops: TourStop[];
  start: TourStart | null;
  rectOf: (id: string) => DOMRect | null;
  onStop: (id: string) => void;
  onClosed: () => void;
}) {
  const { t } = useI18n();
  const dialog = useRef<HTMLDialogElement>(null);
  const pushed = useRef(false);
  const at = useRef(0);

  const finish = useCallback(() => {
    const el = dialog.current;
    pushed.current = false;
    if (!el?.open) return;
    const done = () => {
      el.close();
      document.documentElement.style.overflow = "";
      onClosed();
    };
    if (calm()) return done();
    const fold = el.animate([{ clipPath: "inset(0)" }, { clipPath: clipTo(rectOf(stops[at.current]?.id ?? "")) }], { duration: 420, easing: EASE, fill: "forwards" });
    fold.onfinish = () => {
      done();
      fold.cancel();
    };
  }, [onClosed, rectOf, stops]);

  /** Closing goes through the history entry made on opening, so the back button and the close button do the same thing. */
  const close = useCallback(() => (pushed.current ? window.history.back() : finish()), [finish]);

  const show = useCallback((from: TourStart) => {
    const el = dialog.current;
    if (!el || el.open) return;
    at.current = from.stop;
    el.showModal();
    document.documentElement.style.overflow = "hidden";
    if (!calm()) el.animate([{ clipPath: clipTo(from.rect) }, { clipPath: "inset(0)" }], { duration: 620, easing: EASE });
    if (!pushed.current) {
      window.history.pushState(null, "");
      pushed.current = true;
    }
  }, []);

  useEffect(() => {
    if (!start) return;
    window.addEventListener("popstate", finish);
    return () => window.removeEventListener("popstate", finish);
  }, [start, finish]);

  useEffect(() => () => void (document.documentElement.style.overflow = ""), []);

  return (
    <dialog
      ref={dialog}
      className="sheet tour on-dark"
      aria-label={t.explorer.tour}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      {start ? (
        <>
          {/* First, so that the dialog has its size when the floors below take their places. */}
          <Opening start={start} show={show} />
          <Stairs
            stops={stops}
            start={start}
            onClose={close}
            onStop={(i) => {
              at.current = i;
              onStop(stops[i].id);
            }}
          />
        </>
      ) : null}
    </dialog>
  );
}

function Opening({ start, show }: { start: TourStart; show: (start: TourStart) => void }) {
  useLayoutEffect(() => show(start), [start, show]);
  return null;
}

function Stairs({ stops, start, onClose, onStop }: { stops: TourStop[]; start: TourStart; onClose: () => void; onStop: (index: number) => void }) {
  const { t } = useI18n();
  const scroller = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const [current, setCurrent] = useState(start.stop);
  const [hint, setHint] = useState(true);
  const seen = useRef(start.stop);

  const floors = () => Array.from(scroller.current?.querySelectorAll<HTMLElement>(":scope > section") ?? []);
  const go = (i: number) => {
    const el = floors()[i];
    if (el) scroller.current?.scrollTo({ top: el.offsetTop, behavior: calm() ? "auto" : "smooth" });
  };

  // Stand on the chosen floor before anything is painted.
  useLayoutEffect(() => {
    const el = scroller.current;
    const floor = floors()[start.stop];
    if (el && floor) el.scrollTop = floor.offsetTop;
    back.current?.focus({ preventScroll: true });
  }, [start]);

  useEffect(() => {
    const timer = window.setTimeout(() => setHint(false), 5200);
    return () => window.clearTimeout(timer);
  }, []);

  const onScroll = () => {
    const el = scroller.current;
    if (!el) return;
    const i = Math.max(0, Math.min(stops.length - 1, Math.round(el.scrollTop / (el.scrollHeight / stops.length))));
    if (i === seen.current) return;
    seen.current = i;
    setCurrent(i);
    setHint(false);
    onStop(i);
  };

  return (
    <div
      className="relative h-full w-full overflow-hidden"
      onKeyDown={(e) => {
        const dir = e.key === "ArrowUp" || e.key === "PageUp" ? -1 : e.key === "ArrowDown" || e.key === "PageDown" ? 1 : 0;
        if (!dir) return;
        e.preventDefault();
        go(Math.max(0, Math.min(stops.length - 1, current + dir)));
      }}
    >
      <div ref={scroller} className="tour-floors" onScroll={onScroll}>
        {stops.map((stop, i) => (
          <RoomFloor
            key={stop.id}
            stop={stop}
            active={i === current}
            near={Math.abs(i - current) <= 1}
            firstPhoto={i === start.stop ? start.photo : 0}
            onLook={() => setHint(false)}
            onClimb={!stop.numeral && i > 0 ? () => go(i - 1) : null}
          />
        ))}
      </div>

      <button ref={back} type="button" className="tour-back" onClick={onClose}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.1" aria-hidden="true">
          <path d="M22 12H2M8 6.5L2 12l6 5.5" />
        </svg>
        {t.explorer.close}
      </button>

      {/* The floors, in the order they stand in the house. */}
      <nav className="tour-nav" aria-label={t.explorer.floors}>
        {stops.map((s, i) => (
          <button key={s.id} type="button" className="tour-floor" aria-current={i === current ? "true" : undefined} aria-label={s.name} onClick={() => go(i)}>
            {s.numeral ? (
              <span className="numeral">{s.numeral}</span>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.1" aria-hidden="true"><path d="M6 20V9.5a6 6 0 0 1 12 0V20M3.5 20h17M12 3.5v16.5" /></svg>
            )}
          </button>
        ))}
      </nav>

      <p className="tour-hint" data-shown={hint} aria-hidden={!hint}>
        <svg width="40" height="40" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
          <path d="M24 5v38M5 24h38M19 10l5-5 5 5M19 38l5 5 5-5M10 19l-5 5 5 5M38 19l5 5-5 5" />
        </svg>
        {t.explorer.hint}
      </p>
    </div>
  );
}

/** One floor: whole photographs side by side, and the line of the story that goes with the one being looked at. */
function RoomFloor({
  stop,
  active,
  near,
  firstPhoto,
  onLook,
  onClimb,
}: {
  stop: TourStop;
  active: boolean;
  near: boolean;
  firstPhoto: number;
  onLook: () => void;
  onClimb: (() => void) | null;
}) {
  const { t } = useI18n();
  const strip = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; left: number } | null>(null);
  const [index, setIndex] = useState(firstPhoto);
  const photo = stop.photos[index] ?? stop.photos[0];

  const leftOf = (i: number) => {
    const el = strip.current;
    const frame = el?.children[i] as HTMLElement | undefined;
    if (!el || !frame) return 0;
    const x = frame.offsetLeft + frame.offsetWidth * focusX(stop.photos[i]) - el.clientWidth / 2;
    // Stay inside the photograph when it is wider than the screen.
    return frame.offsetWidth > el.clientWidth ? Math.max(frame.offsetLeft, Math.min(x, frame.offsetLeft + frame.offsetWidth - el.clientWidth)) : x;
  };
  const look = (i: number) => strip.current?.scrollTo({ left: leftOf(i), behavior: calm() ? "auto" : "smooth" });

  // Face the subject of the first photograph, and do so again when the screen is turned.
  const facing = useRef(firstPhoto);
  useLayoutEffect(() => {
    const el = strip.current;
    if (!el) return;
    const face = () => {
      el.scrollLeft = leftOf(facing.current);
    };
    face();
    let width = el.clientWidth;
    const turned = new ResizeObserver(() => {
      if (el.clientWidth === width) return;
      width = el.clientWidth;
      face();
    });
    turned.observe(el);
    return () => turned.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only the element's size matters here
  }, []);

  const onScroll = () => {
    const el = strip.current;
    if (!el) return;
    // The reading point moves from the left edge to the right one, so the first and last photographs are always reached.
    const max = el.scrollWidth - el.clientWidth;
    const point = el.scrollLeft + el.clientWidth * (max > 0 ? el.scrollLeft / max : 0);
    let i = 0;
    for (let n = 0; n < stop.photos.length; n++) if ((el.children[n] as HTMLElement).offsetLeft <= point) i = n;
    if (i === facing.current) return;
    facing.current = i;
    setIndex(i);
    if (active) onLook();
  };

  return (
    <section className="tour-room" aria-label={stop.name}>
      <div
        ref={strip}
        className="tour-strip"
        data-active={active}
        role="group"
        aria-label={stop.name}
        tabIndex={active ? 0 : -1}
        onScroll={onScroll}
        onKeyDown={(e) => {
          const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
          if (!dir) return;
          e.preventDefault();
          look(Math.max(0, Math.min(stop.photos.length - 1, index + dir)));
        }}
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse" || e.button !== 0) return;
          drag.current = { x: e.clientX, left: e.currentTarget.scrollLeft };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (drag.current) e.currentTarget.scrollLeft = drag.current.left - (e.clientX - drag.current.x);
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
        onDragStart={(e) => e.preventDefault()}
      >
        {stop.photos.map((p, i) => {
          const ratio = (p.width / p.height).toFixed(4);
          return (
            <div
              key={p.src}
              className="tour-photo"
              style={{ aspectRatio: ratio, backgroundImage: near ? `url("${tiny(p)}")` : undefined }}
            >
              <Image
                src={p.src}
                alt={p.alt}
                fill
                // Phones have dense screens: about half the width in CSS pixels is already sharp.
                sizes={`(min-width: 1024px) calc(84vh * ${ratio}), calc(38vh * ${ratio})`}
                loading={(active && i <= index + 1) || (near && i === 0) ? "eager" : "lazy"}
              />
            </div>
          );
        })}
      </div>

      {/* The words stand on paper under the photograph, never on it. */}
      <div className="tour-words">
        <span className="tour-progress" style={{ width: `${100 / stop.photos.length}%`, transform: `translateX(${index * 100}%)` }} aria-hidden="true" />
        <div className="tour-name">
          <p className="text-sm text-muted">{[stop.floor, ...stop.facts].filter(Boolean).join(" · ")}</p>
          <div className="mt-1.5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 md:justify-start">
            <h3 className="display text-[2.35rem] leading-none sm:text-5xl">{photo?.title ?? stop.name}</h3>
            {stop.rate ? <span className="whitespace-nowrap">{stop.rate}</span> : null}
          </div>
        </div>
        {/* Every line keeps its place, so the photographs never change size. */}
        <div className="tour-line" aria-live={active ? "polite" : "off"}>
          {stop.photos.map((p, i) => (
            <p key={p.src} data-shown={i === index} aria-hidden={i !== index}>
              {p.line}
            </p>
          ))}
        </div>
        <div className="tour-actions">
          {onClimb ? (
            <button type="button" className="btn btn-outline" onClick={onClimb}>
              {t.explorer.climb}
            </button>
          ) : null}
          {stop.bookHref ? (
            <Link href={stop.bookHref} replace className="btn btn-primary">
              {t.explorer.reserve}
            </Link>
          ) : null}
          <Link href={stop.href} replace className="link-draw">
            {stop.hrefLabel}
          </Link>
        </div>
      </div>

      <div className="tour-look">
        <button type="button" onClick={() => look(Math.max(0, index - 1))} disabled={index === 0} aria-label={t.explorer.prev}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.1" aria-hidden="true"><path d="M22 12H2M8 6.5L2 12l6 5.5" /></svg>
        </button>
        <button type="button" onClick={() => look(Math.min(stop.photos.length - 1, index + 1))} disabled={index === stop.photos.length - 1} aria-label={t.explorer.next}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.1" aria-hidden="true"><path d="M2 12h20M16 6.5l6 5.5-6 5.5" /></svg>
        </button>
      </div>
    </section>
  );
}
