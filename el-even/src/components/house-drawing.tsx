/* The drawn parts of the house on the home page, in a 360 × 536 box shared with
   house-explorer.tsx: the façade with its shutters closed, and the staircase
   that shows once the floors are open. Decoration only; the rooms themselves
   are buttons laid over this drawing. */

const PLASTER = "#ead8bd";
const TRIM = "#fbf7ef";
const SHUTTER = "#3f4d42";
const ROOF = "#b56a48";
const INK = "#1a1815";

function Shutters({ x, y, w, h, pediment = false, arched = false }: { x: number; y: number; w: number; h: number; pediment?: boolean; arched?: boolean }) {
  const slats = Array.from({ length: Math.floor((h - 8) / 5) }, (_, i) => y + (arched ? w / 2 : 5) + i * 5).filter((s) => s < y + h - 3);
  return (
    <g>
      <rect x={x - 4} y={y - 4} width={w + 8} height={h + 7} fill={TRIM} stroke={INK} strokeWidth="0.6" />
      {arched ? <path d={`M${x} ${y + h} V${y + w / 2} a${w / 2} ${w / 2} 0 0 1 ${w} 0 V${y + h} Z`} fill={SHUTTER} /> : <rect x={x} y={y} width={w} height={h} fill={SHUTTER} />}
      <path d={slats.map((s) => `M${x + 2.5} ${s} H${x + w / 2 - 1.5} M${x + w / 2 + 1.5} ${s} H${x + w - 2.5}`).join(" ")} stroke="#fff" strokeOpacity="0.22" strokeWidth="0.8" />
      <path d={`M${x + w / 2} ${y} V${y + h}`} stroke={INK} strokeWidth="0.8" />
      {pediment ? <path d={`M${x - 8} ${y - 5} L${x + w / 2} ${y - 15} L${x + w + 8} ${y - 5} Z`} fill={TRIM} stroke={INK} strokeWidth="0.7" /> : null}
      <path d={`M${x - 6} ${y + h + 4} H${x + w + 6}`} stroke={INK} strokeWidth="1.4" />
    </g>
  );
}

function Balustrade({ from, to }: { from: number; to: number }) {
  const posts = Array.from({ length: Math.floor((to - from) / 6) }, (_, i) => from + 3 + i * 6);
  return (
    <g stroke={INK} strokeWidth="0.7">
      <path d={`M${from} 130 H${to}`} strokeWidth="2" stroke={TRIM} />
      <path d={`M${from} 128.6 H${to} M${from} 131.4 H${to}`} />
      <path d={posts.map((x) => `M${x} 131.4 V146`).join(" ")} />
    </g>
  );
}

const Cypress = ({ x, y, h }: { x: number; y: number; h: number }) => (
  <g>
    <path d={`M${x} ${y} V${y - 10}`} stroke={INK} strokeWidth="1.2" />
    <path d={`M${x} ${y - h} C${x + 8} ${y - h * 0.55} ${x + 7} ${y - 12} ${x} ${y - 8} C${x - 7} ${y - 12} ${x - 8} ${y - h * 0.55} ${x} ${y - h} Z`} fill="#2f3d33" />
  </g>
);

export function HouseFacade() {
  return (
    <svg viewBox="0 0 360 536" fill="none" strokeLinecap="round" strokeLinejoin="round" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <Cypress x={10} y={486} h={92} />
      <Cypress x={350} y={486} h={70} />

      {/* Under the roof, between two terraces */}
      <Cypress x={36} y={146} h={30} />
      <Cypress x={324} y={146} h={30} />
      <Balustrade from={22} to={80} />
      <Balustrade from={280} to={338} />
      <rect x="80" y="60" width="200" height="88" fill={PLASTER} stroke={INK} strokeWidth="1" />
      <path d="M68 62 L180 20 L292 62 Z" fill={ROOF} stroke={INK} strokeWidth="1" />
      <path d="M92 56 L180 25 L268 56" stroke="#fff" strokeOpacity="0.3" strokeWidth="0.8" />
      <circle cx="180" cy="46" r="6" fill={TRIM} stroke={INK} strokeWidth="0.7" />
      <Shutters x={106} y={80} w={30} h={58} arched />
      <Shutters x={165} y={80} w={30} h={58} arched />
      <Shutters x={224} y={80} w={30} h={58} arched />

      {/* The walls */}
      <rect x="22" y="148" width="316" height="338" fill={PLASTER} stroke={INK} strokeWidth="1" />
      <rect x="22" y="371" width="316" height="115" fill="#dcc6a5" stroke="none" />
      <path d="M22 390 H338 M22 409 H338 M22 428 H338 M22 447 H338 M22 466 H338" stroke={INK} strokeOpacity="0.14" strokeWidth="0.7" />

      {/* Second floor */}
      <Shutters x={52} y={172} w={36} h={60} />
      <Shutters x={162} y={172} w={36} h={60} />
      <Shutters x={272} y={172} w={36} h={60} />

      {/* First floor, with the balcony over the front door */}
      <Shutters x={50} y={284} w={40} h={70} pediment />
      <Shutters x={160} y={282} w={40} h={76} pediment />
      <Shutters x={270} y={284} w={40} h={70} pediment />
      <path d="M140 364 V340 H220 V364 M148 364 V340 M156 364 V340 M164 364 V340 M172 364 V340 M188 364 V340 M196 364 V340 M204 364 V340 M212 364 V340" stroke={INK} strokeWidth="0.9" />

      {/* Ground floor and the front door */}
      <Shutters x={64} y={402} w={36} h={54} />
      <Shutters x={260} y={402} w={36} h={54} />
      <path d="M150 486 V424 a30 30 0 0 1 60 0 V486 Z" fill={TRIM} stroke={INK} strokeWidth="0.8" />
      <path d="M157 486 V425 a23 23 0 0 1 46 0 V486 Z" fill="#7a1b29" stroke={INK} strokeWidth="0.8" />
      <path d="M180 402 V486 M162 432 H175 V452 H162 Z M185 432 H198 V452 H185 Z M162 459 H175 V479 H162 Z M185 459 H198 V479 H185 Z" stroke="#fff" strokeOpacity="0.35" strokeWidth="0.8" />
      <circle cx="177" cy="456" r="1.4" fill="#e6c17a" />
      <circle cx="183" cy="456" r="1.4" fill="#e6c17a" />

      {/* Cornices between the floors, and the street */}
      <path d="M18 148 H342 M20 254 H340 M20 370 H340" stroke={TRIM} strokeWidth="4" />
      <path d="M18 146 H342 M18 150 H342 M20 252 H340 M20 256 H340 M20 368 H340 M20 372 H340" stroke={INK} strokeWidth="0.7" />
      <path d="M0 487 H360" stroke={INK} strokeWidth="1.4" />
    </svg>
  );
}

/* One flight per floor, climbing back and forth to the terrace under the roof. */
const FLIGHTS = [
  { top: 372, bottom: 484, right: true },
  { top: 256, bottom: 368, right: false },
  { top: 150, bottom: 252, right: true },
];
const LANDINGS = [
  { x: 303, y: 473 },
  { x: 329, y: 357 },
  { x: 303, y: 241 },
  { x: 329, y: 136 },
];

/** The staircase at the side of the open house. The small light stands on the floor being looked at. */
export function HouseStairs({ level }: { level: number }) {
  const at = LANDINGS[Math.min(level, LANDINGS.length - 1)] ?? LANDINGS[0];
  return (
    <svg viewBox="0 0 360 536" fill="none" strokeLinecap="round" strokeLinejoin="round" className="casa-stairs absolute inset-0 h-full w-full" aria-hidden="true">
      {/* The cut walls between the open rooms, over what is left of the façade. */}
      <path d="M293 150.5 H298 V251.5 H293 Z M293 256.5 H298 V367.5 H293 Z M293 372.5 H298 V485 H293 Z M149 372.5 H154 V485 H149 Z M206 372.5 H211 V485 H206 Z M149 483 H211 V486 H149 Z" fill={PLASTER} />
      {FLIGHTS.map((f) => {
        const steps = 8;
        const rise = (f.bottom - f.top) / steps;
        const run = 36 / steps;
        const dir = f.right ? 1 : -1;
        const x0 = f.right ? 298 : 334;
        let path = `M${x0} ${f.bottom}`;
        for (let i = 0; i < steps; i++) path += ` V${f.bottom - rise * (i + 1)} H${x0 + dir * run * (i + 1)}`;
        return (
          <g key={f.top}>
            <rect x="297" y={f.top} width="37" height={f.bottom - f.top} fill="#c9b08a" />
            <path d={`${path} V${f.bottom} Z`} fill="#a98d64" />
            <path d={path} stroke={INK} strokeWidth="0.8" />
          </g>
        );
      })}
      <g className="casa-guest" style={{ transform: `translate(${at.x}px, ${at.y}px)` }}>
        <circle r="9" fill="#f6d58d" opacity="0.45" />
        <circle r="3.6" fill="#fff3d0" stroke="#7a1b29" strokeWidth="1.4" />
      </g>
    </svg>
  );
}
