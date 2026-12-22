/* The drawn parts of the house on the home page, in a 360 × 600 box shared with
   house-explorer.tsx: the façade with its shutters closed, and the cut walls and
   the staircase that show once the floors are open. An architect's plate: fine
   ink lines, pale washes, the light coming from the left. Decoration only; the
   rooms (house-rooms.tsx) are links laid over this drawing. */

const WALL = "#f0e8da";
const STONE = "#fbf8f2";
const SHADE = "#cdbfa8";
const SHUTTER = "#93a093";
const TILE = "#dcc3ad";
const LEAF = "#a3ae9b";
const INK = "#4a4137";
const ROSSO = "#7a1b29";

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const rect = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}Z`;

type Head = "flat" | "gable" | "arc";

function Window({ x, y, w, h, head = "flat" }: { x: number; y: number; w: number; h: number; head?: Head }) {
  const mid = x + w / 2;
  const top = y - 7;
  const slats = range(Math.floor((h - 4) / 2.6)).map((i) => y + 3 + i * 2.6);
  return (
    <g strokeWidth="0.5">
      {/* The shade the frame throws on the wall. */}
      <path d={`${rect(x + w + 3, y - 3, 3.4, h + 7)}${rect(x - 4, y + h + 4, w + 11, 2.6)}`} fill={SHADE} fillOpacity="0.55" stroke="none" />
      <path d={rect(x - 3, y - 3, w + 6, h + 4)} fill={STONE} />
      <path d={rect(x, y, w, h)} fill={SHUTTER} />
      <path d={rect(mid, y, w / 2, h)} fill={INK} fillOpacity="0.12" stroke="none" />
      <path d={slats.map((s) => `M${x + 1.8} ${s.toFixed(1)}H${mid - 1.4}M${mid + 1.4} ${s.toFixed(1)}H${x + w - 1.8}`).join("")} strokeOpacity="0.4" strokeWidth="0.3" />
      <path d={`M${mid} ${y}V${y + h}`} />
      <path d={`${rect(x - 5, y + h + 1, w + 10, 2.2)}M${x - 2.5} ${y + h + 3.2}v2.6h2.4v-2.6M${x + w + 2.5} ${y + h + 3.2}v2.6h-2.4v-2.6`} fill={STONE} />
      <path d={rect(x - 5, top, w + 10, 2.6)} fill={STONE} />
      {head === "gable" ? <path d={`M${x - 6} ${top}L${mid} ${top - 9}L${x + w + 6} ${top}ZM${x - 1} ${top - 1.4}L${mid} ${top - 6.6}L${x + w + 1} ${top - 1.4}`} fill={STONE} /> : null}
      {head === "arc" ? <path d={`M${x - 6} ${top}Q${mid} ${top - 15} ${x + w + 6} ${top}ZM${x - 1} ${top - 1.2}Q${mid} ${top - 10.6} ${x + w + 1} ${top - 1.2}`} fill={STONE} /> : null}
    </g>
  );
}

/** A projecting cornice: two mouldings, with brackets between them where it carries a roof. */
function Cornice({ from, to, y, brackets = false }: { from: number; to: number; y: number; brackets?: boolean }) {
  const count = Math.floor((to - from - 10) / 6.2);
  const step = (to - from - 10) / count;
  return (
    <g strokeWidth="0.5">
      <path d={rect(from + 4, y + (brackets ? 8 : 4), to - from - 8, brackets ? 5 : 3)} fill={SHADE} fillOpacity="0.5" stroke="none" />
      {brackets ? (
        <>
          <path d={rect(from + 3, y + 2, to - from - 6, 6)} fill={STONE} />
          <path d={range(count + 1).map((i) => rect(Number((from + 4 + i * step).toFixed(2)), y + 2.6, 2.2, 3)).join("")} fill={SHADE} strokeWidth="0.35" />
        </>
      ) : (
        <path d={rect(from + 1.6, y + 2.4, to - from - 3.2, 1.6)} fill={STONE} />
      )}
      <path d={rect(from, y, to - from, 2.4)} fill={STONE} />
    </g>
  );
}

function Balustrade({ from, to, y }: { from: number; to: number; y: number }) {
  const count = Math.floor((to - from - 8) / 3.8);
  const step = (to - from - 8) / count;
  return (
    <g strokeWidth="0.5">
      <path d={range(count + 1).map((i) => `M${(from + 4 + i * step).toFixed(1)} ${y + 2}v3c-1.5 2.4 -1.2 5 0 6v4v-4c1.2 -1 1.5 -3.6 0 -6`).join("")} fill={STONE} strokeWidth="0.4" />
      <path d={`${rect(from, y, 3, 15)}${rect(to - 3, y, 3, 15)}${rect(from - 0.6, y, to - from + 1.2, 2)}`} fill={STONE} />
    </g>
  );
}

/** The umbrella pine of Rome, far behind the house. */
function Pine({ x, y, w }: { x: number; y: number; w: number }) {
  const u = w / 100;
  return (
    <g transform={`translate(${x} ${y}) scale(${u})`} strokeWidth={0.4 / u} strokeOpacity="0.32">
      <path d={`M-2 ${(170 - y) / u}C-3 60 2 40 0 14M0 34C-6 26 -18 20 -26 10M0 28C8 22 18 18 27 9M-1 40C-8 34 -12 30 -14 22`} strokeWidth={1.1 / u} />
      <path d="M-50 6C-50 -4 -38 -8 -31 -8C-27 -18 -12 -20 -5 -17C4 -24 22 -21 26 -12C38 -13 50 -5 49 5C47 12 33 13 25 10C16 16 4 14 0 11C-10 16 -22 14 -27 10C-37 14 -49 13 -50 6Z" fill={LEAF} fillOpacity="0.5" />
      <path d="M-49 7C-38 12 -34 6 -26 7C-16 12 -8 6 0 8C10 12 18 6 26 7C36 10 44 8 49 5C47 12 33 13 25 10C16 16 4 14 0 11C-10 16 -22 14 -27 10C-37 14 -48 13 -49 7Z" fill="#7f8d7b" fillOpacity="0.32" stroke="none" />
    </g>
  );
}

/** A clipped laurel in its pot. */
const Laurel = ({ x, y, r }: { x: number; y: number; r: number }) => (
  <g strokeWidth="0.45">
    <path d={`M${x} ${y - 5}V${y - 9 - r}`} />
    <circle cx={x} cy={y - 9 - r} r={r} fill={LEAF} />
    <path d={`M${x} ${y - 9 - r * 2}a${r} ${r} 0 0 1 0 ${r * 2}a${r * 1.5} ${r * 1.5} 0 0 0 0 ${-r * 2}Z`} fill="#7f8d7b" fillOpacity="0.6" stroke="none" />
    <path d={`M${x - 3.4} ${y - 5.5}h6.8l-1.2 5.5h-4.4Z`} fill={TILE} />
  </g>
);

/** Tiles on a hipped roof with its eaves at y = 52 and its ridge at y = 28. */
const tiles = range(33)
  .map((i) => {
    const x = 82 + i * 6.12;
    const rise = x < 112 ? (x - 76) / 1.5 : x > 248 ? (284 - x) / 1.5 : 24;
    return `M${x.toFixed(1)} 52V${(52 - rise).toFixed(1)}`;
  })
  .join("");

/** The stones of the arch over the front door. */
const arch = range(9)
  .map((i) => {
    const a = (Math.PI * i) / 8;
    const at = (r: number) => `${(180 - Math.cos(a) * r).toFixed(1)} ${(478 - Math.sin(a) * r).toFixed(1)}`;
    return `M${at(25)}L${at(36)}`;
  })
  .join("");

export function HouseFacade() {
  return (
    <svg viewBox="0 0 360 600" fill="none" stroke={INK} strokeLinecap="round" strokeLinejoin="round" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <defs>
        {/* The lamplight of every room. */}
        <radialGradient id="casa-light">
          <stop offset="0" stopColor="#f6c871" stopOpacity="0.75" />
          <stop offset="0.45" stopColor="#f6d08a" stopOpacity="0.28" />
          <stop offset="1" stopColor="#f6d08a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <Pine x={306} y={62} w={104} />
      <Pine x={44} y={92} w={80} />

      {/* The altana: a roofed loggia between two terraces */}
      {[36, 66, 294, 324].map((x) => (
        <Laurel key={x} x={x} y={158} r={5} />
      ))}
      <Balustrade from={18} to={86} y={143} />
      <Balustrade from={274} to={342} y={143} />
      <path d={rect(88, 60, 184, 98)} fill={WALL} strokeWidth="0.5" />
      <path d="M76 52L112 28H248L284 52Z" fill={TILE} strokeWidth="0.6" />
      <path d={tiles} strokeOpacity="0.35" strokeWidth="0.4" />
      <path d="M110 27.4H250" strokeWidth="1.2" />
      <Cornice from={74} to={286} y={52} brackets />
      {[108, 158, 208].map((x) => (
        <g key={x} strokeWidth="0.5">
          <path d={`M${x - 3} 150V96a25 25 0 0 1 50 0V150Z`} fill={STONE} />
          <path d={`M${x + 2} 150V96a20 20 0 0 1 40 0V150Z`} fill={SHUTTER} fillOpacity="0.75" />
          <path d={`M${x + 22} 76a20 20 0 0 1 20 20V150H${x + 22}Z`} fill={INK} fillOpacity="0.12" stroke="none" />
          <path d={`M${x + 22} 76V150M${x + 2} 96H${x + 42}M${x + 2} 123H${x + 42}M${x + 12} 79V150M${x + 32} 79V150`} strokeOpacity="0.55" strokeWidth="0.4" />
        </g>
      ))}

      {/* The walls, with the shade gathering on the right */}
      <path d={rect(20, 158, 320, 402)} fill={WALL} strokeWidth="0.6" />
      <path d={rect(312, 170, 28, 390)} fill={SHADE} fillOpacity="0.22" stroke="none" />
      <path
        d={range(14)
          .map((i) => {
            const y = 174 + i * 18.4;
            return i % 2 ? rect(20, y, 9, 18.4) + rect(331, y, 9, 18.4) : rect(20, y, 14, 18.4) + rect(326, y, 14, 18.4);
          })
          .join("")}
        fill={STONE}
        fillOpacity="0.7"
        strokeWidth="0.35"
        strokeOpacity="0.6"
      />
      <Cornice from={10} to={350} y={158} brackets />

      {/* Second floor */}
      {[62, 164, 266].map((x) => (
        <Window key={x} x={x} y={200} w={32} h={62} />
      ))}
      <Cornice from={16} to={344} y={292} />

      {/* The piano nobile, with the balcony over the front door */}
      <Window x={60} y={330} w={36} h={76} head="gable" />
      <Window x={162} y={330} w={36} h={84} head="arc" />
      <Window x={264} y={330} w={36} h={76} head="gable" />
      <Cornice from={16} to={344} y={428} />

      {/* Ground floor: coursed stone, and the front door */}
      <path d={rect(20, 432, 320, 128)} fill="#e9dfcd" strokeWidth="0.5" />
      <path
        d={range(9)
          .map((n) => {
            const y = 442 + n * 12.6;
            return `M20 ${y.toFixed(1)}H340${range(9).map((i) => `M${54 - (n % 2) * 18 + i * 34} ${(y - 12.6).toFixed(1)}v12.6`).join("")}`;
          })
          .join("")}
        strokeOpacity="0.28"
        strokeWidth="0.4"
      />
      <Window x={62} y={458} w={32} h={56} />
      <Window x={266} y={458} w={32} h={56} />
      <path d="M144 560V478a36 36 0 0 1 72 0V560Z" fill={STONE} strokeWidth="0.5" />
      <path d={`${arch}M144 498H155M144 518H155M144 538H155M205 498H216M205 518H216M205 538H216`} strokeOpacity="0.6" strokeWidth="0.4" />
      <path d="M155 560V478a25 25 0 0 1 50 0V560Z" fill={ROSSO} strokeWidth="0.5" />
      <path d="M180 453a25 25 0 0 1 25 25V560H180Z" fill="#000" fillOpacity="0.16" stroke="none" />
      <path d="M180 453V560M160 486H175V508H160ZM185 486H200V508H185ZM160 514H175V546H160ZM185 514H200V546H185ZM155 480H205" stroke="#fff" strokeOpacity="0.4" strokeWidth="0.5" />
      <path d="M177 512h.1M183 512h.1" stroke="#e6cf9f" strokeWidth="2" />
      <Balustrade from={146} to={214} y={413} />
      <path d={`${rect(142, 428, 76, 3)}M150 431c0 6 -2 8 -5 9h7c1 -3 2 -5 2 -9M210 431c0 6 2 8 5 9h-7c-1 -3 -2 -5 -2 -9`} fill={STONE} strokeWidth="0.5" />
      <path d={rect(16, 554, 124, 6) + rect(220, 554, 124, 6)} fill={STONE} strokeWidth="0.5" />
      <Laurel x={132} y={560} r={7} />
      <Laurel x={228} y={560} r={7} />
      <path d="M0 560.5H360" strokeWidth="0.8" />
    </svg>
  );
}

/* One flight per floor, climbing back and forth to the terrace under the roof. */
const FLIGHTS = [
  { top: 431, bottom: 554, right: true },
  { top: 296, bottom: 428, right: false },
  { top: 170, bottom: 292, right: true },
];
const LANDINGS = [
  { x: 303, y: 544 },
  { x: 328, y: 418 },
  { x: 303, y: 282 },
  { x: 328, y: 148 },
];
const STEPS = 13;

/** The staircase at the side of the open house. The small light stands on the floor being looked at. */
export function HouseStairs({ level }: { level: number }) {
  const at = LANDINGS[Math.min(level, LANDINGS.length - 1)] ?? LANDINGS[0];
  const run = 36 / STEPS;
  return (
    <svg viewBox="0 0 360 600" fill="none" stroke={INK} strokeLinecap="round" strokeLinejoin="round" className="casa-stairs absolute inset-0 h-full w-full" aria-hidden="true">
      {/* The façade is taken away, and the rooms and the stairs show behind it. */}
      <path d={rect(26, 170, 308, 390)} fill={STONE} stroke="none" />
      {FLIGHTS.map((f) => {
        const rise = (f.bottom - f.top) / STEPS;
        const dir = f.right ? 1 : -1;
        const x0 = f.right ? 297 : 333;
        const climb = range(STEPS).map((i) => `V${(f.bottom - rise * (i + 1)).toFixed(1)}H${(x0 + dir * run * (i + 1)).toFixed(1)}`).join("");
        const posts = range(STEPS - 2).map((i) => `M${(x0 + dir * run * (i + 0.5)).toFixed(1)} ${(f.bottom - rise * (i + 1)).toFixed(1)}v-14`).join("");
        return (
          <g key={f.top}>
            <path d={rect(297, f.top, 36, f.bottom - f.top)} fill={STONE} stroke="none" />
            <path d={`M${x0} ${f.bottom}${climb}V${f.bottom}Z`} fill={WALL} stroke="none" />
            <path d={`M${x0} ${f.bottom}${climb}`} strokeWidth="0.6" />
            {/* The handrail, on its thin posts. */}
            <path d={`M${x0 + dir * 1.4} ${(f.bottom - rise - 14).toFixed(1)}L${x0 + dir * run * (STEPS - 2.5)} ${(f.bottom - rise * (STEPS - 2) - 14).toFixed(1)}${posts}`} strokeOpacity="0.55" strokeWidth="0.35" />
          </g>
        );
      })}
      {/* What the section cuts through is inked solid, as on an architect's plate. */}
      <path
        d={[rect(293, 170, 2.2, 385), rect(139, 430, 2, 125), rect(197, 430, 2, 125), rect(26, 292, 308, 3), rect(26, 428, 308, 3), rect(26, 554, 308, 2.2), rect(25.6, 170, 2.4, 390), rect(332.4, 170, 2.4, 390), rect(91.6, 65, 2.2, 93), rect(266.2, 65, 2.2, 93)].join("")}
        fill={INK}
        stroke="none"
      />
      <path d="M16 560.5H344" strokeWidth="0.8" />
      <g className="casa-guest" style={{ transform: `translate(${at.x}px, ${at.y}px)` }}>
        <circle r="8" fill={ROSSO} fillOpacity="0.16" stroke="none" />
        <circle r="2.8" fill={ROSSO} stroke="none" />
      </g>
    </svg>
  );
}

/** The pool outside, cut through like the house: a basin of pale water under the ground line. */
export function PoolSection() {
  return (
    <svg viewBox="0 0 304 30" preserveAspectRatio="none" fill="none" stroke={INK} strokeLinecap="round" strokeLinejoin="round" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <path d="M2 4H302V22L296 28H8L2 22Z" fill="#d3e0dc" stroke="none" />
      <path d="M2 16H302V22L296 28H8L2 22Z" fill="#c3d5d0" stroke="none" />
      <path d="M2 4q5 -1.6 10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0" strokeOpacity="0.5" strokeWidth="0.5" />
      <path d="M170 11h16M214 9h22M196 21h26M252 23h14M150 20h12" strokeOpacity="0.3" strokeWidth="0.4" />
      <path d="M0 0H2V22L8 28H296L302 22V0H304" strokeWidth="1.2" />
    </svg>
  );
}
