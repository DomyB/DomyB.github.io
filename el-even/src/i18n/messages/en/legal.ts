/* Contact, stay information, the privacy notice and the page shown for an
   address that leads nowhere. */

export const legal = {
  contact: {
    metaTitle: "Contact",
    metaDescription: "For enquiries, bookings or special requests regarding your stay in Rome, reach the El-Even team directly.",
    eyebrow: "Contact",
    title: "Get in touch",
    intro: "We believe in personal hospitality. For enquiries, bookings or any special request regarding your stay in Rome, reach out to us directly.",
    directly: "Directly",
    company: "Company",
    registeredOffice: "Registered office",
    alreadyBooked: "Already booked?",
    alreadyBookedBody: "Sign in to <a>your stay</a> to message the team about your booking.",
    write: "Write to the team",
    form: {
      name: "Name",
      email: "Email",
      subject: "Subject",
      message: "Message",
      /** Label of a hidden field that only bots fill in. */
      website: "Website",
      consent: "Your name and email are used only to answer you. See the <a>privacy notice</a>.",
      send: "Send message",
      sending: "Sending…",
    },
    /** Answers of the form. `received` is what a sender sees once the message is in the team's inbox. */
    result: {
      received: "Thank you. Your message has reached the team and they will reply by email.",
      sent: "Thank you. Your message has been sent.",
      nameMissing: "Please tell us your name.",
      emailInvalid: "Please enter a valid email address so we can reply.",
      messageTooShort: "Please write a short message.",
      tooMany: "You have sent several messages recently. Please email us directly instead.",
    },
    /** Subject stored for a message sent without one. Read by the team, so taken from the house language. */
    defaultSubject: "Website enquiry",
  },
  policies: {
    metaTitle: "Stay information",
    metaDescription: "Arrival and departure, payment, and how to reach the team during your stay at El-Even.",
    eyebrow: "For guests",
    title: "Stay information",
    checkIn: "Check-in",
    checkInFrom: "From {time}.",
    checkOut: "Check-out",
    checkOutBy: "By {time}.",
    /** Shown in place of a time the owner has not set yet. */
    ask: "Confirmed by the team with your booking. <a>Ask us</a> if you need to know in advance.",
    payment: "Payment",
    paymentArranged: "Payment is arranged directly with the team after you send a booking request. Nothing is charged on this website.",
    changes: "Changes and cancellation",
    changesBody: "Send a request from <a>your stay</a> or by email. The terms that apply are the ones the team confirms with your booking.",
    during: "During your stay",
    duringBody: "Guests can ask for service, housekeeping or help, and report a problem, from <a>their account</a>. Every message reaches the team responsible.",
    data: "Your data",
    dataBody: "See the <a>privacy notice</a>.",
  },
  privacy: {
    metaTitle: "Privacy",
    metaDescription: "How El-Even handles personal data on this website.",
    eyebrow: "Legal",
    title: "Privacy",
    controller: {
      title: "Data controller",
      body: "{company}, {office}. Contact for privacy matters: <a>{email}</a>.",
    },
    stored: {
      title: "What this website stores",
      body: "When you create an account or book: your name, email address, telephone number if you give one, a protected (hashed) form of your password, your stay dates, the number of guests and any notes you add. When you send an enquiry, a request or a complaint: its content and your contact details. Staff see only what their role needs; housekeeping and service staff do not see contact or payment details.",
    },
    payments: {
      title: "Payments",
      body: "Online payments are made on a page hosted by Stripe. Card and wallet details are entered there and never reach this website; we store only the amount, the outcome and Stripe’s reference for the payment.",
    },
    cookies: {
      title: "Cookies",
      body: "One strictly necessary cookie keeps you signed in. This website sets no advertising, profiling or analytics cookies, and fonts are served from our own address.",
    },
    purpose: {
      title: "Why, and for how long",
      body: "Data is used to manage your booking and stay, to answer you, and to meet legal obligations that apply to accommodation in Italy. Retention periods are those required by law for booking and tax records.",
    },
    rights: {
      title: "Your rights",
      body: "Under the GDPR you may ask to access, correct or erase your data, or to restrict or object to its use. Write to <a>{email}</a>.",
    },
  },
  notFound: {
    eyebrow: "Page not found",
    title: "This door doesn’t open.",
    body: "The page may have moved, or the address may be mistyped.",
    home: "Back to the start",
    rooms: "The rooms",
  },
};

export type LegalMessages = typeof legal;
