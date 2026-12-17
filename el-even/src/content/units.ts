/* =============================================================================
   The apartment catalogue. Update apartments here, in one place.

   IMPORTANT: el-even.com does not yet list any apartment. Every entry below
   has `verified: false` and is SAMPLE CONTENT: invented names, details and
   locations, illustrated with stock photographs (see public/photos/sample/
   CREDITS.md). It exists so the site can be shown and tested before the real
   apartments are supplied. Sample units are hidden from the public site unless
   DEMO_MODE=1 or SHOW_PLACEHOLDER_UNITS=1, and every page that shows them says
   that they are samples.

   To add a real apartment: copy an entry, fill in confirmed facts only (leave
   unknown specs as null, they are simply not displayed), add its photographs
   under public/photos/<slug>/, and set `verified: true`. Rates and whether a
   unit can be booked are operational data, edited in Staff → Apartments & rates.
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
  /** True for anything that is not a photograph of the real apartment. */
  placeholder?: boolean;
};

export type UnitLocation = { neighbourhood: string; address: string; lat: number; lon: number };

export type StepInside = {
  /** Indexes into `images`, in walking order: doorway first, the room's real view or defining feature last. */
  frames: { image: number; caption: string }[];
  /** What the sequence ends on. A unit without a view ends on its strongest real feature. */
  endsOn: "view" | "feature";
  /** Optional real walk-in footage (mp4). When present it plays before settling on the last frame. */
  video?: { src: string; poster: string };
};

export type UnitContent = {
  slug: string;
  name: string;
  verified: boolean;
  kind: "apartment";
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
    neighbourhood: string | null;
    floor: string | null;
  };
  /** Features of this unit only. Property-wide services live in content/property.ts. */
  amenities: string[];
  images: UnitImage[];
  /** Index into `images` of the picture used on cards and at the top of the page. */
  cover: number;
  stepInside: StepInside | null;
  /** Shown with a map. Null until the property confirms a guest-facing address. */
  location: UnitLocation | null;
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
    slug: "apartment-a",
    name: "Casa Trevi",
    verified: false,
    kind: "apartment",
    summary: "One bedroom above the lanes of the historic centre, with the rooftops and domes of Rome beyond the windows.",
    description: [
      "A bright apartment on an upper floor in the heart of the historic centre: tall windows, a living room that opens to the kitchen, and a bedroom dressed in heavy linen and quiet colours.",
      "The fountain is a short walk through the lanes; the evening light on the domes is the view to come home to.",
    ],
    specs: {
      sizeSqm: 68,
      sleeps: 4,
      bedrooms: 1,
      bathrooms: 1,
      beds: "King bed, double sofa bed",
      view: "Rooftops and domes",
      neighbourhood: "Trevi, historic centre",
      floor: "Third, with lift",
    },
    amenities: ["Air conditioning", "Fast Wi-Fi", "Fully equipped kitchen", "Espresso machine", "Washing machine", "Smart TV", "Rain shower", "Linen and towels"],
    images: [
      sample("a-living", "Living room with a dining table, a red armchair and a large window onto an ochre palazzo", "interior", 2400, 1600),
      sample("a-door", "A hand turning a long iron key in a dark wooden door", "doorway", 2400, 1600, "60% 50%"),
      sample("a-bedroom", "Bedroom with a tufted sofa at the foot of the bed and full-height curtains", "detail", 2400, 1800),
      sample("a-bath", "Aged brass tap over a white bathtub", "detail", 2400, 1600),
      sample("rome-skyline", "Rooftops and church domes of Rome under a soft evening sky", "view", 2400, 1600),
    ],
    cover: 0,
    stepInside: {
      endsOn: "view",
      frames: [
        { image: 1, caption: "The key turns" },
        { image: 0, caption: "A few steps into the living room" },
        { image: 4, caption: "And beyond the window, Rome" },
      ],
    },
    location: { neighbourhood: "Trevi, historic centre", address: "Via della Stamperia, 00187 Roma", lat: 41.9011, lon: 12.4838 },
    defaults: { maxGuests: 4, minNights: 1 },
  },
  {
    slug: "apartment-b",
    name: "Casa Parioli",
    verified: false,
    kind: "apartment",
    summary: "Two bedrooms on a quiet, tree-lined street in Parioli, with a deep stone bath to end the day in.",
    description: [
      "A generous apartment in residential Parioli: a calm living room in pale linen, a dining corner by the window and two bedrooms set well apart, each with its own bathroom.",
      "It suits a family or two couples. The principal bathroom, with its freestanding stone bath, is the room guests talk about.",
    ],
    specs: {
      sizeSqm: 95,
      sleeps: 4,
      bedrooms: 2,
      bathrooms: 2,
      beds: "King bed, two singles or a double",
      view: null,
      neighbourhood: "Parioli",
      floor: "Second, with lift",
    },
    amenities: ["Air conditioning", "Fast Wi-Fi", "Fully equipped kitchen", "Dining table for six", "Freestanding bath", "Washing machine and dryer", "Smart TV", "Linen and towels"],
    images: [
      sample("b-living", "Pale linen sofa with a knitted throw, framed prints and wooden side tables", "interior", 2400, 3600, "50% 70%"),
      sample("b-door", "Wrought-iron handle on an old studded door", "doorway", 2400, 1600),
      sample("b-bedroom", "Bedroom with a panelled headboard, brass wall lights and dark shutters", "detail", 2400, 1800),
      sample("b-dining", "White table and chairs beside a window with sheer curtains", "detail", 2400, 3600, "50% 60%"),
      sample("b-bath", "Freestanding stone bath beside a palm in a walled bathroom", "feature", 2400, 1600),
    ],
    cover: 0,
    stepInside: {
      endsOn: "feature",
      frames: [
        { image: 1, caption: "At the door" },
        { image: 0, caption: "Into the living room" },
        { image: 4, caption: "The stone bath" },
      ],
    },
    location: { neighbourhood: "Parioli", address: "Viale Parioli, 00197 Roma", lat: 41.9289, lon: 12.4907 },
    defaults: { maxGuests: 4, minNights: 1 },
  },
  {
    slug: "apartment-c",
    name: "Attico Salaria",
    verified: false,
    kind: "apartment",
    summary: "A top-floor apartment near Villa Borghese with a terrace that looks across the city to St Peter’s.",
    description: [
      "On the top floor of a 1920s building near Villa Borghese: a living room in warm neutrals, a dining room for long evenings and a bedroom kept deliberately simple.",
      "The terrace is the reason to choose it. At first light the dome of St Peter’s stands clear above the roofs.",
    ],
    specs: {
      sizeSqm: 80,
      sleeps: 4,
      bedrooms: 1,
      bathrooms: 2,
      beds: "King bed, double sofa bed",
      view: "The city and St Peter’s, from the terrace",
      neighbourhood: "Salario, near Villa Borghese",
      floor: "Top floor, with lift",
    },
    amenities: ["Private terrace", "Air conditioning", "Fast Wi-Fi", "Fully equipped kitchen", "Dining table for six", "Washing machine", "Smart TV", "Linen and towels"],
    images: [
      sample("c-living", "Living room in warm neutrals with rattan pendant lamps and a grey sofa", "interior", 2400, 2400, "50% 65%"),
      sample("c-door", "Lantern above a shuttered doorway in a pale pink façade", "doorway", 2400, 3201, "50% 55%"),
      sample("c-bedroom", "Low bed with white linen on a pale wooden frame", "detail", 2400, 1600),
      sample("c-dining", "Dining table with green velvet chairs under a round mirror", "detail", 2400, 1350),
      sample("c-view", "The dome of St Peter’s at sunrise, seen past carved stone figures", "view", 2400, 1596),
    ],
    cover: 0,
    stepInside: {
      endsOn: "view",
      frames: [
        { image: 1, caption: "Under the lantern" },
        { image: 0, caption: "Into the living room" },
        { image: 4, caption: "Out onto the terrace" },
      ],
    },
    location: { neighbourhood: "Salario, near Villa Borghese", address: "Via Salaria, 00198 Roma", lat: 41.9152, lon: 12.4972 },
    defaults: { maxGuests: 4, minNights: 1 },
  },
];

/** Sample units are shown only when explicitly switched on. */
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

/** Spec rows in a fixed order so apartments compare line by line. Null facts are omitted. */
export function specRows(unit: UnitContent, maxGuests?: number): { label: string; value: string }[] {
  const s = unit.specs;
  const rows: { label: string; value: string | null }[] = [
    { label: "Size", value: s.sizeSqm ? `${s.sizeSqm} sqm` : null },
    { label: "Sleeps", value: s.sleeps ? String(s.sleeps) : maxGuests && unit.verified ? String(maxGuests) : null },
    { label: "Bedrooms", value: s.bedrooms != null ? String(s.bedrooms) : null },
    { label: "Beds", value: s.beds },
    { label: "Bathrooms", value: s.bathrooms != null ? String(s.bathrooms) : null },
    { label: "View", value: s.view },
    { label: "Neighbourhood", value: s.neighbourhood },
    { label: "Floor", value: s.floor },
  ];
  return rows.filter((r): r is { label: string; value: string } => r.value !== null);
}
