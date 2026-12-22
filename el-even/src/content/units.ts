/* =============================================================================
   The rooms of the house. Update rooms here, in one place.

   El-Even is one house in Rome and every room is inside it (confirmed by the
   owner on 17 Dec 2026). The house itself, its address and its shared rooms
   are described in content/house.ts.

   IMPORTANT: the owner has not yet supplied the rooms. Every entry below has
   `verified: false` and is SAMPLE CONTENT: invented names, details and floors,
   illustrated with stock photographs (see public/photos/sample/CREDITS.md).
   It exists so the site can be shown and tested. Sample rooms are hidden from
   the public site unless DEMO_MODE=1 or SHOW_PLACEHOLDER_UNITS=1, and every
   page that shows them says that they are samples.

   To add a real room: copy an entry, fill in confirmed facts only (leave
   unknown specs as null, they are simply not displayed), add its photographs
   under public/photos/<slug>/, and set `verified: true`. Rates and whether a
   room can be booked are operational data, edited in Staff → Rooms & rates.
   ============================================================================= */

import { demoMode } from "../lib/demo";

export type FrameRole = "doorway" | "interior" | "feature" | "view" | "detail";

export type UnitImage = {
  src: string;
  alt: string;
  role: FrameRole;
  width: number;
  height: number;
  /** Where the subject sits, as a CSS object-position, for crops. */
  focus?: string;
  /** True for anything that is not a photograph of the real room. */
  placeholder?: boolean;
};

export type StepInside = {
  /** Indexes into `images`, in walking order: doorway first, the room's real view or defining feature last. */
  frames: { image: number; caption: string }[];
  /** What the sequence ends on. A room without a view ends on its strongest real feature. */
  endsOn: "view" | "feature";
  /** Optional real walk-in footage (mp4). When present it plays before settling on the last frame. */
  video?: { src: string; poster: string };
};

export type UnitContent = {
  slug: string;
  name: string;
  verified: boolean;
  kind: "room";
  /** Roman numeral shown beside the name: the order of the rooms going up the house. */
  numeral: string;
  /** Storey, counted from the ground (0). Lights the right windows in the drawing of the house. */
  level: number;
  /** Two or three words of character, for cards. */
  mood: string;
  /** One line for cards. */
  summary: string;
  description: string[];
  specs: {
    sizeSqm: number | null;
    sleeps: number | null;
    bedrooms: number | null;
    bathrooms: number | null;
    beds: string | null;
    view: string | null;
    floor: string | null;
  };
  /** Features of this room only. What the whole house shares lives in content/house.ts. */
  amenities: string[];
  images: UnitImage[];
  /** Index into `images` of the picture used on cards and at the top of the page. */
  cover: number;
  stepInside: StepInside | null;
  /** The visit from the drawing of the house: the photographs in the order you look around, each with one line of the story. */
  tour: { image: number; line: string }[];
  /** Defaults used when the unit is first created in the database. */
  defaults: { maxGuests: number; minNights: number };
};

const sample = (file: string, alt: string, role: FrameRole, width: number, height: number, focus?: string): UnitImage => ({
  src: `/photos/sample/${file}.jpg`,
  alt,
  role,
  width,
  height,
  focus,
  placeholder: true,
});

export const unitCatalogue: UnitContent[] = [
  {
    slug: "il-giardino",
    name: "Il Giardino",
    verified: false,
    kind: "room",
    numeral: "I",
    level: 0,
    mood: "Green, quiet, ground floor",
    summary: "The ground-floor room, reached through its own door from the garden court. The quietest corner of the house.",
    description: [
      "Behind the old wooden door at the end of the garden court: a bright, simple room with a walnut bed, white linen and a window full of leaves.",
      "The bathroom is the surprise, still tiled in its original sage green. Mornings here begin with the garden rather than the street.",
    ],
    specs: {
      sizeSqm: 24,
      sleeps: 2,
      bedrooms: 1,
      bathrooms: 1,
      beds: "Queen bed",
      view: "The garden court",
      floor: "Ground floor, own entrance",
    },
    amenities: ["Own door from the garden", "Air conditioning", "Fast Wi-Fi", "Espresso machine", "Writing table", "Walk-in shower", "Linen and towels", "Daily housekeeping"],
    images: [
      sample("g-bedroom", "A bright bedroom corner: white linen, a copper lamp and a tall window with pale curtains", "interior", 2400, 1600, "60% 60%"),
      sample("g-door", "An old wooden door with a wreath, set in a wall overgrown with leaves", "doorway", 1600, 2400, "50% 55%"),
      sample("g-bedside", "A walnut headboard and a round bedside table with a copper lamp", "detail", 2400, 1600),
      sample("g-book", "Reading glasses on an open book, left on a white bedspread", "detail", 2400, 1600),
      sample("g-bath", "A bathroom tiled in sage green, with a silk robe hanging on the door", "feature", 2400, 1562),
    ],
    cover: 0,
    stepInside: {
      endsOn: "feature",
      frames: [
        { image: 1, caption: "Through the garden door" },
        { image: 0, caption: "Into the morning light" },
        { image: 4, caption: "The green bathroom" },
      ],
    },
    tour: [
      { image: 0, line: "Morning comes in from the garden here, not from the street." },
      { image: 2, line: "A walnut bed, white linen, a lamp left on for you." },
      { image: 3, line: "The quietest corner of the house: the right place to finish the book." },
      { image: 4, line: "And the surprise: the bathroom, still in its original sage green." },
    ],
    defaults: { maxGuests: 2, minNights: 1 },
  },
  {
    slug: "piano-nobile",
    name: "Piano Nobile",
    verified: false,
    kind: "room",
    numeral: "II",
    level: 1,
    mood: "The grand room, with the balcony",
    summary: "The principal room of the house, on the first floor: high ceilings, full-length curtains and the balcony above the front door.",
    description: [
      "The room the house was built around. Tall windows dressed in heavy curtains, a tufted sofa at the foot of the bed, and its own sitting room next door.",
      "Open the shutters and you are standing over the street, level with the palazzo opposite. It suits a couple who want space, or a small family.",
    ],
    specs: {
      sizeSqm: 46,
      sleeps: 4,
      bedrooms: 1,
      bathrooms: 1,
      beds: "King bed, double sofa bed",
      view: "The street, from the balcony",
      floor: "First floor",
    },
    amenities: ["Balcony over the street", "Separate sitting room", "Air conditioning", "Fast Wi-Fi", "Espresso machine", "Bath with brass taps", "Linen and towels", "Daily housekeeping"],
    images: [
      sample("a-bedroom", "Bedroom with a tufted sofa at the foot of the bed and full-height curtains", "interior", 2400, 1800),
      sample("a-door", "A hand turning a long iron key in a dark wooden door", "doorway", 2400, 1600, "60% 50%"),
      sample("a-living", "Sitting room with a red armchair and a large window onto an ochre palazzo", "detail", 2400, 1600),
      sample("a-bath", "Aged brass tap over a white bathtub", "detail", 2400, 1600),
      sample("house-street", "Shuttered windows on ochre and terracotta houses along a Roman street", "view", 2400, 1600),
    ],
    cover: 0,
    stepInside: {
      endsOn: "view",
      frames: [
        { image: 1, caption: "The key turns" },
        { image: 0, caption: "A few steps into the room" },
        { image: 4, caption: "And from the balcony, the street" },
      ],
    },
    tour: [
      { image: 0, line: "The room the house was built around: high ceilings, curtains to the floor." },
      { image: 2, line: "Next door, a sitting room that is only yours." },
      { image: 3, line: "Run the bath. These brass taps have seen longer days than this one." },
      { image: 4, line: "Then open the shutters: from the balcony, the whole street is below you." },
    ],
    defaults: { maxGuests: 4, minNights: 1 },
  },
  {
    slug: "la-loggia",
    name: "La Loggia",
    verified: false,
    kind: "room",
    numeral: "III",
    level: 2,
    mood: "Dark wood, stone bath",
    summary: "On the second floor, behind dark shutters: a room for long sleeps, with a deep stone bath to end the day in.",
    description: [
      "A calm room high on the second floor: a panelled headboard, brass lamps, and shutters that close the afternoon out completely.",
      "A small sitting corner in pale linen looks onto the street. The freestanding stone bath is the reason guests ask for this room by name.",
    ],
    specs: {
      sizeSqm: 32,
      sleeps: 3,
      bedrooms: 1,
      bathrooms: 1,
      beds: "King bed, single day bed",
      view: null,
      floor: "Second floor",
    },
    amenities: ["Freestanding stone bath", "Sitting corner", "Air conditioning", "Fast Wi-Fi", "Espresso machine", "Blackout shutters", "Linen and towels", "Daily housekeeping"],
    images: [
      sample("b-bedroom", "Bedroom with a panelled headboard, brass wall lights and dark shutters", "interior", 2400, 1800),
      sample("b-door", "Wrought-iron handle on an old studded door", "doorway", 2400, 1600),
      sample("b-living", "Pale linen sofa with a knitted throw, framed prints and wooden side tables", "detail", 2400, 3600, "50% 70%"),
      sample("b-dining", "White table and chairs beside a window with sheer curtains", "detail", 2400, 3600, "50% 60%"),
      sample("b-bath", "Freestanding stone bath beside a palm in a walled bathroom", "feature", 2400, 1600),
    ],
    cover: 0,
    stepInside: {
      endsOn: "feature",
      frames: [
        { image: 1, caption: "At the door" },
        { image: 0, caption: "Shutters half closed" },
        { image: 4, caption: "The stone bath" },
      ],
    },
    tour: [
      { image: 0, line: "Dark wood, brass lamps. Close the shutters and the afternoon stays outside." },
      { image: 2, line: "A corner in pale linen, for the hour when nobody is looking for you." },
      { image: 3, line: "A table by the window, for two coffees and no plans." },
      { image: 4, line: "And this is why guests ask for the room by name: the stone bath." },
    ],
    defaults: { maxGuests: 3, minNights: 1 },
  },
  {
    slug: "altana",
    name: "L’Altana",
    verified: false,
    kind: "room",
    numeral: "IV",
    level: 3,
    mood: "Under the roof, above the city",
    summary: "The room under the roof, with a terrace of its own that looks across the city to the dome of St Peter’s.",
    description: [
      "At the top of the stairs: a low bed in white linen, warm neutrals, and a small sitting room lit by rattan lamps.",
      "The terrace is the reason to climb. At first light the dome of St Peter’s stands clear above the roofs.",
    ],
    specs: {
      sizeSqm: 34,
      sleeps: 2,
      bedrooms: 1,
      bathrooms: 1,
      beds: "King bed",
      view: "The city and St Peter’s, from the terrace",
      floor: "Top floor",
    },
    amenities: ["Private roof terrace", "Sitting room", "Air conditioning", "Fast Wi-Fi", "Espresso machine", "Rain shower", "Linen and towels", "Daily housekeeping"],
    images: [
      sample("c-bedroom", "Low bed with white linen on a pale wooden frame", "interior", 2400, 1600),
      sample("c-door", "Lantern above a shuttered doorway in a pale pink wall", "doorway", 2400, 3201, "50% 55%"),
      sample("c-living", "Sitting room in warm neutrals with rattan pendant lamps and a grey sofa", "detail", 2400, 2400, "50% 65%"),
      sample("rome-skyline", "Rooftops and church domes of Rome under a soft evening sky", "view", 2400, 1600),
      sample("c-view", "The dome of St Peter’s at sunrise, seen past carved stone figures", "view", 2400, 1596),
    ],
    cover: 0,
    stepInside: {
      endsOn: "view",
      frames: [
        { image: 1, caption: "Under the lantern" },
        { image: 0, caption: "Up into the room" },
        { image: 4, caption: "Out onto the terrace" },
      ],
    },
    tour: [
      { image: 0, line: "At the top of the stairs, a low bed and warm, pale colours." },
      { image: 2, line: "Rattan lamps, a sofa, the city gone quiet below." },
      { image: 3, line: "Open the door to the terrace: the roofs of Rome, all at once." },
      { image: 4, line: "At first light, the dome of St Peter’s stands clear above them." },
    ],
    defaults: { maxGuests: 2, minNights: 1 },
  },
];

/** Sample rooms are shown only when explicitly switched on. */
export function placeholdersVisible(): boolean {
  return process.env.SHOW_PLACEHOLDER_UNITS === "1" || demoMode();
}

/** Units the public site may show. */
export function publicUnits(): UnitContent[] {
  return unitCatalogue.filter((u) => u.verified || placeholdersVisible());
}

export function findUnit(slug: string): UnitContent | undefined {
  return unitCatalogue.find((u) => u.slug === slug);
}

export function findPublicUnit(slug: string): UnitContent | undefined {
  return publicUnits().find((u) => u.slug === slug);
}

/** Spec rows in a fixed order so rooms compare line by line. Null facts are omitted. */
export function specRows(unit: UnitContent, maxGuests?: number): { label: string; value: string }[] {
  const s = unit.specs;
  const rows: { label: string; value: string | null }[] = [
    { label: "Size", value: s.sizeSqm ? `${s.sizeSqm} sqm` : null },
    { label: "Sleeps", value: s.sleeps ? String(s.sleeps) : maxGuests && unit.verified ? String(maxGuests) : null },
    { label: "Bedrooms", value: s.bedrooms != null ? String(s.bedrooms) : null },
    { label: "Beds", value: s.beds },
    { label: "Bathrooms", value: s.bathrooms != null ? String(s.bathrooms) : null },
    { label: "View", value: s.view },
    { label: "Floor", value: s.floor },
  ];
  return rows.filter((r): r is { label: string; value: string } => r.value !== null);
}

/** The rooms either side of this one, going round the house, for "next door" links. */
export function neighbours(slug: string): { previous: UnitContent; next: UnitContent } | null {
  const list = publicUnits();
  const i = list.findIndex((u) => u.slug === slug);
  if (i < 0 || list.length < 2) return null;
  return { previous: list[(i - 1 + list.length) % list.length], next: list[(i + 1) % list.length] };
}
