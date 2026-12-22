"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/i18n/client";
import type { DayStep } from "./day-story";

const minutes = (time: string) => {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};
const clock = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

/* The sun's path in a 320 × 86 box: up from the left, over, and down to the right. */
const sunAt = (share: number) => {
  const angle = Math.PI * (1 - (0.06 + share * 0.88));
  return { x: 160 + Math.cos(angle) * 142, y: 80 - Math.sin(angle) * 68 };
};

/** A day in the house on one phone screen. Swiping sideways, or dragging the
    sun along its arc, moves the hours: the clock runs, the light changes and
    the photograph with it. The row underneath is ordinary sideways scrolling. */
export function DaySwipe({ steps }: { steps: DayStep[] }) {
  const { t } = useI18n();
  const row = useRef<HTMLDivElement>(null);
  const photos = useRef<(HTMLDivElement | null)[]>([]);
  const time = useRef<HTMLParagraphElement>(null);
  const sun = useRef<SVGGElement>(null);
  const night = useRef<HTMLDivElement>(null);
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
      const part = p - i;
      // Each photograph fades in over the one before it.
      photos.current.forEach((photo, n) => {
        if (photo) photo.style.opacity = String(n === 0 ? 1 : Math.min(1, Math.max(0, p - n + 1)));
      });
      const now = Math.round((hours[i] + (hours[i + 1] - hours[i]) * part) / 10) * 10;
      if (time.current) time.current.textContent = clock(Math.min(now, 23 * 60 + 50));
      const at = sunAt(p / last);
      sun.current?.setAttribute("transform", `translate(${at.x.toFixed(1)} ${at.y.toFixed(1)})`);
      const dusk = Math.max(0, p - (last - 1));
      sun.current?.style.setProperty("--night", dusk.toFixed(2));
      if (night.current) night.current.style.opacity = String(dusk * 0.62);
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
    if (el) el.scrollLeft = Math.min(1, Math.max(0, ((e.clientX - box.left) / box.width - 0.07) / 0.86)) * last * el.clientWidth;
  };
  const release = () => {
    const el = row.current;
    if (!el || el.dataset.pulled !== "true") return;
    const nearest = Math.round(el.scrollLeft / el.clientWidth);
    go(nearest);
    // Snapping comes back once the row has settled on an hour.
    window.setTimeout(() => el.removeAttribute("data-pulled"), 450);
  };

  return (
    <div className="day on-dark">
      {steps.map((s, i) => (
        <div
          key={s.time}
          ref={(el) => {
            photos.current[i] = el;
          }}
          className="absolute inset-0"
          style={{ opacity: i === 0 ? 1 : 0 }}
          aria-hidden="true"
        >
          <Image src={s.image.src} alt="" fill sizes="100vw" className="object-cover" style={{ objectPosition: s.image.focus }} />
        </div>
      ))}
      <div ref={night} className="absolute inset-0 bg-[#0c1230]" style={{ opacity: 0 }} aria-hidden="true" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/25 to-black/85" aria-hidden="true" />

      <div ref={row} className="day-row" role="group" aria-label={t.day.label} tabIndex={0}>
        {steps.map((s) => (
          <article key={s.time} className="day-hour">
            <h3 className="display text-[2.6rem] leading-none sm:text-6xl">
              <span className="sr-only">{s.time} </span>
              {s.title}
            </h3>
            <p className="mt-4 max-w-md text-white/90">{s.body}</p>
          </article>
        ))}
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-0 px-5 pt-6">
        <svg
          viewBox="0 0 320 92"
          className="day-arc pointer-events-auto mx-auto w-full max-w-md"
          fill="none"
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
          <path d="M18 80 A142 68 0 0 1 302 80" stroke="#fff" strokeOpacity="0.55" strokeWidth="1" strokeDasharray="1 6" strokeLinecap="round" />
          <path d="M4 80 H316" stroke="#fff" strokeOpacity="0.4" strokeWidth="0.8" />
          <g ref={sun} className="day-sun">
            <circle r="17" className="day-halo" />
            <circle r="9" className="day-disc" />
          </g>
        </svg>
        <p ref={time} className="display mt-1 text-center text-6xl tabular-nums" aria-hidden="true">
          {steps[0].time}
        </p>
        <p className="eyebrow mt-2 text-center text-white/75" aria-hidden="true">
          {t.day.hint}
        </p>
      </div>

      <div className="absolute inset-x-0 bottom-0 flex justify-between gap-1 px-3 pb-3">
        {steps.map((s, i) => (
          <button key={s.time} type="button" className="day-tick" aria-current={i === active ? "true" : undefined} onClick={() => go(i)} aria-label={`${s.time}, ${s.title}`}>
            {s.time}
          </button>
        ))}
      </div>
    </div>
  );
}
