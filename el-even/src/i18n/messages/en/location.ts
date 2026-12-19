/* The Location page. The second line of the title is set in the italic accent. */

export const location = {
  metaTitle: "Location",
  metaDescription: "Where the El-Even house is in Rome and what is around it. A villa in the Roman countryside is on its way.",
  eyebrow: "Location",
  /** Two lines; the second is the accent. {place} is the neighbourhood. */
  title: ["{place},", "Rome"],
  /** The same, while no house is published. */
  titleFallback: ["In one of Rome’s", "most exclusive areas"],
  intro: "One house, one address: {address}. Choose a place to see how it sits beside the house.",
  introFallback: "El-Even is one house in Rome. Its address and directions are sent, with arrival instructions, once a stay is booked.",
  mapHeading: "The house and what is nearby",
  sample:
    "This address is a sample chosen for demonstration; El-Even has not yet published where the house is. The places around it are real, and their distances are measured from the sample address.",
  house: {
    heading: "The house",
    ask: "If you need to know the neighbourhood before booking, just ask.",
  },
  villa: {
    eyebrow: "Coming soon",
    heading: "The villa",
    note: "Its location will be published when the villa opens.",
  },
  arrival: {
    heading: "Planning your arrival",
    body: "Tell the team how and when you are arriving and they will help with the details. Guests with a booking can also send a message from their account.",
    subject: "Arrival",
  },
};

export type LocationMessages = typeof location;
