/* Emails. Those to a guest are written in the language the guest booked or
   wrote in; those under `team` go to the property's own inbox and are written
   in the house language (HOUSE_LOCALE in src/i18n/config.ts). */

export const emails = {
  greeting: "Dear {name},",
  signature: "El-Even",
  booking: {
    received: {
      subject: "We have your booking request {ref}",
      lead: "Thank you. Your dates are being held. The booking is confirmed once payment is received or the team confirms it.",
    },
    confirmed: {
      subject: "Your stay is confirmed: {ref}",
      lead: "Your booking is confirmed. We look forward to welcoming you to Rome.",
    },
    cancelled: {
      subject: "Booking {ref} has been cancelled",
      lead: "This booking has been cancelled. If this is unexpected, reply to this email.",
    },
    reference: "Reference",
    stay: "Stay",
    /** {nights} is already a phrase such as "3 nights". */
    stayValue: "{from} to {to} ({nights})",
    guests: "Guests",
    total: "Total",
    manage: "View or manage your booking:",
  },
  passwordReset: {
    subject: "Choose a new El-Even password",
    lead: "Use this link within one hour to choose a new password:",
    ignore: "If you did not ask for this, you can ignore this email.",
  },
  ticketReply: {
    subject: "El-Even: reply to “{subject}”",
    lead: "The team has replied to your message:",
    link: "Read and answer here:",
  },
  team: {
    newBooking: "New booking {ref}",
    paidConfirmed: {
      subject: "Paid and confirmed: {ref}",
      body: "{name} paid {amount} online.",
    },
    /** Money arrived for a stay that can no longer be honoured as booked. Also opens a ticket for the manager. */
    paidUnavailable: {
      alert: "Action needed: payment for unavailable booking {ref}",
      subjectTaken: "Payment received for {ref}, which is no longer available",
      subjectCancelled: "Payment received for {ref}, which is cancelled",
      bodyTaken: "{name} paid {amount} online for {room}, {from} to {to}, but the hold had lapsed and the dates were taken by another booking. Contact the guest and either move the stay or refund the payment.",
      bodyCancelled: "{name} paid {amount} online for {room}, {from} to {to}, but the booking had been cancelled. Contact the guest and either move the stay or refund the payment.",
    },
    cancellationRequest: "Cancellation request: {ref}",
    newRequest: "New request #{number}: {category}",
    complaint: "Complaint #{number}: {subject}",
    guestReply: "Guest reply on #{number}",
    enquiry: "New enquiry from {name}",
    replyTo: "Reply to: {email}",
  },
};

export type EmailMessages = typeof emails;
