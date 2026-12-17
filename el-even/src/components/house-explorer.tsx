"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useI18n } from "@/i18n/client";
import { fmt } from "@/i18n/format";

export type ExplorerRoom = {
  slug: string;
  name: string;
  numeral: string;
  level: number;
  mood: string;
  summary: string;
  floor: string | null;
  facts: string[];
  rate: string | null;
  canBook: boolean;
  image: { src: string; alt: string; focus?: string };
};

/* The drawing: a plain elevation of a four-storey Roman house. Each storey is
   one band that can be pointed at or clicked; its windows light up when the
   room on that floor is chosen. Coordinates are in a 360 × 520 box. */
const FLOORS: { y: number; h: number; x: number; w: number }[] = [
  { y: 384, h: 116, x: 50, w: 260 }, // ground
  { y: 272, h: 112, x: 50, w: 260 }, // first, the piano nobile
  { y: 174, h: 98, x: 50, w: 260 }, // second
  { y: 92, h: 82, x: 118, w: 124 }, // the room on the roof
];

function Window({ x, y, w, h, pediment = false, arched = false }: { x: number; y: number; w: number; h: number; pediment?: boolean; arched?: boolean }) {
  return (
    <g>
      {arched ? (
        <path className="pane" d={`M${x} ${y + h} V${y + w / 2} a${w / 2} ${w / 2} 0 0 1 ${w} 0 V${y + h} Z`} />
      ) : (
        <rect className="pane" x={x} y={y} width={w} height={h} />
      )}
      {!arched ? <path d={`M${x + w / 2} ${y} V${y + h} M${x} ${y + h * 0.42} H${x + w}`} strokeWidth="0.6" /> : null}
      {pediment ? <path d={`M${x - 5} ${y - 6} H${x + w + 5} M${x - 5} ${y - 6} L${x + w / 2} ${y - 16} L${x + w + 5} ${y - 6}`} /> : <path d={`M${x - 4} ${y - 4} H${x + w + 4}`} />}
      <path d={`M${x - 4} ${y + h + 3} H${x + w + 4}`} />
    </g>
  );
}

export function HouseExplorer({ rooms }: { rooms: ExplorerRoom[] }) {
  const { t } = useI18n();
  const [current, setCurrent] = useState(rooms[0]?.slug ?? "");
  const room = rooms.find((r) => r.slug === current) ?? rooms[0];
  if (!room) return null;
  const byLevel = new Map(rooms.map((r) => [r.level, r]));
  const band = (level: number) => {
    const r = byLevel.get(level);
    return r
      ? {
          className: "house-floor",
          "data-active": r.slug === current,
          onClick: () => setCurrent(r.slug),
          onPointerEnter: (e: React.PointerEvent) => e.pointerType === "mouse" && setCurrent(r.slug),
        }
      : { className: "house-floor", style: { cursor: "default" } };
  };

  return (
    <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-20">
      {/* The drawing is a second way to choose; the list beside it is the one assistive technology uses. */}
      <div className="mx-auto w-full max-w-sm lg:max-w-md" aria-hidden="true">
        <svg viewBox="0 0 360 520" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="h-auto w-full">
          {/* Ground and garden */}
          <path d="M14 500 H346" />
          <path d="M20 500 V470 M20 470 c-12 -4 -14 -24 0 -30 c-4 -16 18 -22 22 -8 c14 2 12 26 -2 30 c-4 8 -14 10 -20 8" strokeWidth="0.8" />
          <path d="M330 500 v-18 m-7 18 v-12 m14 12 v-9" strokeWidth="0.8" />

          {/* The room on the roof */}
          <g {...band(3)}>
            <rect className="wash" x={FLOORS[3].x} y={FLOORS[3].y} width={FLOORS[3].w} height={FLOORS[3].h} />
            <path d="M118 174 V96 H242 V174" />
            <path d="M108 96 L180 62 L252 96 Z" />
            <Window x={138} y={118} w={24} h={56} arched />
            <Window x={198} y={118} w={24} h={56} arched />
            <path d="M50 174 V152 H118 M242 152 H310 V174" />
            <path d="M58 174 V152 M66 174 V152 M74 174 V152 M82 174 V152 M90 174 V152 M98 174 V152 M106 174 V152 M254 174 V152 M262 174 V152 M270 174 V152 M278 174 V152 M286 174 V152 M294 174 V152 M302 174 V152" strokeWidth="0.6" />
          </g>

          {/* Second floor */}
          <g {...band(2)}>
            <rect className="wash" x={FLOORS[2].x} y={FLOORS[2].y} width={FLOORS[2].w} height={FLOORS[2].h} />
            <Window x={84} y={200} w={30} h={50} />
            <Window x={165} y={200} w={30} h={50} />
            <Window x={246} y={200} w={30} h={50} />
          </g>

          {/* First floor: tall windows and the balcony over the door */}
          <g {...band(1)}>
            <rect className="wash" x={FLOORS[1].x} y={FLOORS[1].y} width={FLOORS[1].w} height={FLOORS[1].h} />
            <Window x={82} y={302} w={34} h={62} pediment />
            <Window x={163} y={298} w={34} h={70} pediment />
            <Window x={244} y={302} w={34} h={62} pediment />
            <path d="M146 372 H214 M146 372 V352 H214 V372" />
            <path d="M154 372 V352 M162 372 V352 M170 372 V352 M190 372 V352 M198 372 V352 M206 372 V352" strokeWidth="0.6" />
          </g>

          {/* Ground floor: the front door and the garden room */}
          <g {...band(0)}>
            <rect className="wash" x={FLOORS[0].x} y={FLOORS[0].y} width={FLOORS[0].w} height={FLOORS[0].h} />
            <Window x={84} y={420} w={30} h={46} />
            <Window x={246} y={420} w={30} h={46} />
            <path d="M158 500 V434 a22 22 0 0 1 44 0 V500" />
            <path d="M152 500 V432 a28 28 0 0 1 56 0 V500" strokeWidth="0.6" />
            <path d="M180 412 V500" strokeWidth="0.6" />
            <circle cx="175" cy="462" r="1.2" fill="currentColor" />
            <circle cx="185" cy="462" r="1.2" fill="currentColor" />
            <path d="M50 404 H310" strokeWidth="0.5" strokeDasharray="1 5" />
          </g>

          {/* The walls and the lines between the floors, drawn last so they stay crisp */}
          <path d="M50 500 V174 M310 500 V174" />
          <path d="M44 174 H316 M46 272 H314 M46 384 H314" />
          <path d="M44 170 H118 M242 170 H316" strokeWidth="0.6" />

          {/* Room numerals in the margin */}
          {rooms.map((r) => {
            const f = FLOORS[r.level];
            if (!f) return null;
            return (
              <text key={r.slug} x="338" y={f.y + f.h / 2 + 5} textAnchor="middle" stroke="none" fill="currentColor" opacity={r.slug === current ? 1 : 0.35} className="numeral" style={{ fontSize: 15, transition: "opacity .4s" }}>
                {r.numeral}
              </text>
            );
          })}
        </svg>
      </div>

      <div>
        <div role="tablist" aria-label={t.explorer.tabs} aria-orientation="horizontal" className="flex flex-wrap gap-x-7 gap-y-2 border-b border-stone">
          {rooms.map((r) => (
            <button
              key={r.slug}
              role="tab"
              type="button"
              id={`tab-${r.slug}`}
              aria-selected={r.slug === current}
              aria-controls="house-panel"
              tabIndex={r.slug === current ? 0 : -1}
              onClick={() => setCurrent(r.slug)}
              onKeyDown={(e) => {
                const i = rooms.findIndex((x) => x.slug === current);
                const next = e.key === "ArrowRight" || e.key === "ArrowDown" ? rooms[(i + 1) % rooms.length] : e.key === "ArrowLeft" || e.key === "ArrowUp" ? rooms[(i - 1 + rooms.length) % rooms.length] : null;
                if (!next) return;
                e.preventDefault();
                setCurrent(next.slug);
                document.getElementById(`tab-${next.slug}`)?.focus();
              }}
              className={`-mb-px flex items-baseline gap-2 border-b-2 pb-3 pt-1 transition-colors ${r.slug === current ? "border-rosso text-ink" : "border-transparent text-muted hover:text-ink"}`}
            >
              <span className="numeral text-brass">{r.numeral}</span>
              <span className="display text-xl sm:text-2xl">{r.name}</span>
            </button>
          ))}
        </div>

        <div id="house-panel" role="tabpanel" aria-labelledby={`tab-${room.slug}`} className="mt-8 grid gap-8 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] sm:items-end">
          <Link href={`/rooms/${room.slug}`} className="group relative block aspect-[4/5] overflow-hidden bg-stone" tabIndex={-1} aria-hidden="true">
            {rooms.map((r) => (
              <Image
                key={r.slug}
                src={r.image.src}
                alt=""
                fill
                sizes="(min-width: 1024px) 26vw, (min-width: 640px) 44vw, 92vw"
                className="object-cover transition-[opacity,transform] duration-[900ms] ease-out group-hover:scale-[1.03]"
                style={{ objectPosition: r.image.focus, opacity: r.slug === current ? 1 : 0 }}
              />
            ))}
          </Link>
          <div key={room.slug} className="rise">
            {room.floor ? <p className="eyebrow text-brass">{room.floor}</p> : null}
            <h3 className="display mt-3 text-4xl sm:text-5xl">{room.name}</h3>
            <p className="accent mt-2 text-xl text-muted">{room.mood}</p>
            <p className="mt-5 text-muted">{room.summary}</p>
            <p className="mt-5 text-sm">{[...room.facts, room.rate ? fmt(t.explorer.perNight, { rate: room.rate }) : null].filter(Boolean).join("  ·  ")}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href={`/rooms/${room.slug}`} className="btn btn-ink">
                {t.explorer.see}
              </Link>
              {room.canBook ? (
                <Link href={`/book?unit=${room.slug}`} className="btn btn-outline">
                  {t.explorer.reserve}
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
