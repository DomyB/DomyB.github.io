/* "The House" page (/about). Headings mark their italic accent with <accent>…</accent>. */

export const about = {
  metaTitle: "The House",
  metaDescription: "El-Even: one house in Rome, a handful of rooms and Italian authenticity with style. A villa in the Roman countryside is on its way.",
  hero: {
    eyebrow: "The house",
    line1: "Italian authenticity",
    line2: "<accent>with style</accent>",
    fallbackImageAlt: "Sculptures and travertine facade of the Trevi Fountain in Rome at night",
  },
  idea: "The idea",
  house: {
    place: "{place}, Rome",
    title: "One front door, <accent>one staircase</accent>",
    /** {count} is a room count in words (home.roomNumbers), lower-cased. */
    inside: {
      one: "The house stands on {street}. Inside there is one room, each on its own floor, and between them the rooms that everyone shares.",
      other: "The house stands on {street}. Inside there are {count} rooms, each on its own floor, and between them the rooms that everyone shares.",
    },
    seeRooms: "See the rooms",
    whereItIs: "Where it is",
  },
  shared: {
    eyebrow: "Under one roof",
    title: "The rooms <accent>between</accent> the rooms",
  },
  promise: {
    title: "What El-Even <accent>promises</accent>",
  },
  villa: {
    eyebrow: "Coming soon",
    alsoPlanned: "Also planned",
    noDate: "An opening date has not been announced. The villa cannot be booked yet.",
  },
  sample: "That El-Even is one house in Rome is confirmed. The address, the description of the house and its photographs on this page are samples for demonstration.",
};

export type AboutMessages = typeof about;
