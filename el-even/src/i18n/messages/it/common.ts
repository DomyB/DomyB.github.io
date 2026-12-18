import type { CommonMessages } from "../en/common";

export const common: CommonMessages = {
  site: {
    tagline: "Ospitalità fuori dal comune a Roma",
    description: "Una casa a Roma e, al suo interno, poche stanze: uniche, accoglienti ed eleganti, con il calore dell’ospitalità italiana.",
    shortDescription: "Una casa a Roma e, al suo interno, poche stanze, nessuna uguale all’altra.",
    socialImageAlt: "La Fontana di Trevi, di notte",
  },
  footer: {
    invitation: "La porta è aperta.",
    invitationAccent: "Entra pure.",
    theHouse: "La casa",
    forGuests: "Per gli ospiti",
    footerNav: "Piè di pagina",
    guestNav: "Informazioni per gli ospiti",
    stayInfo: "Informazioni sul soggiorno",
    privacy: "Privacy",
    staffSignIn: "Accesso staff",
  },
  /** Offered to a guest whose account was opened for them while booking. */
  choosePassword: {
    lead: "Su questo dispositivo hai già effettuato l’accesso. Scegli una password per ritrovare la tua prenotazione ovunque tu sia.",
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
      checked_out: "Conclusa",
      cancelled: "Annullata",
      expired: "Opzione scaduta",
    },
    ticket: {
      open: "Nuova",
      in_progress: "In corso",
      done: "Completata",
      closed: "Chiusa",
    },
    housekeeping: {
      clean: "Pulita e pronta",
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
      bank_transfer: "Bonifico",
      cash: "Contanti",
      card_terminal: "POS",
      other: "Altro",
    },
    options: {
      online: {
        label: "Paga ora online, in tutta sicurezza",
        detail: "Carta, Apple Pay, Google Pay e gli altri metodi disponibili nella pagina di pagamento, gestita da Stripe. La prenotazione è confermata non appena il pagamento va a buon fine.",
      },
      bank_transfer: {
        label: "Bonifico bancario",
        detail: "Teniamo la stanza per te 72 ore e confermiamo all’arrivo del bonifico.",
      },
      on_arrival: {
        label: "Pagamento in struttura",
        detail: "Teniamo la tua richiesta per 48 ore, il tempo che il team la confermi. Il pagamento avviene all’arrivo.",
      },
    },
  },
  ticket: {
    kind: { service: "Richiesta", complaint: "Reclamo", enquiry: "Messaggio" },
    department: { service: "Servizio", housekeeping: "Pulizie", maintenance: "Manutenzione", front_desk: "Accoglienza" },
    categories: {
      service: { label: "Cibo, bevande o una consegna in stanza", hint: "Dicci cosa desideri e per quando." },
      housekeeping: { label: "Pulizia, biancheria o asciugamani", hint: "Per esempio asciugamani puliti o un riordino della stanza." },
      maintenance: { label: "Qualcosa da riparare", hint: "Descrivi cosa non funziona e dove." },
      front_desk: { label: "Altro", hint: "Transfer, arrivo in tarda serata, domande sul soggiorno." },
    },
  },
  roles: {
    guest: "Ospite",
    cleaner: "Pulizie",
    server: "Servizio",
    manager: "Responsabile",
    owner: "Titolare",
  },
  arrival: {
    unknown: "Non lo so ancora",
    before_15: "Prima delle 15:00",
    "15_18": "15:00 – 18:00",
    "18_21": "18:00 – 21:00",
    after_21: "Dopo le 21:00",
  },
  occasion: {
    none: "Nessuna in particolare",
    anniversary: "Anniversario",
    honeymoon: "Luna di miele",
    birthday: "Compleanno",
    family: "Vacanza in famiglia",
    work: "Lavoro",
  },
};
