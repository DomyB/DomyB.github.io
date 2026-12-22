"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { HouseImage } from "@/content/house";
import { useI18n } from "@/i18n/client";

export type DayStep = { time: string; title: string; body: string; image: HouseImage };

const minutes = (time: string) => {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};
const clock = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

/* The sun's path in a 320 × 88 box: up from the left, over, and down to the right. */
const sunAt = (share: number) => {
  const angle = Math.PI * (1 - (0.125 + share * 0.75));
  return { x: 160 + Math.cos(angle) * 158, y: 87 - Math.sin(angle) * 76 };
};

/** A day in the house on one screen: the photograph, and beside or under it a
    sheet of paper with the hour. Swiping sideways, or drawing the sun along its
    arc, moves the hours: the clock runs, the photograph changes, and at night
    the paper goes dark. What is swiped is an ordinary sideways-scrolling row
    laid over both; the page itself scrolls normally throughout. */
export function DayStory({ steps }: { steps: DayStep[] }) {
  const { t } = useI18n();
  const row = useRef<HTMLDivElement>(null);
  const photos = useRef<(HTMLDivElement | null)[]>([]);
  const words = useRef<(HTMLLIElement | null)[]>([]);
  const time = useRef<HTMLParagraphElement>(null);
  const sun = useRef<SVGGElement>(null);
  const dusk = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const last = steps.length - 1;

  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const hours = steps.map((s) => minutes(s.time));
    let frame = 0;
    const paint = () => {
      frame = 0;
      const p = Math.min(last, Math.max(0, el.scrollLeft / (el.clientWidth || 1)));
      const i = Math.min(last - 1, Math.floor(p));
      // Each photograph fades in over the one before it; the words cross at the half-way point.
      photos.current.forEach((photo, n) => {
        if (photo) photo.style.opacity = String(n === 0 ? 1 : Math.min(1, Math.max(0, p - n + 1)));
      });
      words.current.forEach((word, n) => {
        if (!word) return;
        word.style.opacity = String(Math.max(0, 1 - Math.abs(p - n) * 2.2));
        word.style.transform = `translateX(${((n - p) * 2.5).toFixed(2)}rem)`;
      });
      const now = Math.round((hours[i] + (hours[i + 1] - hours[i]) * (p - i)) / 10) * 10;
      if (time.current) time.current.textContent = clock(Math.min(now, 23 * 60 + 50));
      const at = sunAt(p / last);
      sun.current?.setAttribute("transform", `translate(${at.x.toFixed(1)} ${at.y.toFixed(1)})`);
      if (dusk.current) dusk.current.style.opacity = String(Math.max(0, p - (last - 1)) * 0.5);
      setActive(Math.round(p));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };
    paint();
    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      el.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [steps, last]);

  const go = (i: number) => row.current?.scrollTo({ left: i * row.current.clientWidth, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  const pull = (e: React.PointerEvent<SVGSVGElement>) => {
    const el = row.current;
    const box = e.currentTarget.getBoundingClientRect();
    if (el) el.scrollLeft = Math.min(1, Math.max(0, ((e.clientX - box.left) / box.width - 0.045) / 0.91)) * last * el.clientWidth;
  };
  const release = () => {
    const el = row.current;
    if (!el || el.dataset.pulled !== "true") return;
    go(Math.round(el.scrollLeft / el.clientWidth));
    // Snapping comes back once the row has settled on an hour.
    window.setTimeout(() => el.removeAttribute("data-pulled"), 450);
  };

  return (
    <div className="day" data-night={active === last}>
      <div className="day-photos" aria-hidden="true">
        {steps.map((s, i) => (
          <div
            key={s.time}
            ref={(el) => {
              photos.current[i] = el;
            }}
            className="absolute inset-0"
            style={{ opacity: i === 0 ? 1 : 0 }}
          >
            <Image src={s.image.src} alt="" fill sizes="(min-width: 900px) 58vw, 100vw" className="object-cover" style={{ objectPosition: s.image.focus }} />
          </div>
        ))}
        <div ref={dusk} className="absolute inset-0 bg-[#141a30]" style={{ opacity: 0 }} />
      </div>

      <div ref={row} className="day-row" role="group" aria-label={t.day.label} tabIndex={0}>
        {steps.map((s) => (
          <div key={s.time} />
        ))}
      </div>

      <div className="day-sheet">
        <div className="day-dial">
          <svg
            viewBox="0 0 320 88"
            className="day-arc"
            fill="none"
            stroke="currentColor"
            aria-hidden="true"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              if (row.current) row.current.dataset.pulled = "true";
              pull(e);
            }}
            onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && pull(e)}
            onPointerUp={release}
            onPointerCancel={release}
          >
            <path d="M2 87A158 76 0 0 1 318 87" strokeWidth="0.7" strokeOpacity="0.55" />
            <path d="M0 87.5H320" strokeWidth="0.7" strokeOpacity="0.55" />
            <g ref={sun} stroke="none">
              <circle r="15" className="day-halo" />
              <circle r="6.5" className="day-disc" />
            </g>
          </svg>
          <p ref={time} className="day-clock display" aria-hidden="true">
            {steps[0].time}
          </p>
          <div className="day-hours">
            {steps.map((s, i) => (
              <button key={s.time} type="button" aria-current={i === active ? "true" : undefined} onClick={() => go(i)} aria-label={`${s.time}, ${s.title}`}>
                {s.time}
              </button>
            ))}
          </div>
        </div>
        <ol className="day-words">
          {steps.map((s, i) => (
            <li
              key={s.time}
              ref={(el) => {
                words.current[i] = el;
              }}
              style={{ opacity: i === 0 ? 1 : 0 }}
            >
              <h3 className="display text-[2.1rem] leading-tight sm:text-5xl">
                <span className="sr-only">{s.time} </span>
                {s.title}
              </h3>
              <p className="mt-2.5 max-w-md sm:mt-5 sm:text-lg">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
