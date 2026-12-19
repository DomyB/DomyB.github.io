/* The guest's account: their bookings, requests and messages, and what the
   actions on those pages answer with. Names of booking states, ways of paying,
   request kinds and categories are in `common`. */

export const account = {
  /** How a guest reads the state of their own request: "Received" where the team reads "New". */
  ticketStatus: {
    open: "Received",
    in_progress: "In progress",
    done: "Done",
    closed: "Closed",
  },
  /** Before the subject in a list of requests. */
  ticketMeta: "#{number} · {kind}",
  breadcrumb: "Breadcrumb",
  myStay: "My stay",
  home: {
    metaTitle: "My stay",
    welcome: "Welcome, {name}",
    signOut: "Sign out",
    upcoming: "Current and upcoming",
    none: "You have no upcoming stay.",
    book: "Book a stay",
    bookingLine: "{from} to {to} · {ref}",
    requests: "Your requests and messages",
    past: "Past and cancelled",
    settings: "Account settings",
    details: {
      title: "Your details",
      name: "Full name",
      email: "Email",
      emailHint: "To change your email, contact the team.",
      phone: "Telephone",
      save: "Save",
    },
    password: {
      title: "Password",
      current: "Current password",
      new: "New password",
      change: "Change password",
    },
  },
  booking: {
    metaTitle: "Your booking",
    reservation: "Reservation {ref}",
    /** {nights} is already a phrase such as "3 nights". */
    stay: "{from} to {to} · {nights}",
    /** The calendar entry the guest can download. */
    calendar: {
      link: "Add to your calendar",
      summary: "{property}: {room}",
      description: "Reservation {ref}",
    },
    banner: {
      paid: "Payment received. Your stay is confirmed and a confirmation email is on its way.",
      processing: "Your payment is being processed by your bank. We keep your dates held and confirm as soon as it clears.",
      cancelled: "The payment was not completed. Your dates are still held for a short while; you can pay below.",
      unavailable: "The payment page could not be opened. Your dates are held; please try the Pay button below.",
      received: "Thank you. Your request has been received and your dates are held while the team confirms.",
    },
    keep: "Keep this booking within reach",
    heldUntil: "Your dates are held until {when} (Rome time).",
    expired: "The hold on these dates has lapsed and they are back on sale. <a>Book again</a>",
    details: {
      title: "Booking details",
      reference: "Reference",
      guest: "Guest",
      guests: "Guests",
      checkIn: "Check-in",
      checkOut: "Check-out",
      checkInFrom: "{date}, from {time}",
      checkOutBy: "{date}, by {time}",
      paymentMethod: "Payment method",
      arrival: "Expected arrival",
      occasion: "Occasion",
      note: "Your note",
    },
    ask: {
      title: "Ask the team",
      lead: "Service, housekeeping, a repair, or anything else. Your message goes straight to the team responsible.",
      category: "What do you need?",
      choose: "Choose…",
      details: "Details",
      when: "When <small>(optional)</small>",
      whenPlaceholder: "e.g. tomorrow at 8:00",
      sending: "Sending…",
      send: "Send request",
    },
    problem: {
      summary: "Something is wrong? Report a problem to the manager",
      subject: "In a few words",
      body: "What happened",
      sending: "Sending…",
      send: "Send to the manager",
    },
    requests: "Your requests for this stay",
    payment: {
      title: "Payment",
      /** {n} is the number of nights. */
      nightsRate: "{n} × {rate}",
      paid: "Paid",
      balance: "Balance due",
      opening: "Opening secure payment…",
      pay: "Pay {amount} now",
      secure: "Secure payment page by Stripe: card, Apple Pay, Google Pay and other methods.",
      bank: {
        title: "Bank transfer details",
        holder: "Account holder:",
        iban: "IBAN:",
        bic: "BIC:",
        reference: "Reference:",
      },
      /** After the method of a payment that has not gone through, or that is a refund. */
      status: { pending: "pending", failed: "failed" },
      refund: "refund",
    },
    cancel: {
      summary: "Cancel this booking",
      confirm: "Cancel this booking? Your dates will be released.",
      paid: "This booking has a payment, so the team handles the cancellation and any refund. Tell them why, if you wish.",
      reason: "Reason for cancelling (optional)",
      unpaid: "Nothing has been paid, so you can release the dates yourself.",
      request: "Request cancellation",
      cancel: "Cancel booking",
    },
    questions: "Questions? <a>{email}</a>",
    /** Subject of the email the guest starts from that link. */
    emailSubject: "Booking {ref}",
  },
  request: {
    metaTitle: "Your request",
    number: "#{number}",
    eyebrow: "{kind} #{number}",
    you: "You",
    staff: "{name}, El-Even",
    add: "Add a message",
    sending: "Sending…",
    send: "Send",
    closed: "This conversation is closed. For anything further, send a new request from your booking.",
  },
  actions: {
    payUnavailable: "The payment page could not be opened just now. Please try again in a moment or contact us.",
    cancelled: "Your booking has been cancelled.",
    cannotCancel: "This booking can no longer be cancelled online. Please contact the team.",
    cancellationSent: "Your cancellation request has been sent. The team will reply here and by email about the refund that applies.",
    confirmedOnly: "Requests can be sent for confirmed bookings.",
    chooseCategory: "Please choose what you need.",
    describe: "Please describe what you need.",
    tooManyRequests: "You have sent many requests in the last hour. Please contact the team directly.",
    requestSent: "Sent to the team as request #{number}. You can follow it below.",
    complaintIncomplete: "Please give a short title and tell us what happened.",
    tooManyMessages: "You have sent many messages in the last hour. Please contact the team directly.",
    complaintSent: "Thank you for telling us. This has gone to the manager as #{number} and you will get a reply here.",
    writeMessage: "Please write a message.",
    requestNotFound: "Request not found.",
    sent: "Sent.",
  },
  /** Words the code writes into a request or the activity log on the guest's behalf.
      They are stored for the team to read, so they are taken from the house language
      (HOUSE_LOCALE); the guest's own pages show them again in the guest's language. */
  stored: {
    cancellationSubject: "Cancellation request for {ref}",
    cancellationBody: "The guest asked to cancel this paid booking.",
    when: "When: {when}",
    guestActor: "{name} (guest)",
  },
};

export type AccountMessages = typeof account;
