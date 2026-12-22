/* Booking: the three steps at /book and the messages its form answers with.
   The arrival and occasion chips, the ways of paying and the counts are in `common`. */

export const book = {
  metaTitle: "Book a stay",
  metaDescription: "Check availability and book a room at the El-Even house in Rome directly with the property.",
  steps: {
    label: "Booking steps",
    dates: "Dates",
    room: "Room",
    details: "Your details",
  },
  /** Shown while no room can be booked online yet. */
  closed: {
    eyebrow: "Reservations",
    title: "Book a stay",
    lead: "Online booking opens when the rooms and their rates are published. Until then the team takes reservations personally.",
    email: "Email {email}",
    /** Subject of the email the guest starts from that button. */
    emailSubject: "Booking request",
  },
  /** Step I. */
  dates: {
    eyebrow: "Reservations",
    title: "When are <em>you coming?</em>",
    lead: "Choose your arrival, then your departure. You will see which rooms are free and what each costs before giving any details.",
    leadRoom: "Choose your arrival, then your departure. Nights already taken in {room} are struck out.",
    reserving: "You are reserving",
    rate: { one: "{rate} per night · up to {n} guest", other: "{rate} per night · up to {n} guests" },
    continue: "Continue",
    seeRooms: "See the rooms",
  },
  /** Step II. */
  rooms: {
    dates: "{from} to {to}",
    title: "Choose <em>your room</em>",
    change: "Change dates or guests",
    update: "Update",
    unavailable: "{room} is not available for those dates.",
    results: "Rooms for your dates",
    seeRoom: "{room}: see the room",
    house: "The house",
    sleeps: { one: "Up to {n} guest", other: "Up to {n} guests" },
    size: "{n} sqm",
    perNight: "{rate} per night",
    taken: "Not available for these dates",
    forNights: { one: "for {n} night", other: "for {n} nights" },
    select: "Select",
  },
  /** Step III. */
  details: {
    eyebrow: "Almost there",
    title: "Your details",
    staff: "You are signed in as staff. Create guest bookings from <a>Staff → Reservations → New</a>.",
    who: {
      legend: "Who is staying",
      bookingAs: "Booking as <b>{name}</b> · {email}",
      name: "Full name",
      email: "Email",
      account: "That is all we need. Your guest account is opened for you, so you can manage this booking and message the team. Already have one? <a>Sign in</a>.",
      phone: "Telephone <small>(optional, for arrival day)</small>",
      passwordToggle: "Choose a password now (optional)",
      password: "Choose a password",
      passwordHint: "At least {min} characters. You can also choose one after booking.",
    },
    ready: {
      legend: "So the house is ready for you",
      optional: "Optional",
      arrival: "When do you expect to arrive?",
      occasion: "Is it an occasion?",
      note: "Anything else we should know",
      notePlaceholder: "Allergies, a cot, a late train…",
    },
    payment: {
      legend: "Payment",
      none: "Nothing is charged on this website. Your dates are held for 48 hours and the team will contact you to confirm and arrange payment.",
    },
    privacy: "I have read the <a>privacy notice</a>.",
    submitting: "Reserving your dates…",
    continue: "Continue",
    send: "Send booking request",
    total: "Total <b>{amount}</b> · booked directly with the house",
  },
  /** The card beside the form: what is being reserved. */
  summary: {
    title: "Your stay",
    guests: "Guests",
    /** {nights} is already a phrase such as "3 nights". */
    nightsRate: "{nights} × {rate}",
    total: "Total",
    tax: "Any city tourist tax is not included and, where due, is settled with the property.",
    change: "Change room or dates",
    points: [
      "Booked directly with the house, no agency in between.",
      "Your dates are held from the moment you send this.",
      "Follow or cancel the booking, and message the team, from your guest account.",
    ],
  },
  sample: {
    rooms: "The rooms and rates here are samples for testing the booking flow.",
    room: "This room and its rate are samples. Bookings made here are test bookings.",
  },
  actions: {
    roomUnavailable: "That room is not available to book.",
    privacy: "Please confirm you have read the privacy notice.",
    tooMany: "Too many booking attempts. Please try again later or email us.",
    choosePayment: "Please choose how you would like to pay.",
    staff: "Staff accounts create bookings from the back office: Staff → Reservations → New.",
    /** What the payment page calls the room if its name cannot be read. */
    roomFallback: "El-Even room",
  },
};

export type BookMessages = typeof book;
