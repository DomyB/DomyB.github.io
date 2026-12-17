/* =============================================================================
   Property facts. Single source of truth for everything guest-facing.

   Every value here was read from https://el-even.com/ on 17 Dec 2026 (the
   `source` of each fact is noted). Anything the reference site does not state
   is `null` and listed in `launchBlockers`; pages hide or flag null facts
   instead of inventing them.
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

  /** Source: el-even.com home page, paraphrased closely. */
  introduction: [
    "Unique, cosy and stylish apartments, set in Rome’s most exclusive areas, and the warmth of Italian hospitality from the moment you arrive.",
    "A dedicated team looks after each stay, whether it is a romantic escape or a family holiday, with the personal service that makes an apartment feel like home.",
  ],

  /** Only claims the property makes about itself. Source: el-even.com home page. */
  highlights: [
    {
      title: "Apartments, not rooms",
      body: "Each apartment is one of a kind: unique, cosy and stylish, in the property’s own words.",
    },
    {
      title: "Rome’s most exclusive areas",
      body: "The collection is located in the neighbourhoods the property describes as Rome’s most exclusive.",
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
      not confirmed as a place guests arrive at, so no map is shown yet. */
  location: {
    apartmentAddresses: null as string[] | null,
    villaAddress: null as string | null,
    mapUrl: null as string | null,
  },

  officialSite: "https://el-even.com/",
} as const;

/** Things the reference site does not provide. Shown on the staff dashboard
    to the owner and listed in the README; never shown to guests as facts. */
export const launchBlockers: { area: string; needed: string }[] = [
  {
    area: "Inventory",
    needed:
      "The real list of apartments: names, descriptions, size, beds, capacity, view, amenities. el-even.com lists none; the three apartments in the catalogue (Casa Trevi, Casa Parioli, Attico Salaria) are invented samples.",
  },
  {
    area: "Photography",
    needed:
      "The property's own doorway, interior and view photographs (and ideally walk-in footage) for every apartment, plus a home page image. Everything in public/photos/sample is stock photography that shows other places.",
  },
  { area: "Rates", needed: "Nightly rates, minimum stays and any seasonal pricing, entered by the owner in Staff → Apartments & rates." },
  { area: "Payments", needed: "A Stripe account for the operating company, with the payment methods to offer switched on, and its keys in the environment." },
  { area: "Addresses", needed: "Real guest-facing addresses and arrival instructions for each apartment. The addresses and map pins shown now are samples." },
  { area: "Policies", needed: "Check-in and check-out times, cancellation terms, house rules, city tourist tax handling. Times are set in Staff → Settings; the rest needs written policy text." },
  { area: "Legal", needed: "VAT number, CIN code(s), and a privacy policy reviewed for bookings, accounts and payments. Guest registration with the police portal (Alloggiati Web) stays a manual process." },
  { area: "Email", needed: "An email provider key so confirmations, password resets and staff alerts are delivered." },
  { area: "Phone", needed: "A telephone or WhatsApp number, if the property wants to publish one. The reference site gives email only." },
];
