/* =============================================================================
   The apartment catalogue. Update apartments here, in one place.

   IMPORTANT: el-even.com does not yet list any apartment. Every entry below
   has `verified: false` and is a DEVELOPMENT PLACEHOLDER, there so the site,
   the booking flow and the back office can be built and tested. Placeholder
   units are hidden from the public site unless SHOW_PLACEHOLDER_UNITS=1, and
   are always labelled as placeholders when shown.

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
  /** True for generated "photography pending" frames. */
  placeholder?: boolean;
};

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
  stepInside: StepInside | null;
  /** Defaults used when the unit is first created in the database. */
  defaults: { maxGuests: number; minNights: number };
};

function placeholderUnit(letter: "a" | "b" | "c", tone: string): UnitContent {
  const upper = letter.toUpperCase();
  const img = (role: FrameRole, label: string): UnitImage => ({
    src: `/placeholders/${tone}-${role}.svg`,
    alt: `Placeholder frame: ${label} photograph of Apartment ${upper} still to be supplied`,
    role,
    width: 1600,
    height: 1000,
    placeholder: true,
  });
  return {
    slug: `apartment-${letter}`,
    name: `Apartment ${upper}`,
    verified: false,
    kind: "apartment",
    summary: "Placeholder entry. Name, description and details to be supplied by the property.",
    description: [
      "This is a development placeholder standing in for one of El-Even’s apartments in Rome. The property has not yet published its individual apartments, so nothing on this page describes a real unit.",
      "When the real apartment is added to the catalogue, its confirmed description, specifications, amenities and photography appear here.",
    ],
    specs: {
      sizeSqm: null,
      sleeps: null,
      bedrooms: null,
      bathrooms: null,
      beds: null,
      view: null,
      neighbourhood: null,
      floor: null,
    },
    amenities: [],
    images: [img("doorway", "doorway"), img("interior", "interior"), img("feature", "defining feature")],
    stepInside: {
      endsOn: "feature",
      frames: [
        { image: 0, caption: "At the door" },
        { image: 1, caption: "A few steps inside" },
        { image: 2, caption: "What the apartment is known for" },
      ],
    },
    defaults: { maxGuests: 2, minNights: 1 },
  };
}

export const unitCatalogue: UnitContent[] = [
  placeholderUnit("a", "travertine"),
  placeholderUnit("b", "terracotta"),
  placeholderUnit("c", "pine"),
];

/** Placeholder units are shown only when explicitly switched on. */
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
