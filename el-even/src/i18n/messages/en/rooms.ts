/* The rooms list (/rooms) and the page of one room (/rooms/[slug]).
   The rooms themselves are content: content/units.ts and its translations. */

export const rooms = {
  /** Words both pages use. */
  shared: {
    /** The facts of a room, as row and column headings. */
    spec: {
      size: "Size",
      sleeps: "Sleeps",
      bedrooms: "Bedrooms",
      beds: "Beds",
      bathrooms: "Bathrooms",
      view: "View",
      floor: "Floor",
    },
    sqm: "{n} sqm",
    perNight: "Per night",
    /** Stands where a room's floor would be when it is not known. */
    theHouse: "The house",
    reserve: "Reserve",
    enquire: "Enquire",
    /** Subject of the email a guest writes about one room. */
    enquirySubject: "Enquiry: {room}",
  },
  index: {
    metaTitle: "Rooms",
    metaDescription: "The rooms of the El-Even house in Rome, floor by floor: size, beds, capacity and nightly rate.",
    eyebrow: "The rooms",
    /** Two lines; <accent> is set in the accent face. */
    titleFirst: "One house,",
    titleSecond: "floor <accent>by floor</accent>",
    intro: "Every room is under the same roof and each is one of a kind. They are presented the same way, from the garden to the roof, so they are easy to compare.",
    empty: {
      title: "The rooms are not yet listed online.",
      body: "Tell the team your dates and the number of guests, and they will reply personally with what is available.",
      action: "Enquire by email",
      /** Subject of that email. */
      subject: "Stay enquiry",
    },
    seeRoom: "See the room",
    seeRoomLabel: "{room}: see the room",
    compare: {
      eyebrow: "At a glance",
      title: "Side by side",
      room: "Room",
    },
    sampleNotice: "El-Even has not yet published its rooms. The names, details, rates and photographs here are samples for demonstration, and are hidden on the live site.",
  },
  detail: {
    breadcrumb: "Breadcrumb",
    book: "Book this room",
    enquireAbout: "Enquire about this room",
    theRoom: "The room",
    sampleNotice: "This room is a sample for demonstration. Its name, details and photographs are invented or stock, and do not describe a real El-Even room.",
    specs: {
      eyebrow: "Details",
      title: "In this room",
      pending: "Specifications and amenities appear here once the property confirms them.",
    },
    house: {
      eyebrow: "The house",
      title: "Beyond your door",
      teamName: "The team",
      teamBody: "A dedicated team from the moment you arrive, and requests during your stay through your guest account.",
      aboutLink: "The house",
      locationLink: "Location",
    },
    reserve: {
      /** <rate> is set large. Followed by the two facts below, separated by dots. */
      rate: "<rate>{rate}</rate> per night",
      minimum: { one: "minimum {n} night", other: "minimum {n} nights" },
      upTo: { one: "up to {n} guest", other: "up to {n} guests" },
      hintTotal: "You see the total before entering any details.",
      hintDirect: "Booked directly with the house, no agency in between.",
      closed: "Online booking is not open for this room yet. Write to the team with your dates.",
      email: "Email {email}",
    },
    others: {
      label: "Other rooms",
      previous: "Previous room",
      next: "Next room",
    },
    /** The bar that stays at the bottom of a phone screen. */
    bar: {
      rate: "{rate} / night",
      book: "Book",
    },
  },
};

export type RoomsMessages = typeof rooms;
