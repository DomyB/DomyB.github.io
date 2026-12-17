/* =============================================================================
   The house: one address, its shared rooms, the story the site tells and the
   places around it.

   What is confirmed: El-Even is a single house in Rome and all of its rooms
   are inside it (owner, 17 Dec 2026). What is NOT confirmed: the address, the
   look of the house, its shared rooms and everything in `story`. Those are
   SAMPLE CONTENT, written and illustrated with stock photographs so the site
   can be shown. They are only published when sample content is switched on
   (DEMO_MODE=1 or SHOW_PLACEHOLDER_UNITS=1); otherwise the site falls back to
   the confirmed facts in content/property.ts.

   The places in `nearby` are real and their coordinates are real; distances
   are worked out from the sample address, so they change with it.
   ============================================================================= */

import type { Formatters } from "@/i18n/format";
import { placeholdersVisible } from "./units";

export type HouseImage = { src: string; alt: string; width: number; height: number; focus?: string };

const photo = (file: string, alt: string, width: number, height: number, focus?: string): HouseImage => ({
  src: `/photos/sample/${file}.jpg`,
  alt,
  width,
  height,
  focus,
});

export type Place = { name: string; kind: string; lat: number; lon: number; note: string };

export const house = {
  verified: false,
  name: "Casa El-Even",
  /** Sample address. Replace with the real one, and its coordinates, before launch. */
  address: { street: "Viale Parioli", postcode: "00197", city: "Roma", neighbourhood: "Parioli", lat: 41.9289, lon: 12.4907 },

  images: {
    opening: photo("hero-rome-dusk", "Rome at dusk: the dome of St Peter’s above the Tiber and its bridges", 2400, 1590, "50% 45%"),
    facade: photo("house-facade", "A pale three-storey house with wooden shutters, a balcony and a carved doorway", 1600, 2400, "50% 62%"),
    key: photo("a-door", "A hand turning a long iron key in a dark wooden door", 2400, 1600, "60% 50%"),
    hall: photo("house-hall", "Tall doors standing open on a line of rooms, with long curtains and a parquet floor", 1601, 2400, "50% 55%"),
    salon: photo("house-salon", "A window seat with cushions in a bay of three tall windows", 2400, 1600),
    table: photo("c-dining", "A long table with green velvet chairs under a round mirror", 2400, 1350),
    library: photo("house-library", "Old leather-bound books on a wooden shelf", 2400, 1602),
    street: photo("house-street", "Shuttered windows on ochre and terracotta houses along a Roman street", 2400, 1600),
    lane: photo("house-lane", "A narrow Roman street between tall ochre houses", 1600, 2400),
    villa: photo("countryside-hills", "A farmhouse among cypress trees on a hill at sunrise", 2400, 3600, "50% 70%"),
  },

  /** The story the home page tells, in the order a stay happens. */
  story: {
    prologue:
      "There is a house in Rome with only a handful of rooms. No lobby, no numbered corridors: a front door, a staircase, and someone who knows your name before you ring the bell.",
    door: {
      title: ["Every stay begins", "with a key"],
      body: [
        "You arrive from the street the way a guest of the family would: through the old door, into the cool of the hall, your bags already on their way upstairs.",
        "From that moment a dedicated team looks after the stay, so that a room in someone else’s city starts to feel like your own.",
      ],
    },
    rooms: {
      body: "One on each floor, from the garden to the roof. Each has its own character, its own light, and one thing you will not find in the others.",
    },
    day: [
      {
        time: "08:00",
        title: "Morning",
        body: "Light through the shutters, linen you have no reason to leave, and the first coffee of the day made the way the city drinks it: short, hot and unhurried.",
        image: photo("day-espresso", "An espresso in a brown cup on a marble table", 2400, 1670),
      },
      {
        time: "11:00",
        title: "The city on foot",
        body: "Leave the map in the room. The streets around the house are for walking: ochre walls, open shutters, a park at the end of the road and the centre a short ride beyond it.",
        image: photo("house-lane", "A narrow Roman street between tall ochre houses", 1600, 2400),
      },
      {
        time: "18:30",
        title: "The golden hour",
        body: "Rome turns the colour of apricots for an hour each evening. It is the right time to come back, open something cold and do very little on purpose.",
        image: photo("day-aperitivo", "Three glasses of amber wine in low evening sun", 1600, 2400, "50% 80%"),
      },
      {
        time: "23:00",
        title: "The house at night",
        body: "The street goes quiet. The key is still in your pocket, the hall light is on, and the house is yours until morning.",
        image: photo("rome-skyline", "Rooftops and church domes of Rome under a soft evening sky", 2400, 1600),
      },
    ],
    shared: [
      { name: "The salon", body: "A window seat, a wall of books and nobody asking you to leave.", image: "salon" as const },
      { name: "The long table", body: "Where mornings start and, some evenings, a bottle is opened.", image: "table" as const },
      { name: "The hall", body: "Tall doors, old parquet, and the staircase to every room.", image: "hall" as const },
    ],
  },

  /** Real places around the sample address. */
  nearby: [
    { name: "Villa Borghese", kind: "Park", lat: 41.9142, lon: 12.4853, note: "Rome’s great garden: umbrella pines, a lake and the Pincio terrace." },
    { name: "Galleria Borghese", kind: "Museum", lat: 41.9142, lon: 12.4921, note: "Bernini and Caravaggio, by timed ticket. Book ahead." },
    { name: "Villa Ada", kind: "Park", lat: 41.9325, lon: 12.5021, note: "Wilder and quieter than Borghese; where the neighbourhood runs." },
    { name: "Auditorium Parco della Musica", kind: "Music", lat: 41.929, lon: 12.4746, note: "Renzo Piano’s three concert halls." },
    { name: "MAXXI", kind: "Museum", lat: 41.9287, lon: 12.4669, note: "Zaha Hadid’s museum of twenty-first-century art." },
    { name: "Galleria Nazionale d’Arte Moderna", kind: "Museum", lat: 41.9169, lon: 12.4822, note: "Modern Italian painting on the edge of the park." },
    { name: "Piazza del Popolo", kind: "Historic centre", lat: 41.9107, lon: 12.4763, note: "The northern gate of the old city, where the centre begins." },
    { name: "Spanish Steps", kind: "Historic centre", lat: 41.906, lon: 12.4828, note: "Piazza di Spagna and the streets of the Tridente." },
    { name: "Trevi Fountain", kind: "Historic centre", lat: 41.9009, lon: 12.4833, note: "Best seen early in the morning or late at night." },
    { name: "Roma Termini", kind: "Station", lat: 41.901, lon: 12.5018, note: "Main railway station, with the airport express." },
  ] satisfies Place[],
};

export type House = typeof house;

/** The house as the public site may show it: null until it is confirmed or sample content is switched on. */
export function publicHouse(): House | null {
  return house.verified || placeholdersVisible() ? house : null;
}

/** Straight-line distance in kilometres. */
export function distanceKm(a: { lat: number; lon: number }, b: { lat: number; lon: number }): number {
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

/** "300 m", "1.7 km". Given the reader's formatters, the decimal is written their way ("1,7 km"). */
export function formatDistance(km: number, f?: Pick<Formatters, "number">): string {
  if (km < 1) return `${Math.round(km * 10) * 100} m`;
  return `${f ? f.number(km, 1) : km.toFixed(1)} km`;
}

/** Nearby places with their distance from the house, nearest first. */
export function nearbyPlaces(h: House): (Place & { km: number })[] {
  return h.nearby.map((p) => ({ ...p, km: distanceKm(h.address, p) })).sort((a, b) => a.km - b.km);
}
