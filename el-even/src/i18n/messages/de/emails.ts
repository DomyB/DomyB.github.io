import type { EmailMessages } from "../en/emails";

/* The greeting ends with a comma, so in German the line after it begins in
   lower case (unless it starts with a noun or with "Sie"/"Ihr"). */
export const emails: EmailMessages = {
  greeting: "Guten Tag {name},",
  signature: "El-Even",
  booking: {
    received: {
      subject: "Ihre Buchungsanfrage {ref} ist eingegangen",
      lead: "vielen Dank. Wir halten Ihre Reisedaten für Sie frei. Fest gebucht ist Ihr Aufenthalt, sobald die Zahlung eingegangen ist oder unser Team ihn bestätigt hat.",
    },
    confirmed: {
      subject: "Ihr Aufenthalt ist bestätigt: {ref}",
      lead: "Ihre Buchung ist bestätigt. Wir freuen uns darauf, Sie in Rom willkommen zu heißen.",
    },
    cancelled: {
      subject: "Ihre Buchung {ref} wurde storniert",
      lead: "diese Buchung wurde storniert. Sollte das für Sie überraschend kommen, antworten Sie einfach auf diese E-Mail.",
    },
    reference: "Buchungsnummer",
    stay: "Aufenthalt",
    stayValue: "{from} bis {to} ({nights})",
    guests: "Gäste",
    total: "Gesamtbetrag",
    manage: "Ihre Buchung ansehen oder verwalten:",
  },
  passwordReset: {
    subject: "Neues Passwort für El-Even",
    lead: "über diesen Link können Sie innerhalb einer Stunde ein neues Passwort festlegen:",
    ignore: "Falls Sie das nicht angefordert haben, können Sie diese E-Mail einfach ignorieren.",
  },
  ticketReply: {
    subject: "El-Even: Antwort auf „{subject}“",
    lead: "unser Team hat auf Ihre Nachricht geantwortet:",
    link: "Hier lesen und antworten:",
  },
  team: {
    newBooking: "Neue Buchung {ref}",
    paidConfirmed: {
      subject: "Bezahlt und bestätigt: {ref}",
      body: "{name} hat {amount} online bezahlt.",
    },
    paidUnavailable: {
      alert: "Handlungsbedarf: Zahlung für nicht verfügbare Buchung {ref}",
      subjectTaken: "Zahlung für {ref} eingegangen – Zeitraum nicht mehr frei",
      subjectCancelled: "Zahlung für {ref} eingegangen – Buchung storniert",
      bodyTaken: "{name} hat {amount} online für {room} bezahlt ({from} bis {to}), doch die Vormerkung war abgelaufen und der Zeitraum inzwischen anderweitig gebucht. Bitte den Gast kontaktieren und den Aufenthalt verlegen oder die Zahlung erstatten.",
      bodyCancelled: "{name} hat {amount} online für {room} bezahlt ({from} bis {to}), doch die Buchung war bereits storniert. Bitte den Gast kontaktieren und den Aufenthalt verlegen oder die Zahlung erstatten.",
    },
    cancellationRequest: "Stornierungsanfrage: {ref}",
    newRequest: "Neue Anfrage Nr. {number}: {category}",
    complaint: "Beschwerde Nr. {number}: {subject}",
    guestReply: "Antwort des Gastes zu Nr. {number}",
    enquiry: "Neue Nachricht von {name}",
    replyTo: "Antwort an: {email}",
  },
};
