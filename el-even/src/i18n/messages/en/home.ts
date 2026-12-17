/* The home page: the story of a stay, told in chapters. Headings mark their
   italic accent with <accent>…</accent>, so each language chooses where it falls. */

export const home = {
  /** Room counts written as words, capitalised, from zero to twelve: "Four rooms". Agree with "room".
      Lower-cased where they fall mid-sentence; beyond the list, digits are used. */
  roomNumbers: ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"],
  /** Chapter names, shown in the side index and above each chapter. */
  chapters: {
    door: "The door",
    house: "The house",
    rooms: "The rooms",
    day: "A day here",
    streets: "The streets",
    next: "What comes next",
  },
  hero: {
    eyebrow: "A house in Rome",
    line1: "Unusual hospitality",
    line2: "in <accent>Rome</accent>",
    /** {count} is a number word from roomNumbers, lower-cased. */
    lead: { one: "One house, one room, and a story that begins at the door.", other: "One house, {count} rooms, and a story that begins at the door." },
    cue: "The story",
    fallbackImageAlt: "The Trevi Fountain in Rome, lit at night",
  },
  book: {
    heading: "Reserve your stay",
    direct: "Booked directly with the house",
  },
  prologue: "Prologue",
  door: {
    storyLink: "The story of the house",
  },
  house: {
    title: "A home, <accent>not</accent> a hotel",
    lead: "Between the front door and your own there is a house to use as you please: rooms to read in, a table to linger at, a staircase worn by a century of feet.",
    rowLabel: "Rooms of the house, scroll sideways",
    ownDoor: "And then, your own door.",
  },
  rooms: {
    /** {count} is a number word from roomNumbers. */
    title: { one: "One room, <accent>one of a kind</accent>", other: "{count} rooms, <accent>no two alike</accent>" },
    /** {body} is the house's own paragraph about its rooms. */
    lead: "{body} Choose a floor on the drawing, or a name.",
    sleeps: { one: "Sleeps {n}", other: "Sleeps {n}" },
    size: "{n} sqm",
    allLink: "All the rooms, side by side",
  },
  day: {
    title: "From the first coffee <accent>to the last light</accent>",
  },
  streets: {
    title: "{place}, <accent>on foot</accent>",
    lead: "The house is on {street}, in one of the quarters El-Even calls Rome’s most exclusive: residential, green, and a few minutes from the great park and the old centre beyond it.",
    mapLink: "Explore the map",
  },
  /** Shown instead of the story while no house is published. */
  fallback: {
    heading: "What to expect",
    notListed: "The rooms are not yet listed online.",
    write: "Write to the team with your dates and they will reply personally with what is available.",
    enquire: "Enquire by email",
    enquirySubject: "Stay enquiry",
  },
  villa: {
    mark: "Coming soon",
    title: "The next chapter is <accent>in the countryside</accent>",
    fallbackImageAlt: "A man carrying a pail along a path through tall trees and wild grass",
  },
  close: {
    mark: "Your chapter",
    title: "The rest of the story <accent>is yours</accent>",
    canBook: "Choose your dates and your room. You book directly with the house, and the team takes it from there.",
    cannotBook: "Write to the team with your dates. They reply personally.",
    reserve: "Reserve your stay",
    write: "Write to us",
    sample:
      "El-Even is one house in Rome; that much is confirmed. The address, the rooms, their rates, the story told on this page and every photograph are samples for demonstration, and are replaced before launch.",
  },
};

export type HomeMessages = typeof home;
