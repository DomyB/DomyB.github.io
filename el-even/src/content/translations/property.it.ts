import type { LaunchBlocker, Property, Translation } from "../localize";

/** The property facts in this language. Text only; see content/localize.ts. */
export const property: Translation<Property> = {
  tagline: "Ospitalità fuori dal comune a Roma",
  promise: "L’Italia autentica, con stile",
  city: "Roma",
  country: "Italia",

  introduction: [
    "Una casa a Roma e, al suo interno, poche stanze: uniche, accoglienti, eleganti, con il calore dell’ospitalità italiana fin dal tuo arrivo.",
    "Un team dedicato si prende cura di ogni soggiorno, che sia una fuga romantica o una vacanza in famiglia, con quell’attenzione personale che fa di una stanza una casa.",
  ],

  highlights: [
    {
      title: "Una casa, non un albergo",
      body: "Tutte le stanze sono sotto lo stesso tetto e nessuna è uguale all’altra: «uniche, accoglienti ed eleganti», per usare le parole della casa.",
    },
    {
      title: "Uno dei quartieri più esclusivi di Roma",
      body: "La casa sorge nella parte di Roma che la struttura stessa descrive come una delle più esclusive della città.",
    },
    {
      title: "Un team dedicato",
      body: "Dal tuo arrivo in poi, un team è a tua disposizione perché il soggiorno sia senza pensieri e su misura per te.",
    },
  ],

  villa: {
    title: "Una villa nella campagna romana",
    body: "Il prossimo indirizzo di El-Even è in arrivo: un rifugio esclusivo nel cuore della campagna romana, con cinque alloggi indipendenti e un grande parco privato.",
    facts: [{ label: "Alloggi" }, { label: "Parco privato", value: "30.000 m²" }, { label: "Contesto", value: "Campagna romana" }],
    alsoPromised: ["Vista sulla campagna", "Prodotti del territorio"],
  },
};

/** The launch list in this language, in the same order as in content/property.ts. */
export const launchBlockers: LaunchBlocker[] = [
  {
    area: "Stanze",
    needed:
      "L’elenco reale delle stanze: nomi, descrizioni, metratura, letti, numero massimo di ospiti, vista, piano, dotazioni. Le quattro stanze oggi in catalogo (Il Giardino, Piano Nobile, La Loggia, L’Altana) sono esempi inventati.",
  },
  {
    area: "La casa",
    needed:
      "L’indirizzo reale della casa e la sua posizione sulla mappa, com’è fatta, i suoi spazi comuni e la sua storia. Tutto ciò che si trova in content/house.ts, compreso l’indirizzo in Viale Parioli, è un esempio.",
  },
  {
    area: "Fotografie",
    needed:
      "Le fotografie della struttura: la casa, il portone, ogni stanza e la sua vista (e, se possibile, un video che accompagna dentro la stanza). Tutte le immagini in public/photos/sample sono foto di repertorio di altri luoghi.",
  },
  {
    area: "Tariffe",
    needed: "Tariffe a notte, soggiorni minimi ed eventuali prezzi stagionali, da inserire a cura del titolare in Staff → Stanze e tariffe.",
  },
  {
    area: "Pagamenti",
    needed: "Un account Stripe intestato alla società di gestione, con attivi i metodi di pagamento da offrire, e le relative chiavi nelle variabili d’ambiente del sito.",
  },
  {
    area: "Condizioni",
    needed:
      "Orari di check-in e check-out, condizioni di cancellazione, regole della casa, gestione dell’imposta di soggiorno. Gli orari si impostano in Staff → Impostazioni; per il resto serve il testo delle condizioni.",
  },
  {
    area: "Aspetti legali",
    needed:
      "Partita IVA, codice CIN e un’informativa privacy verificata per prenotazioni, account e pagamenti. La comunicazione degli ospiti alla Polizia di Stato (Alloggiati Web) resta una procedura manuale.",
  },
  {
    area: "Email",
    needed: "La chiave di un servizio di invio email, perché conferme di prenotazione, reimpostazioni della password e avvisi allo staff vengano effettivamente recapitati.",
  },
  {
    area: "Telefono",
    needed: "Un numero di telefono o WhatsApp, se la struttura desidera pubblicarlo. Il sito di riferimento indica soltanto l’indirizzo email.",
  },
];
