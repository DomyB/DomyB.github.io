import type { HomeMessages } from "../en/home";

export const home: HomeMessages = {
  roomNumbers: ["Nessuna", "Una", "Due", "Tre", "Quattro", "Cinque", "Sei", "Sette", "Otto", "Nove", "Dieci", "Undici", "Dodici"],
  chapters: {
    door: "La soglia",
    house: "La casa",
    rooms: "Le stanze",
    day: "Una giornata",
    streets: "Il quartiere",
    next: "Il seguito",
  },
  hero: {
    eyebrow: "Una casa a Roma",
    line1: "Ospitalità",
    line2: "<accent>fuori dal comune</accent>",
    lead: {
      one: "Una casa, una stanza e una storia che comincia sulla soglia.",
      other: "Una casa, {count} stanze e una storia che comincia sulla soglia.",
    },
    cue: "La storia",
    fallbackImageAlt: "La Fontana di Trevi illuminata, di notte",
  },
  book: {
    heading: "Prenota il soggiorno",
    direct: "Prenoti direttamente con la casa",
  },
  prologue: "Prologo",
  door: {
    storyLink: "La storia della casa",
  },
  house: {
    title: "Una casa, <accent>non</accent> un albergo",
    lead: "Tra il portone e la tua porta c’è una casa da vivere come vuoi: angoli dove leggere, una tavola a cui attardarsi, una scala consumata da un secolo di passi.",
    rowLabel: "Gli spazi della casa, scorri di lato",
    ownDoor: "E poi, la tua porta.",
  },
  rooms: {
    title: { one: "Una stanza, <accent>unica</accent>", other: "{count} stanze, <accent>nessuna uguale all’altra</accent>" },
    lead: "{body} Scegli un piano sul disegno, o un nome.",
    sleeps: { one: "{n} posto letto", other: "{n} posti letto" },
    size: "{n} m²",
    allLink: "Tutte le stanze, a confronto",
  },
  day: {
    title: "Dal primo caffè <accent>all’ultima luce</accent>",
  },
  streets: {
    title: "{place}, <accent>a piedi</accent>",
    lead: "La casa è in {street}, in quello che El-Even considera uno dei quartieri più esclusivi di Roma: residenziale, verde, a pochi minuti dal grande parco; e oltre il parco, il centro storico.",
    mapLink: "Esplora la mappa",
  },
  fallback: {
    heading: "Cosa ti aspetta",
    notListed: "Le stanze non sono ancora presenti sul sito.",
    write: "Scrivici con le tue date: ti risponderemo personalmente con le disponibilità.",
    enquire: "Scrivici un’email",
    enquirySubject: "Richiesta di disponibilità",
  },
  villa: {
    mark: "Prossimamente",
    title: "Il prossimo capitolo si scrive <accent>in campagna</accent>",
    fallbackImageAlt: "Un uomo con un secchio lungo un sentiero, tra alberi alti ed erba selvatica",
  },
  close: {
    mark: "Il tuo capitolo",
    title: "Il resto della storia <accent>lo scrivi tu</accent>",
    canBook: "Scegli le date e la stanza. Prenoti direttamente con la casa, e al resto pensiamo noi.",
    cannotBook: "Scrivici con le tue date: ti risponderemo personalmente.",
    reserve: "Prenota il soggiorno",
    write: "Scrivici",
    sample:
      "Che El-Even sia una casa a Roma è certo. L’indirizzo, le stanze, le tariffe, la storia raccontata in questa pagina e tutte le fotografie sono esempi a scopo dimostrativo, e verranno sostituiti prima della messa online.",
  },
};
