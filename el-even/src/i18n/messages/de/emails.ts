import type { EmailMessages } from "../en/emails";

export const emails: EmailMessages = {
  greeting: "Guten Tag {name},",
  signature: "El-Even",
  booking: {
    received: {
      subject: "Ihre Buchungsanfrage {ref} ist bei uns eingegangen",
      lead: "Vielen Dank. Ihre Daten sind für Sie vorgemerkt. Die Buchung ist bestätigt, sobald die Zahlung eingegangen ist oder das Team sie bestätigt.",
    },
    confirmed: {
      subject: "Ihr Aufenthalt ist bestätigt: {ref}",
      lead: "Ihre Buchung ist bestätigt. Wir freuen uns darauf, Sie in Rom willkommen zu heißen.",
    },
    cancelled: {
      subject: "Die Buchung {ref} wurde storniert",
      lead: "Diese Buchung wurde storniert. Falls das unerwartet kommt, antworten Sie bitte auf diese E-Mail.",
    },
    reference: "Buchungsnummer",
    stay: "Aufenthalt",
    stayValue: "{from} bis {to} ({nights})",
    guests: "Gäste",
    total: "Gesamt",
    manage: "Buchung ansehen oder verwalten:",
  },
  passwordReset: {
    subject: "Neues Passwort für El-Even wählen",
    lead: "Mit diesem Link können Sie innerhalb einer Stunde ein neues Passwort wählen:",
    ignore: "Wenn Sie das nicht angefordert haben, können Sie diese E-Mail ignorieren.",
  },
  ticketReply: {
    subject: "El-Even: Antwort auf „{subject}“",
    lead: "Das Team hat auf Ihre Nachricht geantwortet:",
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
      subjectTaken: "Zahlung für {ref} eingegangen, die nicht mehr verfügbar ist",
      subjectCancelled: "Zahlung für {ref} eingegangen, die storniert ist",
      bodyTaken: "{name} hat {amount} online für {room} bezahlt, {from} bis {to}, doch die Reservierung war abgelaufen und die Daten wurden von einer anderen Buchung belegt. Bitte den Gast kontaktieren und den Aufenthalt verlegen oder die Zahlung erstatten.",
      bodyCancelled: "{name} hat {amount} online für {room} bezahlt, {from} bis {to}, doch die Buchung war storniert. Bitte den Gast kontaktieren und den Aufenthalt verlegen oder die Zahlung erstatten.",
    },
    cancellationRequest: "Stornierungsanfrage: {ref}",
    newRequest: "Neue Anfrage Nr. {number}: {category}",
    complaint: "Beschwerde Nr. {number}: {subject}",
    guestReply: "Antwort des Gastes zu Nr. {number}",
    enquiry: "Neue Nachricht von {name}",
    replyTo: "Antwort an: {email}",
  },
};
