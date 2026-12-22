"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useI18n } from "@/i18n/client";
import { fmt } from "@/i18n/format";
import { HouseFacade, HouseStairs } from "./house-drawing";
import { HouseTour, type TourStart, type TourStop } from "./house-tour";

/* The house on the home page. It is drawn shut; when it comes into view the
   floors open one after the other and every room is there, in its place, with
   its own photograph. Pressing a floor walks into that room; underneath it is
   an ordinary link to the room's page, so a press made before the page's code
   has arrived, or without it, still leads to the room.
   Positions are in the drawing's own units: 360 across, 536 down. */
const W = 360;
const H = 536;
type Box = { x: number; y: number; w: number; h: number };
const FLOORS: Box[] = [
  { x: 26, y: 372, w: 124, h: 112 }, // ground, beside the front door
  { x: 26, y: 256, w: 268, h: 112 }, // first, the piano nobile
  { x: 26, y: 150, w: 268, h: 102 }, // second
  { x: 84, y: 66, w: 192, h: 78 }, // under the roof
];
const HALL: Box = { x: 153, y: 372, w: 54, h: 112 };
const SALON: Box = { x: 210, y: 372, w: 84, h: 112 };
const POOL: Box = { x: 26, y: 495, w: 308, h: 37 };

const place = (b: Box): React.CSSProperties => ({ left: `${(b.x / W) * 100}%`, top: `${(b.y / H) * 100}%`, width: `${(b.w / W) * 100}%`, height: `${(b.h / H) * 100}%` });

/** Rooms that share a floor stand side by side. */
function split(b: Box, i: number, n: number): Box {
  const w = (b.w - 3 * (n - 1)) / n;
  return { ...b, x: b.x + i * (w + 3), w };
}

const Arrow = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

export function HouseExplorer({ rooms, shared }: { rooms: TourStop[]; shared: TourStop }) {
  const { t } = useI18n();
  const drawing = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState(rooms[0]?.id ?? "");
  const [start, setStart] = useState<TourStart | null>(null);

  // From the roof down to the front door, the way the visit is laid out.
  const stops = [...[...rooms].sort((a, b) => b.level - a.level), shared];
  const room = rooms.find((r) => r.id === current) ?? rooms[0];

  useEffect(() => {
    const el = drawing.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setOpen(true);
        io.disconnect();
      },
      { threshold: 0.45 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /** Where a stop is on the screen, so the visit opens from it and closes back into it. */
  const rectOf = useCallback((id: string) => drawing.current?.querySelector(`[data-stop="${id}"]`)?.getBoundingClientRect() ?? null, []);

  const enter = (id: string, photo = 0, from?: Element | null) => {
    const thumbs: Record<string, string> = {};
    drawing.current?.querySelectorAll<HTMLImageElement>("img[data-photo]").forEach((img) => {
      if (img.complete && img.currentSrc) thumbs[img.dataset.photo!] = img.currentSrc;
    });
    setOpen(true);
    setStart({ stop: Math.max(0, stops.findIndex((s) => s.id === id)), photo, rect: from?.getBoundingClientRect() ?? rectOf(id), thumbs });
  };

  if (!room) return null;
  const cell = (stop: TourStop, photo: number, box: Box, order: number, label: string, caption?: React.ReactNode) => (
    <a
      key={`${stop.id}-${photo}`}
      href={stop.href}
      className="casa-room"
      data-stop={photo === 0 ? stop.id : undefined}
      data-current={stop.id === current}
      style={{ ...place(box), "--d": `${order * 170}ms` } as React.CSSProperties}
      aria-label={fmt(t.explorer.enter, { room: label })}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return; // a new tab was asked for
        e.preventDefault();
        enter(stop.id, photo, e.currentTarget);
      }}
      onPointerEnter={(e) => e.pointerType === "mouse" && stop !== shared && setCurrent(stop.id)}
      onFocus={() => stop !== shared && setCurrent(stop.id)}
    >
      <span className="casa-room-in">
        <Image
          src={stop.photos[photo].src}
          alt=""
          fill
          sizes="(min-width: 768px) 24rem, 80vw"
          className="object-cover"
          style={{ objectPosition: stop.photos[photo].focus }}
          data-photo={stop.photos[photo].src}
        />
        {caption}
      </span>
    </a>
  );

  return (
    <div className="grid items-center gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-20">
      <div className="mx-auto w-full max-w-[25rem] lg:max-w-[29rem]">
        <div ref={drawing} className="casa" data-open={open}>
          <HouseFacade />
          <HouseStairs level={room.level} />
          {rooms.map((r) => {
            const level = FLOORS[r.level] ? r.level : null;
            if (level === null || !r.photos.length) return null;
            const mates = rooms.filter((x) => x.level === level);
            return cell(
              r,
              0,
              split(FLOORS[level], mates.indexOf(r), mates.length),
              level + 1,
              r.name,
              <span className="casa-label" data-narrow={level === 0 || mates.length > 1}>
                <span className="numeral">{r.numeral}</span>
                <span className="display">{r.name}</span>
                <span className="casa-go">
                  <Arrow />
                </span>
              </span>,
            );
          })}
          {shared.photos[0] ? cell(shared, 0, HALL, 0, shared.photos[0].title ?? shared.name) : null}
          {shared.photos[1]
            ? cell(
                shared,
                1,
                SALON,
                1,
                shared.photos[1].title ?? shared.name,
                <span className="casa-label" data-narrow="true">
                  <span className="display">{shared.photos[1].title}</span>
                </span>,
              )
            : null}
          <a href="/piscina" className="casa-pool" style={place(POOL)}>
            <span className="display">{t.explorer.pool}</span>
            <span className="casa-go">
              <Arrow />
            </span>
          </a>
        </div>
        <p className="mt-6 text-center md:hidden">
          <button type="button" className="btn btn-ink w-full" onClick={() => enter(shared.id, 0)}>
            {t.explorer.start}
          </button>
        </p>
      </div>

      {/* Beside the drawing where there is room for it: the floor being pointed at. On a phone the room itself opens instead. */}
      <div className="hidden md:block" aria-live="polite">
        <div key={room.id} className="rise">
          <p className="eyebrow flex items-center gap-4 text-brass">
            <span className="numeral normal-case">{room.numeral}</span>
            <span className="h-px w-10 bg-brass" aria-hidden="true" />
            {room.floor}
          </p>
          <h3 className="display mt-6 text-5xl lg:text-7xl">{room.name}</h3>
          <p className="accent mt-3 text-2xl text-muted">{room.mood}</p>
          <p className="mt-6 max-w-lg text-lg text-muted">{room.summary}</p>
          <p className="mt-6">{[...room.facts, room.rate].filter(Boolean).join("  ·  ")}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button type="button" className="btn btn-ink" onClick={() => enter(room.id)}>
              {t.explorer.stepIn}
            </button>
            {room.bookHref ? (
              <Link href={room.bookHref} className="btn btn-outline">
                {t.explorer.reserve}
              </Link>
            ) : null}
          </div>
        </div>
        <p className="mt-12 border-t border-stone pt-6">
          <button type="button" className="link-draw eyebrow" onClick={() => enter(shared.id, 0)}>
            {t.explorer.start}
          </button>
        </p>
      </div>

      <HouseTour stops={stops} start={start} rectOf={rectOf} onStop={(id) => id !== shared.id && setCurrent(id)} onClosed={() => setStart(null)} />
    </div>
  );
}
