/* The rooms of the house, drawn in the same hand as the façade in
   house-drawing.tsx: fine ink, pale washes, furniture seen straight on and
   standing on its floor. Every drawing is as large as its place in the house
   (one unit is one unit of the 360 × 600 plate), with a clear stretch of wall
   left for the name of the room. The lamps carry the class `casa-light`: they
   are lit in the room being looked at.
   A room without a drawing of its own gets the plain bedroom at the end. */

const INK = "#4a4137";
const PLASTER = "#faf5ec";
const LINEN = "#fffdf9";
const STONE = "#ece3d3";
const SHADE = "#cdbfa8";
const WOOD = "#d6bc9b";
const SAGE = "#a8b4a5";
const SLATE = "#a3aeb3";
const GLASS = "#e3ebe7";
const LEAF = "#a3ae9b";
const STRAW = "#e3cfa6";
const ROSSO = "#7a1b29";
const WINE = "#8f3b44";

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const n = (v: number) => Number(v.toFixed(2));
const rect = (x: number, y: number, w: number, h: number) => `M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}Z`;
/** A cushion or a pillow: a rectangle whose sides sag a little. */
const pillow = (x: number, y: number, w: number, h: number, s = 1.2) =>
  `M${n(x)} ${n(y)}Q${n(x + w / 2)} ${n(y + s)} ${n(x + w)} ${n(y)}Q${n(x + w - s)} ${n(y + h / 2)} ${n(x + w)} ${n(y + h)}Q${n(x + w / 2)} ${n(y + h - s * 0.4)} ${n(x)} ${n(y + h)}Q${n(x + s)} ${n(y + h / 2)} ${n(x)} ${n(y)}Z`;

/** The light of a lamp, out until the room is looked at. Its gradient is drawn once, with the façade. */
const Light = ({ x, y, r }: { x: number; y: number; r: number }) => <circle className="casa-light" cx={x} cy={y} r={r} fill="url(#casa-light)" stroke="none" />;

/** Cornice under the ceiling, skirting along the floor. */
const Shell = ({ w, h }: { w: number; h: number }) => (
  <path d={`M0 2.4H${w}M0 4.8H${w}M0 ${h - 5}H${w}`} strokeOpacity="0.45" strokeWidth="0.35" />
);

function Curtain({ x, y, w, h, flip = false, tied = true, fill = SAGE, opacity = 0.85 }: { x: number; y: number; w: number; h: number; flip?: boolean; tied?: boolean; fill?: string; opacity?: number }) {
  const fold = (f: number) => {
    const at = w * f;
    return tied
      ? `M${n(at)} 0C${n(at)} ${n(h * 0.3)} ${n(at * 0.46)} ${n(h * 0.44)} ${n(at * 0.38)} ${n(h * 0.6)}C${n(at * 0.42)} ${n(h * 0.7)} ${n(at * 0.6)} ${n(h * 0.8)} ${n(at * 0.6)} ${h}`
      : `M${n(at)} 0C${n(at - 0.8)} ${n(h * 0.35)} ${n(at + 0.8)} ${n(h * 0.65)} ${n(at)} ${h}`;
  };
  return (
    <g transform={`translate(${x} ${y})${flip ? " scale(-1 1)" : ""}`}>
      <path d={`${fold(1)}H0V0Z`} fill={fill} fillOpacity={opacity} strokeWidth="0.5" />
      <path d={[0.2, 0.4, 0.6, 0.8].map(fold).join("")} strokeOpacity="0.45" strokeWidth="0.35" />
      {tied ? <path d={`M0 ${n(h * 0.6)}h${n(w * 0.38)}M${n(w * 0.3)} ${n(h * 0.6)}v5`} strokeWidth="1" /> : null}
    </g>
  );
}

/** A window or a glazed door, with what is seen through it. */
function Glazed({ x, y, w, h, rows, children }: { x: number; y: number; w: number; h: number; rows: number; children?: React.ReactNode }) {
  const pane = (h - 5) / rows;
  return (
    <g strokeWidth="0.5">
      <path d={rect(x, y, w, h)} fill={LINEN} />
      <path d={rect(x + 2.5, y + 2.5, w - 5, h - 5)} fill={GLASS} strokeWidth="0.4" />
      {children}
      <path d={`${rect(x + w / 2 - 0.8, y + 2.5, 1.6, h - 5)}${range(rows - 1).map((i) => `M${n(x + 2.5)} ${n(y + 2.5 + pane * (i + 1))}H${n(x + w - 2.5)}`).join("")}`} fill={LINEN} strokeWidth="0.4" />
    </g>
  );
}

/** A bed seen from its foot. */
function Bed({ x, w, floor, head, headFill = WOOD, throwFill, children }: { x: number; w: number; floor: number; head: number; headFill?: string; throwFill?: string; children?: React.ReactNode }) {
  const top = floor - 23;
  const p = w * 0.4;
  return (
    <g strokeWidth="0.5">
      <path d={rect(x + 1, floor - head, w - 2, head - 6)} fill={headFill} />
      <path d={pillow(x + w * 0.07, top - 11, p, 14) + pillow(x + w * 0.53, top - 11, p, 14)} fill={LINEN} />
      {children}
      <path d={`M${x + 2} ${floor - 5}v5M${x + w - 2} ${floor - 5}v5`} strokeWidth="1.4" />
      <path d={`M${x - 2} ${floor - 4}V${top + 3}Q${x - 2} ${top - 0.6} ${x + 3} ${top - 1}Q${x + w / 2} ${top - 2.4} ${x + w - 3} ${top - 1}Q${x + w + 2} ${top - 0.6} ${x + w + 2} ${top + 3}V${floor - 4}Q${x + w * 0.75} ${floor - 2.6} ${x + w / 2} ${floor - 3.6}T${x - 2} ${floor - 4}Z`} fill={LINEN} />
      {throwFill ? <path d={`M${x - 2.6} ${floor - 9}V${top + 3}Q${x - 2.6} ${top - 1.2} ${x + 3} ${top - 1.6}Q${x + w / 2} ${top - 3} ${x + w - 3} ${top - 1.6}Q${x + w + 2.6} ${top - 1.2} ${x + w + 2.6} ${top + 3}V${floor - 9}Q${x + w / 2} ${floor - 7.6} ${x - 2.6} ${floor - 9}Z`} fill={throwFill} /> : null}
      <path d={[0.14, 0.33, 0.52, 0.7, 0.88].map((f, i) => `M${n(x + w * f)} ${top + 5 + (i % 2) * 2}Q${n(x + w * f - 1.4)} ${floor - 12} ${n(x + w * f - (i % 2 ? -1 : 0.6))} ${floor - 6}`).join("")} strokeOpacity="0.35" strokeWidth="0.35" />
    </g>
  );
}

/** A small table with a drawer, and its lamp. */
function Bedside({ x, floor, lamp = true }: { x: number; floor: number; lamp?: boolean }) {
  const top = floor - 21;
  return (
    <g strokeWidth="0.5">
      <path d={`M${x + 1.5} ${top + 8}V${floor}M${x + 12.5} ${top + 8}V${floor}`} strokeWidth="0.8" />
      <path d={rect(x, top, 14, 9) + rect(x - 0.8, top - 1.4, 15.6, 1.6)} fill={WOOD} />
      <path d={`M${x + 1.4} ${top + 4.6}h11.2M${x + 7} ${top + 6.4}h.1`} strokeOpacity="0.6" strokeWidth="0.4" />
      {lamp ? (
        <>
          <path d={`M${x + 7} ${top - 1.4}v-7M${x + 4.4} ${top - 1.8}h5.2`} strokeWidth="0.8" />
          <path d={`M${x + 4} ${top - 17}h6l2.4 8.6h-10.8Z`} fill={LINEN} />
          <Light x={x + 7} y={top - 12} r={20} />
        </>
      ) : null}
    </g>
  );
}

/** Il Giardino, 111 × 120: the glazed door onto the garden, a walnut bed, a copper lamp. */
const Garden = () => (
  <>
    <Shell w={111} h={120} />
    <Glazed x={7} y={36} w={33} h={84} rows={4}>
      <g stroke="none" fill={LEAF} fillOpacity="0.7">
        <path d="M9.5 117.5V84C13 80 15 86 18 82C22 77 25 84 29 80C33 77 35 82 37.5 79V117.5Z" />
        <path d="M37.5 38.5C31 40 33 46 28 47C32 50 34 54 37.5 54Z" />
      </g>
      <path d="M15 117C15 104 17 98 14 90M15 104C18 100 20 100 21 96M30 117C30 106 28 100 31 90M30 104C27 100 26 100 25 97M37 40C32 44 33 50 29 55" strokeOpacity="0.45" strokeWidth="0.4" />
    </Glazed>
    <path d="M3 32.5H48" strokeWidth="1" />
    <Curtain x={47} y={33} w={11} h={86} flip tied={false} fill={LINEN} opacity={0.94} />
    {/* The copper lamp bends over a round table. */}
    <path d="M54 120V97M50 120H58" strokeWidth="0.8" />
    <path d="M47.5 95.6h13v1.8h-13Z" fill={WOOD} strokeWidth="0.5" />
    <path d="M51 95.5V74Q51 70 55 70Q59 70 59 74V77" stroke="#b98560" strokeWidth="0.9" />
    <path d="M57 77h4v3.4h-4Z" fill="#c99a78" strokeWidth="0.4" />
    <circle cx="59" cy="82.6" r="2.5" fill={LINEN} strokeWidth="0.45" />
    <Light x={59} y={82} r={22} />
    <Bed x={65} w={41} floor={120} head={46} headFill="#c8a27c" />
    {/* A leaf from the garden, framed */}
    <path d={rect(78, 40, 16, 21)} fill={LINEN} strokeWidth="0.5" />
    <path d="M86 57.5C86 52 86 48 86.5 44M86 54C82.5 53 81.5 50.5 81.5 48C84.5 48.5 86 50.5 86 54M86.2 51C89.5 50 90.5 47.5 90.5 45C87.5 45.5 86.2 47.5 86.2 51" fill={LEAF} strokeWidth="0.35" />
  </>
);

/** Piano Nobile, 265 × 131: the balcony door behind heavy curtains, the tufted sofa, the great bed, a tall mirror. */
const Nobile = () => (
  <>
    <Shell w={265} h={131} />
    {/* Panelled walls */}
    <path d={`${rect(72, 34, 54, 62)}${rect(134, 34, 82, 62)}${rect(72, 102, 54, 20)}${rect(222, 12, 37, 108)}`} strokeOpacity="0.3" strokeWidth="0.35" />
    <Glazed x={17} y={16} w={36} h={115} rows={4}>
      {/* The balcony, and the street beyond it */}
      <path d="M19.5 92H50.5M19.5 94H50.5" strokeWidth="0.5" />
      <path d={range(11).map((i) => `M${21.5 + i * 2.8} 94V127`).join("")} strokeWidth="0.35" strokeOpacity="0.8" />
      <path d="M19.5 128V58L27 52L34 57V128Z" fill="#ead3bb" fillOpacity="0.6" stroke="none" />
    </Glazed>
    <path d="M6 11.5H64V16.5H6Z" fill={SAGE} strokeWidth="0.5" />
    <path d={range(9).map((i) => `M${10 + i * 6.2} 12V16`).join("")} strokeOpacity="0.4" strokeWidth="0.35" />
    <Curtain x={7} y={16.5} w={25} h={114} />
    <Curtain x={63} y={16.5} w={25} h={114} flip />
    {/* A landscape over the sofa */}
    <path d={rect(94, 50, 27, 20)} fill={WOOD} strokeWidth="0.5" />
    <path d={rect(96, 52, 23, 16)} fill="#eef0ea" strokeWidth="0.35" />
    <path d="M96 64Q103 60 109 63T119 62V68H96Z" fill={LEAF} fillOpacity="0.8" stroke="none" />
    <path d="M112 63V58M108.5 57.5Q112 54 115.5 57.5Q112 59.4 108.5 57.5Z" fill={LEAF} strokeWidth="0.35" />
    {/* The standard lamp, with its pleated shade */}
    <path d="M78 131V70M72.5 130.6H83.5" strokeWidth="0.9" />
    <path d="M72.5 54H83.5L88 70H68Z" fill={LINEN} strokeWidth="0.5" />
    <path d="M74.5 54L71.5 70M76.5 54L75 70M78 54V70M79.6 54L81.2 70M81.6 54L84.6 70" strokeOpacity="0.4" strokeWidth="0.3" />
    <Light x={78} y={64} r={34} />
    {/* The bed, and the table beside it */}
    <Bed x={142} w={68} floor={131} head={58} headFill="#efe6d8" throwFill={SAGE}>
      <path d={rect(145.5, 76, 61, 24)} strokeOpacity="0.4" strokeWidth="0.35" />
      <path d={pillow(153, 100, 15, 10) + pillow(184, 100, 15, 10)} fill={SHADE} />
    </Bed>
    <Bedside x={214} floor={131} />
    {/* The tufted sofa */}
    <g strokeWidth="0.5">
      <path d="M81 127v4M130 127v4" strokeWidth="1.3" />
      <path d="M80 116V104Q80 98 87 98.5Q105.5 95 124 98.5Q131 98 131 104V116Z" fill={STONE} />
      <path d="M86 103L92 108L98 102.5L104 108L110 102.5L116 108L122 102.5L127 107M86 112L92 108L98 113L104 108L110 113L116 108L122 113" strokeOpacity="0.4" strokeWidth="0.35" />
      <path d="M84 114.5H127V121H84Z" fill={LINEN} />
      <path d="M105.5 114.5V121" strokeOpacity="0.5" strokeWidth="0.35" />
      <path d={pillow(87, 105, 11, 10) + pillow(113, 105, 11, 10)} fill={WINE} />
      <path d="M78 127V109Q78 105.5 81.5 105.5Q85 105.5 85 109V121H126V109Q126 105.5 129.5 105.5Q133 105.5 133 109V127Z" fill={STONE} />
    </g>
    {/* The tall mirror */}
    <path d={rect(236, 40, 22, 90)} fill={WOOD} strokeWidth="0.5" />
    <path d={rect(238.5, 42.5, 17, 85)} fill={GLASS} strokeWidth="0.4" />
    <path d="M241 62L252 48M241 70L254 53M243 112L254 98" stroke="#fff" strokeWidth="0.8" />
  </>
);

/** La Loggia, 265 × 122: a table for two by the window, the bed under its padded wall, and next door the stone bath. */
const Loggia = () => (
  <>
    <path d={rect(191, 0, 74, 122)} fill="#eef0ea" stroke="none" />
    <Shell w={265} h={122} />
    {/* The window and its sheer curtains */}
    <Glazed x={14} y={38} w={32} h={58} rows={2}>
      <path d="M16.5 76C22 70 26 76 31 71C36 67 40 74 43.5 70V93.5H16.5Z" fill={LEAF} fillOpacity="0.5" stroke="none" />
    </Glazed>
    <path d="M6 34.5H54" strokeWidth="1" />
    <Curtain x={8} y={35} w={12} h={86} tied={false} fill={LINEN} />
    <Curtain x={52} y={35} w={12} h={86} flip tied={false} fill={LINEN} />
    <g strokeWidth="0.5">
      <path d="M30 122V104M25 121.6H35" strokeWidth="0.9" />
      <path d={rect(18, 102, 24, 1.8)} fill={LINEN} />
      <path d="M23 98.5h4.4v2q0 1.5 -1.5 1.5h-1.4q-1.5 0 -1.5 -1.5ZM33 98.5h4.4v2q0 1.5 -1.5 1.5h-1.4q-1.5 0 -1.5 -1.5Z" fill={LINEN} strokeWidth="0.4" />
      <path d="M59 122L58 108M47.5 122L48.5 108M59.6 108.5L62 86" strokeWidth="0.9" />
      <path d="M46.5 106h14v2.6h-14Z" fill={WOOD} />
      <path d="M59.4 90h3.2M59.2 95h3" strokeWidth="0.5" />
    </g>
    {/* The padded wall, in strips, over the walnut headboard */}
    <path d={rect(80, 40, 88, 46)} fill={SLATE} fillOpacity="0.75" strokeWidth="0.5" />
    <path d={range(7).map((i) => `M${91 + i * 11} 40V86`).join("")} strokeOpacity="0.55" strokeWidth="0.4" />
    <path d={rect(80, 86, 88, 31)} fill="#b99a7c" fillOpacity="0.85" strokeWidth="0.5" />
    <Bed x={90} w={68} floor={122} head={30} headFill="#b99a7c" throwFill={SLATE}>
      <path d={pillow(112, 88, 13, 12)} fill="#737d83" />
      <path d={pillow(124, 89.5, 15, 10.5)} fill={LINEN} />
    </Bed>
    {[74, 174].map((x) => (
      <g key={x} strokeWidth="0.5">
        {/* A brass light on its bracket */}
        <path d={`M${x} 52V62M${x - 2} 52h4`} strokeWidth="0.6" />
        <path d={`M${x - 3} 62h6v5h-6ZM${x - 4.5} 67h9v2h-9Z`} fill={STRAW} />
        <Light x={x} y={70} r={24} />
        <path d={`M${x} 122V104M${x - 4.5} 121.6h9`} strokeWidth="0.8" />
        <path d={`M${x - 6} 102.4h12v1.7h-12Z`} fill={WOOD} />
      </g>
    ))}
    {/* The wall between the bedroom and the bath, cut through */}
    <path d={rect(189.6, 0, 1.8, 122)} fill={INK} stroke="none" />
    <path d={`${range(5).map((i) => `M191.4 ${44 + i * 15.6}H265`).join("")}${range(5).map((row) => range(4).map((i) => `M${n(200 + i * 18.4 + (row % 2) * 9.2)} ${n(44 + row * 15.6)}v${row === 4 ? 10.6 : 15.6}`).join("")).join("")}`} strokeOpacity="0.2" strokeWidth="0.35" />
    <circle cx="219" cy="28" r="11" fill={LINEN} strokeWidth="0.5" />
    <circle cx="219" cy="28" r="8.6" fill={GLASS} strokeWidth="0.4" />
    <path d="M210.4 28H227.6M219 19.4V36.6" strokeWidth="0.4" />
    {/* The palm */}
    <g strokeWidth="0.5">
      <path d="M252 108C251 92 253 80 252 70" strokeWidth="0.9" />
      <path d="M252 72C246 62 238 62 233 70C240 67 246 69 252 72C247 56 242 52 235 52C243 56 249 62 252 72C251 56 253 48 259 44C257 54 255 62 252 72C256 60 260 58 264 59C259 62 256 66 252 72C258 68 261 70 263.5 76C259 73 256 72 252 72" fill={LEAF} fillOpacity="0.9" />
      <path d="M246.5 108h11l-1.6 14h-7.8Z" fill="#dcc3ad" />
    </g>
    {/* The stone bath */}
    <g strokeWidth="0.5">
      <path d="M197 97H243C243 112 238 119 230 119.6H210C202 119 197 112 197 97Z" fill={STONE} />
      <path d="M195.6 94.6H244.4V97.2H195.6Z" fill={LINEN} />
      <path d="M203 119.6h34v2.4h-34Z" fill={SHADE} />
      <path d="M201 102C202 109 205 114 210 116.5" stroke="#fff" strokeWidth="0.8" />
      <path d="M205 94.6V78Q205 74.5 208.5 74.5H213V78M202.5 84H207.5" stroke="#a58a55" strokeWidth="1" />
      <path d="M229 94.6v7q3 1.8 7 0v-7" fill={LINEN} />
    </g>
  </>
);

/** L'Altana, 172 × 93: a low bed on its wooden frame, rattan lamps, and the dome beyond the terrace door. */
const Altana = () => (
  <>
    <Shell w={172} h={93} />
    <g strokeWidth="0.5">
      {/* The arched door onto the terrace */}
      <path d="M112 93V44A25 25 0 0 1 162 44V93Z" fill={LINEN} />
      <path d="M115 93V44A22 22 0 0 1 159 44V93Z" fill={GLASS} strokeWidth="0.4" />
      <path d="M115 76V72H121V70H126V73H128V76M146 76V72H150V69H155V73H159V76" fill="#ead3bb" fillOpacity="0.8" strokeWidth="0.35" />
      <path d="M127 76V66H147V76Z" fill="#f2e6d6" strokeWidth="0.4" />
      <path d="M128 66C128 53 133 47.5 137 47.5C141 47.5 146 53 146 66Z" fill={SLATE} fillOpacity="0.8" strokeWidth="0.45" />
      <path d="M132 66C132 55 134.5 49 137 47.5C139.5 49 142 55 142 66M137 47.5V66M130 76V67.5M133.5 76V67.5M137 76V67.5M140.5 76V67.5M144 76V67.5" strokeOpacity="0.55" strokeWidth="0.3" />
      <path d="M135.4 47.5V43.5H138.6V47.5M136 43.5Q137 41 138 43.5M137 42V38.5M136 39.8h2" fill={LINEN} strokeWidth="0.4" />
      <path d={rect(115, 76, 44, 17)} fill="#f2ebde" strokeWidth="0.35" />
      <path d={`M115 77.5H159${range(14).map((i) => `M${117 + i * 3.08} 78V91`).join("")}`} strokeWidth="0.4" strokeOpacity="0.7" />
      <path d="M137 22V38M137 76V93M115 44H128M146 44H159" strokeWidth="0.5" />
    </g>
    {/* The rattan lamp, on its slender leg */}
    <path d="M103.5 93V56M99.5 92.7H107.5" strokeWidth="0.8" />
    <path d="M97 57Q97.5 45 103.5 45Q109.5 45 110 57Z" fill={STRAW} strokeWidth="0.5" />
    <path d="M100 57Q100.8 47.5 103.5 45Q106.2 47.5 107 57M103.5 45V57M97.5 53H109.5M98.600 49H108.400" strokeOpacity="0.5" strokeWidth="0.3" />
    <Light x={103.5} y={56} r={28} />
    {/* The low bed */}
    <g strokeWidth="0.5">
      <path d={rect(8, 50, 84, 34)} fill={LINEN} />
      <path d={pillow(17, 58, 23, 14) + pillow(60, 58, 23, 14)} fill={LINEN} />
      <path d={pillow(31, 59.5, 17, 13)} fill="#cfd5d6" />
      <path d={pillow(50, 60.5, 16, 12)} fill="#e6cdb8" />
      <path d="M9 86V74Q9 70 14 69.6Q50 67.4 86 69.6Q91 70 91 74V86Z" fill={LINEN} />
      <path d="M22 74Q20 80 22 85M39 73Q37 79 38 85M57 73Q58 79 56 85M75 74Q74 80 76 85" strokeOpacity="0.35" strokeWidth="0.35" />
      <path d={rect(5, 82.5, 90, 8)} fill={WOOD} />
      <path d="M5 86.5H95M30 82.5v8M66 82.5v8M10 90.5v2.5M90 90.5v2.5" strokeOpacity="0.5" strokeWidth="0.4" />
      <path d="M83 92.6L80 82Q86 78.5 91 80L94 90.5Q88 94 83 92.6Z" fill="#e6cdb8" />
    </g>
  </>
);

/** The hall, 56 × 120: the front door from the inside, and the lantern over it. */
const Hall = () => (
  <>
    <Shell w={56} h={120} />
    <path d={`${range(6).map((i) => `M${-4 + i * 12} 120L${n(4 + i * 9.6)} 115`).join("")}`} strokeOpacity="0.35" strokeWidth="0.35" />
    <path d="M9 120V56A19 19 0 0 1 47 56V120Z" fill={LINEN} strokeWidth="0.5" />
    <path d="M12.5 120V56A15.5 15.5 0 0 1 43.5 56V120Z" fill={ROSSO} strokeWidth="0.5" />
    <path d="M12.5 56A15.5 15.5 0 0 1 43.5 56Z" fill={GLASS} strokeWidth="0.45" />
    <path d="M28 56V40.5M28 56L17 45M28 56L39 45" strokeWidth="0.45" />
    <path d="M28 56V120M15.5 61H25.5V84H15.5ZM30.5 61H40.5V84H30.5ZM15.5 89H25.5V115H15.5ZM30.5 89H40.5V115H30.5Z" stroke="#fff" strokeOpacity="0.4" strokeWidth="0.5" />
    <path d="M26 87h.1M30 87h.1" stroke="#e6cf9f" strokeWidth="1.8" />
    <path d="M28 4.8V13M24.5 16.5L28 13L31.5 16.5V26L30 28.5H26L24.5 26Z" fill={LINEN} strokeWidth="0.5" />
    <path d="M24.5 16.5H31.5M24.5 26H31.5M28 19.5V25" strokeWidth="0.4" />
    <Light x={28} y={22} r={24} />
  </>
);

/** The heights of the books on a shelf: uneven, and always the same. */
const BOOKS = [9, 7.5, 8.6, 10, 7, 9.4, 8, 9.8, 7.2];
const SPINES = [WINE, SLATE, STRAW, SAGE, LINEN, WOOD, SHADE];

/** The salon, 94 × 120: a wall of books and a window seat in the bay. */
const Salon = () => (
  <>
    <Shell w={94} h={120} />
    <path d={rect(5, 34, 29, 86)} fill={WOOD} fillOpacity="0.8" strokeWidth="0.5" />
    {range(6).map((row) => {
      const base = 48 + row * 13.4;
      return (
        <g key={row} strokeWidth="0.35">
          <path d={rect(7, base - 11.6, 25, 11.6)} fill={STONE} />
          {range(8).map((i) => {
            if ((row === 1 && i > 5) || (row === 4 && i < 2)) return null;
            const tall = BOOKS[(i * 2 + row * 5) % BOOKS.length];
            return <path key={i} d={rect(7.5 + i * 3, base - tall, 2.7, tall)} fill={SPINES[(i * 3 + row * 2) % SPINES.length]} strokeOpacity="0.7" />;
          })}
        </g>
      );
    })}
    {/* The bay */}
    <path d="M38 34H91V98H38Z" fill={LINEN} strokeWidth="0.5" />
    {[40, 57, 74].map((x) => (
      <g key={x} strokeWidth="0.45">
        <path d={rect(x, 37, 15, 58)} fill={GLASS} />
        <path d={`M${x} 88C${x + 4} 80 ${x + 8} 88 ${x + 15} 82V95H${x}Z`} fill={LEAF} fillOpacity="0.55" stroke="none" />
        <path d={`M${x} 54H${x + 15}M${x + 7.5} 54V95`} strokeWidth="0.6" />
      </g>
    ))}
    <path d="M36 101H93V120H36Z" fill={LINEN} strokeWidth="0.5" />
    <path d="M39 106H54V117H39ZM57 106H72V117H57ZM75 106H90V117H75Z" strokeOpacity="0.4" strokeWidth="0.35" />
    <path d="M35.5 97.5H93.5V102H35.5Z" fill={SAGE} strokeWidth="0.5" />
    <g strokeWidth="0.45">
      <path d={pillow(39, 86.5, 12, 11) + pillow(78, 86.5, 12, 11)} fill={SLATE} />
      <path d={pillow(48, 88, 11, 9.5)} fill="#e6cdb8" />
      <path d={pillow(69, 88, 11, 9.5)} fill={WINE} />
    </g>
    <path d="M82 4.8V14" strokeWidth="0.45" />
    <path d="M76 22Q76 14 82 14Q88 14 88 22Z" fill={LINEN} strokeWidth="0.5" />
    <Light x={82} y={24} r={24} />
  </>
);

/** Any other room: a window, a bed, a lamp. */
const Plain = () => (
  <>
    <Shell w={111} h={120} />
    <Glazed x={12} y={40} w={26} h={50} rows={2} />
    <path d="M5 35.5H45" strokeWidth="1" />
    <Curtain x={6} y={36} w={11} h={83} tied={false} />
    <Curtain x={44} y={36} w={11} h={83} flip tied={false} />
    <Bedside x={47} floor={120} />
    <Bed x={65} w={41} floor={120} head={44} />
  </>
);

/** Every drawing with its size and the place its name is written. */
/** `above` is the strip between the drawing and the ceiling of the floor it stands on. */
type Interior = { w: number; h: number; above?: number; name: { x: number; y: number }; Draw: () => React.ReactNode };
const INTERIORS: Record<string, Interior> = {
  "il-giardino": { w: 111, h: 120, above: 3, name: { x: 6, y: 12 }, Draw: Garden },
  "piano-nobile": { w: 265, h: 131, above: 2, name: { x: 74, y: 13 }, Draw: Nobile },
  "la-loggia": { w: 265, h: 122, name: { x: 7, y: 10 }, Draw: Loggia },
  altana: { w: 172, h: 93, name: { x: 7, y: 10 }, Draw: Altana },
  hall: { w: 56, h: 120, above: 3, name: { x: 6, y: 12 }, Draw: Hall },
  salon: { w: 94, h: 120, above: 3, name: { x: 6, y: 12 }, Draw: Salon },
};
const PLAIN: Interior = { w: 111, h: 120, above: 3, name: { x: 6, y: 12 }, Draw: Plain };

export const interiorOf = (id: string) => INTERIORS[id] ?? PLAIN;

export function RoomInterior({ id }: { id: string }) {
  const { w, h, above = 0, Draw } = interiorOf(id);
  return (
    <svg viewBox={`0 ${-above} ${w} ${h + above}`} preserveAspectRatio="xMidYMax slice" fill="none" stroke={INK} strokeLinecap="round" strokeLinejoin="round" className="casa-interior" aria-hidden="true">
      <rect y={-above} width={w} height={h + above} fill={PLASTER} stroke="none" />
      <Draw />
    </svg>
  );
}
