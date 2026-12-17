/* Words shared across the site and the back office: the frame of every page,
   the names of states and choices, and counts. */

export const common = {
  site: {
    /** The property's own headline on el-even.com. */
    tagline: "Unusual hospitality in Rome",
    description: "One house in Rome and a handful of rooms inside it: unique, cosy and stylish, with the warmth of Italian hospitality.",
    shortDescription: "One house in Rome and a handful of rooms inside it, each one of a kind.",
    socialImageAlt: "The Trevi Fountain in Rome at night",
  },
  footer: {
    invitation: "The door is open.",
    invitationAccent: "Come in.",
    theHouse: "The house",
    forGuests: "For guests",
    footerNav: "Footer",
    guestNav: "Guest information",
    stayInfo: "Stay information",
    privacy: "Privacy",
    staffSignIn: "Staff sign-in",
  },
  demo: {
    label: "Demonstration.",
    short: "Sample rooms, photographs and accounts",
    long: ", not a live booking site. Do not enter real personal or payment details",
  },
  /** Offered to a guest whose account was opened for them while booking. */
  choosePassword: {
    lead: "You are signed in on this device. Choose a password to come back to your booking from anywhere.",
    label: "Choose a password",
    hint: "At least {min} characters.",
    save: "Save password",
  },
  sample: {
    tag: "Sample",
    notice: "Sample content.",
  },
  count: {
    nights: { one: "{n} night", other: "{n} nights" },
    guests: { one: "{n} guest", other: "{n} guests" },
    adults: { one: "{n} adult", other: "{n} adults" },
    children: { one: "{n} child", other: "{n} children" },
  },
  status: {
    booking: {
      pending: "Awaiting confirmation",
      confirmed: "Confirmed",
      checked_in: "In house",
      checked_out: "Checked out",
      cancelled: "Cancelled",
      expired: "Hold expired",
    },
    ticket: {
      open: "New",
      in_progress: "In progress",
      done: "Done",
      closed: "Closed",
    },
    housekeeping: {
      clean: "Clean, ready",
      dirty: "Needs cleaning",
      cleaning: "Being cleaned",
      inspect: "Ready to inspect",
      out_of_order: "Out of order",
    },
  },
  payment: {
    /** Shown after "Online (Stripe)" when the guest paid by card; other Stripe methods are brand names and shown as they are. */
    card: "card",
    choice: {
      online: "Online payment",
      bank_transfer: "Bank transfer",
      on_arrival: "Pay at the property",
      arrange: "To be arranged with the team",
    },
    method: {
      stripe: "Online (Stripe)",
      bank_transfer: "Bank transfer",
      cash: "Cash",
      card_terminal: "Card terminal",
      other: "Other",
    },
    /** How each way of paying is offered to a guest who is booking. */
    options: {
      online: {
        label: "Pay securely online now",
        detail: "Card, Apple Pay, Google Pay and the other methods offered at checkout. Handled by Stripe; your booking is confirmed as soon as payment succeeds.",
      },
      bank_transfer: {
        label: "Bank transfer",
        detail: "We hold the room for 72 hours and confirm when your transfer arrives.",
      },
      on_arrival: {
        label: "Pay at the property",
        detail: "Your request is held for 48 hours while the team confirms it. Payment is taken on arrival.",
      },
    },
  },
  ticket: {
    kind: { service: "Request", complaint: "Complaint", enquiry: "Enquiry" },
    department: { service: "Service", housekeeping: "Housekeeping", maintenance: "Maintenance", front_desk: "Front desk" },
    /** What a guest in house can ask for. */
    categories: {
      service: { label: "Food, drink or a delivery to the room", hint: "Tell us what you would like and when." },
      housekeeping: { label: "Housekeeping, linen or towels", hint: "For example fresh towels or a tidy-up." },
      maintenance: { label: "Something needs fixing", hint: "Describe what is not working and where." },
      front_desk: { label: "Anything else", hint: "Transfers, late arrival, questions about your stay." },
    },
  },
  roles: {
    guest: "Guest",
    cleaner: "Housekeeping",
    server: "Service",
    manager: "Manager",
    owner: "Owner",
  },
  /** When the guest expects to arrive, asked on the booking form. */
  arrival: {
    unknown: "Not sure yet",
    before_15: "Before 15:00",
    "15_18": "15:00 – 18:00",
    "18_21": "18:00 – 21:00",
    after_21: "After 21:00",
  },
  /** What the stay is for, asked on the booking form. */
  occasion: {
    none: "Just a stay",
    anniversary: "Anniversary",
    honeymoon: "Honeymoon",
    birthday: "Birthday",
    family: "Family holiday",
    work: "Work",
  },
};

export type CommonMessages = typeof common;
