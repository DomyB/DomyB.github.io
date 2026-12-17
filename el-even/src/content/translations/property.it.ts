import type { LaunchBlocker, Property, Translation } from "../localize";

/** The property facts in this language. Text only; see content/localize.ts. */
export const property: Translation<Property> = {
  tagline: "Ospitalità insolita a Roma",
  promise: "Autenticità italiana con stile",
  city: "Roma",
  country: "Italia",

  introduction: [
    "Una casa a Roma e, al suo interno, poche stanze: uniche, accoglienti ed eleganti, con il calore dell’ospitalità italiana fin dal tuo arrivo.",
    "Un team dedicato si prende cura di ogni soggiorno, che sia una fuga romantica o una vacanza in famiglia, con quel servizio personale che fa sentire una stanza come casa.",
  ],

  highlights: [
    {
      title: "Una casa, non un hotel",
      body: "Tutte le stanze sono sotto lo stesso tetto e ognuna è diversa dalle altre: unica, accogliente ed elegante, per dirla con le parole della struttura.",
    },
    {
      title: "Una delle zone più esclusive di Roma",
      body: "La casa si trova nella parte della città che la struttura descrive come una delle più esclusive di Roma.",
    },
    {
      title: "Un team dedicato",
      body: "Dal momento dell’arrivo, un team è a tua disposizione perché il soggiorno sia impeccabile e personale.",
    },
  ],

  villa: {
    title: "Una villa nella campagna romana",
    body: "Il prossimo indirizzo di El-Even è in arrivo: un rifugio esclusivo nel cuore della campagna romana, con cinque alloggi indipendenti e un grande parco privato.",
    facts: [{ label: "Alloggi" }, { label: "Parco privato", value: "30.000 m²" }, { label: "Luogo", value: "Campagna romana" }],
    alsoPromised: ["Vista sulla campagna", "Prodotti del territorio"],
  },
};

/** The launch list in this language, in the same order as in content/property.ts. */
export const launchBlockers: LaunchBlocker[] = [
  {
    area: "Camere",
    needed:
      "L’elenco reale delle camere: nomi, descrizioni, metratura, letti, numero massimo di ospiti, vista, piano, dotazioni. Le quattro camere oggi in catalogo (Il Giardino, Piano Nobile, La Loggia, L’Altana) sono esempi inventati.",
  },
  {
    area: "La casa",
    needed:
      "L’indirizzo reale della casa e la sua posizione sulla mappa, com’è fatta la casa, i suoi spazi comuni e la sua storia. Tutto ciò che si trova in content/house.ts, compreso l’indirizzo in Viale Parioli, è un esempio.",
  },
  {
    area: "Fotografie",
    needed:
      "Fotografie vere della struttura: la casa, il portone, ogni camera e la sua vista (e, se possibile, un video che entra nella camera). Tutte le immagini in public/photos/sample sono foto di repertorio che mostrano altri luoghi.",
  },
  {
    area: "Tariffe",
    needed: "Tariffe a notte, soggiorni minimi ed eventuali prezzi stagionali, da inserire a cura del proprietario in Staff → Camere e tariffe.",
  },
  {
    area: "Pagamenti",
    needed: "Un account Stripe intestato alla società di gestione, con attivati i metodi di pagamento che si vogliono offrire, e le relative chiavi inserite nelle variabili d’ambiente del sito.",
  },
  {
    area: "Condizioni",
    needed:
      "Orari di check-in e check-out, condizioni di cancellazione, regole della casa, gestione dell’imposta di soggiorno comunale. Gli orari si impostano in Staff → Impostazioni; per il resto serve il testo scritto delle condizioni.",
  },
  {
    area: "Aspetti legali",
    needed:
      "Partita IVA, codice CIN e un’informativa sulla privacy verificata per prenotazioni, account e pagamenti. La comunicazione degli ospiti al portale della Polizia di Stato (Alloggiati Web) resta una procedura manuale.",
  },
  {
    area: "Email",
    needed: "La chiave di un servizio di invio email, perché conferme di prenotazione, reimpostazioni della password e avvisi allo staff vengano effettivamente recapitati.",
  },
  {
    area: "Telefono",
    needed: "Un numero di telefono o di WhatsApp, se la struttura desidera pubblicarlo. Il sito di riferimento indica soltanto l’indirizzo email.",
  },
];
