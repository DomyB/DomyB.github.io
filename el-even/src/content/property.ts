/* =============================================================================
   Property facts. Single source of truth for everything guest-facing.

   Values here were read from https://el-even.com/ on 17 Dec 2026 (the
   `source` of each fact is noted), with one correction from the owner on the
   same day: El-Even is a single house in Rome and its rooms are all inside it,
   so where the reference site says "apartments" this site says "rooms".
   Anything not stated is `null` and listed in `launchBlockers`; pages hide or
   flag null facts instead of inventing them.
   ============================================================================= */

export const property = {
  name: "El-Even",
  /** H1 of el-even.com */
  tagline: "Unusual hospitality in Rome",
  /** H2 of el-even.com */
  promise: "Italian authenticity with style",
  city: "Rome",
  country: "Italy",
  languages: {
    /** The reference site is written in English with Italian interface labels (html lang="it-IT"). */
    content: ["en"],
    pendingTranslation: ["it"],
  },

  /** Source: el-even.com home page, paraphrased closely; "one house" from the owner. */
  introduction: [
    "One house in Rome, and a handful of rooms inside it: unique, cosy and stylish, with the warmth of Italian hospitality from the moment you arrive.",
    "A dedicated team looks after each stay, whether it is a romantic escape or a family holiday, with the personal service that makes a room feel like home.",
  ],

  /** Only claims the property makes about itself. Source: el-even.com home page. */
  highlights: [
    {
      title: "One house, not a hotel",
      body: "Every room is under the same roof and each is one of a kind: unique, cosy and stylish, in the property’s own words.",
    },
    {
      title: "One of Rome’s most exclusive areas",
      body: "The house stands in the part of the city the property describes as among Rome’s most exclusive.",
    },
    {
      title: "A dedicated team",
      body: "From arrival onwards, a team is on hand so that the stay is seamless and personal.",
    },
  ],

  /** Source: el-even.com home page, "Coming soon". */
  villa: {
    status: "coming-soon" as const,
    title: "A villa in the Roman countryside",
    body: "El-Even’s next address is on its way: an exclusive retreat in the heart of the Roman countryside with five individual accommodations and a large private park.",
    facts: [
      { label: "Accommodations", value: "5" },
      { label: "Private park", value: "30,000 sqm" },
      { label: "Setting", value: "Roman countryside" },
    ],
    alsoPromised: ["Views over the countryside", "Local products"],
  },

  contact: {
    /** Source: el-even.com/contact-us */
    email: "direzione@el-even.com",
    phone: null as string | null,
    whatsapp: null as string | null,
  },

  /** Source: el-even.com/privacy-policy-2 */
  legal: {
    company: "STANZA SINGOLA ROMA s.r.l.s.",
    registeredOffice: "Viale Parioli 99B, 00197 Roma, Italy",
    privacyEmail: "web@el-even.com",
    vatNumber: null as string | null,
    /** Italian national tourist-accommodation code, mandatory in listings. */
    cin: null as string | null,
  },

  /** Guest-facing addresses. The registered office above is a company address,
      not confirmed as the house guests arrive at. The address shown on the
      site while it is a demonstration is the sample in content/house.ts. */
  location: {
    houseAddress: null as string | null,
    villaAddress: null as string | null,
  },

  officialSite: "https://el-even.com/",
} as const;

/** Things the reference site does not provide. Shown on the staff dashboard
    to the owner and listed in the README; never shown to guests as facts. */
export const launchBlockers: { area: string; needed: string }[] = [
  {
    area: "Rooms",
    needed:
      "The real list of rooms: names, descriptions, size, beds, capacity, view, floor, amenities. The four rooms in the catalogue (Il Giardino, Piano Nobile, La Loggia, L’Altana) are invented samples.",
  },
  {
    area: "The house",
    needed:
      "The real address of the house and its map position, what the house is like, its shared rooms and its story. Everything in content/house.ts, including the address on Viale Parioli, is a sample.",
  },
  {
    area: "Photography",
    needed:
      "The property's own photographs of the house, its door, each room and its view (and ideally walk-in footage). Everything in public/photos/sample is stock photography that shows other places.",
  },
  { area: "Rates", needed: "Nightly rates, minimum stays and any seasonal pricing, entered by the owner in Staff → Rooms & rates." },
  { area: "Payments", needed: "A Stripe account for the operating company, with the payment methods to offer switched on, and its keys in the environment." },
  { area: "Policies", needed: "Check-in and check-out times, cancellation terms, house rules, city tourist tax handling. Times are set in Staff → Settings; the rest needs written policy text." },
  { area: "Legal", needed: "VAT number, CIN code, and a privacy policy reviewed for bookings, accounts and payments. Guest registration with the police portal (Alloggiati Web) stays a manual process." },
  { area: "Email", needed: "An email provider key so confirmations, password resets and staff alerts are delivered." },
  { area: "Phone", needed: "A telephone or WhatsApp number, if the property wants to publish one. The reference site gives email only." },
];
