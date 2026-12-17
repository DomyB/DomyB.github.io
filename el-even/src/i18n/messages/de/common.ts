import type { CommonMessages } from "../en/common";

export const common: CommonMessages = {
  site: {
    tagline: "Ungewöhnliche Gastfreundschaft in Rom",
    description: "Ein Haus in Rom und eine Handvoll Zimmer darin: einzigartig, behaglich und stilvoll, mit der Wärme italienischer Gastfreundschaft.",
    shortDescription: "Ein Haus in Rom und eine Handvoll Zimmer darin, jedes ein Unikat.",
    socialImageAlt: "Der Trevi-Brunnen in Rom bei Nacht",
  },
  footer: {
    invitation: "Die Tür steht offen.",
    invitationAccent: "Kommen Sie herein.",
    theHouse: "Das Haus",
    forGuests: "Für Gäste",
    footerNav: "Fußzeile",
    guestNav: "Informationen für Gäste",
    stayInfo: "Hinweise zum Aufenthalt",
    privacy: "Datenschutz",
    staffSignIn: "Anmeldung für das Team",
  },
  demo: {
    label: "Demonstration.",
    short: "Beispielzimmer, Beispielfotos und Beispielkonten",
    long: ", keine aktive Buchungsseite. Bitte keine echten persönlichen Daten oder Zahlungsdaten eingeben",
  },
  /** Offered to a guest whose account was opened for them while booking. */
  choosePassword: {
    lead: "Sie sind auf diesem Gerät angemeldet. Wählen Sie ein Passwort, um Ihre Buchung von überall aufzurufen.",
    label: "Passwort wählen",
    hint: "Mindestens {min} Zeichen.",
    save: "Passwort speichern",
  },
  sample: {
    tag: "Beispiel",
    notice: "Beispielinhalt.",
  },
  count: {
    nights: { one: "{n} Nacht", other: "{n} Nächte" },
    guests: { one: "{n} Gast", other: "{n} Gäste" },
    adults: { one: "{n} Erwachsener", other: "{n} Erwachsene" },
    children: { one: "{n} Kind", other: "{n} Kinder" },
  },
  status: {
    booking: {
      pending: "Wartet auf Bestätigung",
      confirmed: "Bestätigt",
      checked_in: "Im Haus",
      checked_out: "Abgereist",
      cancelled: "Storniert",
      expired: "Vormerkung abgelaufen",
    },
    ticket: {
      open: "Neu",
      in_progress: "In Arbeit",
      done: "Erledigt",
      closed: "Geschlossen",
    },
    housekeeping: {
      clean: "Sauber, bereit",
      dirty: "Zu reinigen",
      cleaning: "Wird gereinigt",
      inspect: "Zur Kontrolle bereit",
      out_of_order: "Außer Betrieb",
    },
  },
  payment: {
    card: "Karte",
    choice: {
      online: "Online-Zahlung",
      bank_transfer: "Banküberweisung",
      on_arrival: "Zahlung vor Ort",
      arrange: "Mit dem Team zu vereinbaren",
    },
    method: {
      stripe: "Online (Stripe)",
      bank_transfer: "Banküberweisung",
      cash: "Bar",
      card_terminal: "Kartenterminal",
      other: "Sonstiges",
    },
    options: {
      online: {
        label: "Jetzt sicher online bezahlen",
        detail: "Karte, Apple Pay, Google Pay und die weiteren Zahlungsarten, die beim Bezahlen angeboten werden. Abgewickelt von Stripe; Ihre Buchung ist bestätigt, sobald die Zahlung eingegangen ist.",
      },
      bank_transfer: {
        label: "Banküberweisung",
        detail: "Wir halten das Zimmer 72 Stunden frei und bestätigen, sobald Ihre Überweisung eingeht.",
      },
      on_arrival: {
        label: "Zahlung vor Ort",
        detail: "Ihre Anfrage wird 48 Stunden vorgemerkt, bis das Team sie bestätigt. Bezahlt wird bei der Anreise.",
      },
    },
  },
  ticket: {
    kind: { service: "Anfrage", complaint: "Beschwerde", enquiry: "Nachricht" },
    department: { service: "Service", housekeeping: "Housekeeping", maintenance: "Haustechnik", front_desk: "Empfang" },
    categories: {
      service: { label: "Speisen, Getränke oder eine Lieferung aufs Zimmer", hint: "Sagen Sie uns, was Sie wünschen und wann." },
      housekeeping: { label: "Reinigung, Bettwäsche oder Handtücher", hint: "Zum Beispiel frische Handtücher oder kurz aufräumen." },
      maintenance: { label: "Etwas muss repariert werden", hint: "Beschreiben Sie, was nicht funktioniert und wo." },
      front_desk: { label: "Etwas anderes", hint: "Transfers, späte Anreise, Fragen zu Ihrem Aufenthalt." },
    },
  },
  roles: {
    guest: "Gast",
    cleaner: "Housekeeping",
    server: "Service",
    manager: "Leitung",
    owner: "Inhaber",
  },
  arrival: {
    unknown: "Noch nicht sicher",
    before_15: "Vor 15:00 Uhr",
    "15_18": "15:00 – 18:00 Uhr",
    "18_21": "18:00 – 21:00 Uhr",
    after_21: "Nach 21:00 Uhr",
  },
  occasion: {
    none: "Einfach ein Aufenthalt",
    anniversary: "Jahrestag",
    honeymoon: "Hochzeitsreise",
    birthday: "Geburtstag",
    family: "Familienurlaub",
    work: "Geschäftlich",
  },
};
