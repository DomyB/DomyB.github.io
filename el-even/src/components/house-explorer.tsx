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
   Positions are in the drawing's own units: 360 across, 600 down. The last
   22 of every floor carry the name of the room, under its photograph. */
const W = 360;
const H = 600;
type Box = { x: number; y: number; w: number; h: number };
const FLOORS: Box[] = [
  { x: 28, y: 434, w: 111, h: 120 }, // ground, beside the front door
  { x: 28, y: 297, w: 265, h: 131 }, // first, the piano nobile
  { x: 28, y: 170, w: 265, h: 122 }, // second
  { x: 94, y: 65, w: 172, h: 93 }, // under the roof
];
const HALL: Box = { x: 141, y: 434, w: 56, h: 120 };
const SALON: Box = { x: 199, y: 434, w: 94, h: 120 };
const POOL: Box = { x: 28, y: 568, w: 304, h: 30 };

const place = (b: Box): React.CSSProperties => ({ left: `${(b.x / W) * 100}%`, top: `${(b.y / H) * 100}%`, width: `${(b.w / W) * 100}%`, height: `${(b.h / H) * 100}%` });

/** Rooms that share a floor stand side by side. */
function split(b: Box, i: number, n: number): Box {
  const w = (b.w - 3 * (n - 1)) / n;
  return { ...b, x: b.x + i * (w + 3), w };
}

const Arrow = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.1" className="casa-go" aria-hidden="true">
    <path d="M2 12h20M16 6.5l6 5.500-6 5.500" />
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
  const cell = (stop: TourStop, photo: number, box: Box, order: number, label: string, narrow: boolean, caption?: React.ReactNode) => (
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
        <span className="casa-photo">
          <Image
            src={stop.photos[photo].src}
            alt=""
            fill
            sizes="(min-width: 768px) 24rem, 80vw"
            className="object-cover"
            style={{ objectPosition: stop.photos[photo].focus }}
            data-photo={stop.photos[photo].src}
          />
        </span>
        <span className="casa-label" data-narrow={narrow}>
          {caption}
        </span>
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
              level === 0 || mates.length > 1,
              <>
                <span className="numeral">{r.numeral}</span>
                <span className="display">{r.name}</span>
                <Arrow />
              </>,
            );
          })}
          {shared.photos[0] ? cell(shared, 0, HALL, 0, shared.photos[0].title ?? shared.name, true) : null}
          {shared.photos[1]
            ? cell(
                shared,
                1,
                SALON,
                1,
                shared.photos[1].title ?? shared.name,
                true,
                <span className="display">{shared.photos[1].title}</span>,
              )
            : null}
          <a href="/piscina" className="casa-pool" style={place(POOL)}>
            <span className="display">{t.explorer.pool}</span>
            <Arrow />
          </a>
        </div>
        <p className="mt-7 text-center md:hidden">
          <button type="button" className="btn btn-outline" onClick={() => enter(shared.id, 0)}>
            {t.explorer.start}
          </button>
        </p>
      </div>

      {/* Beside the drawing where there is room for it: the floor being pointed at. On a phone the room itself opens instead. */}
      <div className="hidden md:block" aria-live="polite">
        <div key={room.id} className="rise">
          <p className="kicker">
            {room.numeral}. {room.floor}
          </p>
          <h3 className="display mt-4 text-5xl lg:text-6xl">{room.name}</h3>
          <p className="mt-6 max-w-md text-lg text-muted">{room.summary}</p>
          <p className="mt-6">{[...room.facts, room.rate].filter(Boolean).join("  ·  ")}</p>
          <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4">
            <button type="button" className="btn btn-outline" onClick={() => enter(room.id)}>
              {t.explorer.stepIn}
            </button>
            {room.bookHref ? (
              <Link href={room.bookHref} className="link-draw">
                {t.explorer.reserve}
              </Link>
            ) : null}
          </div>
        </div>
        <p className="mt-14 max-w-md border-t border-stone pt-6">
          <button type="button" className="link-draw" onClick={() => enter(shared.id, 0)}>
            {t.explorer.start}
          </button>
        </p>
      </div>

      <HouseTour stops={stops} start={start} rectOf={rectOf} onStop={(id) => id !== shared.id && setCurrent(id)} onClosed={() => setStart(null)} />
    </div>
  );
}
