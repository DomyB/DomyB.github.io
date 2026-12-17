import type { CommonMessages } from "../en/common";

export const common: CommonMessages = {
  site: {
    tagline: "Ospitalità insolita a Roma",
    description: "Una casa a Roma e poche stanze al suo interno: uniche, accoglienti e curate, con il calore dell’ospitalità italiana.",
    shortDescription: "Una casa a Roma e poche stanze al suo interno, ognuna diversa dalle altre.",
    socialImageAlt: "La Fontana di Trevi a Roma, di notte",
  },
  footer: {
    invitation: "La porta è aperta.",
    invitationAccent: "Entra.",
    theHouse: "La casa",
    forGuests: "Per gli ospiti",
    footerNav: "Piè di pagina",
    guestNav: "Informazioni per gli ospiti",
    stayInfo: "Informazioni sul soggiorno",
    privacy: "Privacy",
    staffSignIn: "Accesso staff",
  },
  demo: {
    label: "Dimostrazione.",
    short: "Stanze, fotografie e account di esempio",
    long: ": non è un sito di prenotazione attivo. Non inserire dati personali o di pagamento reali",
  },
  /** Offered to a guest whose account was opened for them while booking. */
  choosePassword: {
    lead: "Hai effettuato l’accesso su questo dispositivo. Scegli una password per ritrovare la prenotazione ovunque.",
    label: "Scegli una password",
    hint: "Almeno {min} caratteri.",
    save: "Salva la password",
  },
  sample: {
    tag: "Esempio",
    notice: "Contenuto di esempio.",
  },
  count: {
    nights: { one: "{n} notte", other: "{n} notti" },
    guests: { one: "{n} ospite", other: "{n} ospiti" },
    adults: { one: "{n} adulto", other: "{n} adulti" },
    children: { one: "{n} bambino", other: "{n} bambini" },
  },
  status: {
    booking: {
      pending: "In attesa di conferma",
      confirmed: "Confermata",
      checked_in: "In casa",
      checked_out: "Partito",
      cancelled: "Annullata",
      expired: "Opzione scaduta",
    },
    ticket: {
      open: "Nuova",
      in_progress: "In corso",
      done: "Fatta",
      closed: "Chiusa",
    },
    housekeeping: {
      clean: "Pulita, pronta",
      dirty: "Da pulire",
      cleaning: "In pulizia",
      inspect: "Da controllare",
      out_of_order: "Fuori servizio",
    },
  },
  payment: {
    card: "carta",
    choice: {
      online: "Pagamento online",
      bank_transfer: "Bonifico bancario",
      on_arrival: "Pagamento in struttura",
      arrange: "Da concordare con il team",
    },
    method: {
      stripe: "Online (Stripe)",
      bank_transfer: "Bonifico bancario",
      cash: "Contanti",
      card_terminal: "POS",
      other: "Altro",
    },
    options: {
      online: {
        label: "Paga ora online, in sicurezza",
        detail: "Carta, Apple Pay, Google Pay e gli altri metodi proposti al pagamento. Gestito da Stripe; la prenotazione è confermata appena il pagamento va a buon fine.",
      },
      bank_transfer: {
        label: "Bonifico bancario",
        detail: "Teniamo la stanza per 72 ore e confermiamo all’arrivo del bonifico.",
      },
      on_arrival: {
        label: "Pagamento in struttura",
        detail: "La richiesta resta in sospeso per 48 ore, il tempo che il team la confermi. Il pagamento avviene all’arrivo.",
      },
    },
  },
  ticket: {
    kind: { service: "Richiesta", complaint: "Reclamo", enquiry: "Messaggio" },
    department: { service: "Servizio", housekeeping: "Pulizie", maintenance: "Manutenzione", front_desk: "Accoglienza" },
    categories: {
      service: { label: "Cibo, bevande o una consegna in stanza", hint: "Dicci cosa desideri e per quando." },
      housekeeping: { label: "Pulizie, biancheria o asciugamani", hint: "Per esempio asciugamani puliti o un riordino." },
      maintenance: { label: "Qualcosa da riparare", hint: "Descrivi cosa non funziona e dove." },
      front_desk: { label: "Altro", hint: "Transfer, arrivo in tarda serata, domande sul soggiorno." },
    },
  },
  roles: {
    guest: "Ospite",
    cleaner: "Pulizie",
    server: "Servizio",
    manager: "Responsabile",
    owner: "Proprietario",
  },
  arrival: {
    unknown: "Non lo so ancora",
    before_15: "Prima delle 15:00",
    "15_18": "15:00 – 18:00",
    "18_21": "18:00 – 21:00",
    after_21: "Dopo le 21:00",
  },
  occasion: {
    none: "Un semplice soggiorno",
    anniversary: "Anniversario",
    honeymoon: "Viaggio di nozze",
    birthday: "Compleanno",
    family: "Vacanza in famiglia",
    work: "Lavoro",
  },
};
