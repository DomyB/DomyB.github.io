import type { HomeMessages } from "../en/home";

export const home: HomeMessages = {
  roomNumbers: ["Nessuna", "Una", "Due", "Tre", "Quattro", "Cinque", "Sei", "Sette", "Otto", "Nove", "Dieci", "Undici", "Dodici"],
  chapters: {
    door: "La porta",
    house: "La casa",
    rooms: "Le stanze",
    day: "Un giorno qui",
    streets: "Le strade",
    next: "Ciò che verrà",
  },
  hero: {
    eyebrow: "Una casa a Roma",
    line1: "Ospitalità insolita",
    line2: "a <accent>Roma</accent>",
    lead: { one: "Una casa, una stanza e una storia che comincia dalla porta.", other: "Una casa, {count} stanze e una storia che comincia dalla porta." },
    cue: "La storia",
    fallbackImageAlt: "La Fontana di Trevi a Roma, illuminata di notte",
  },
  book: {
    heading: "Prenota il tuo soggiorno",
    direct: "Prenoti direttamente con la casa",
  },
  prologue: "Prologo",
  door: {
    storyLink: "La storia della casa",
  },
  house: {
    title: "Una casa, <accent>non</accent> un albergo",
    lead: "Tra il portone e la porta della tua stanza c’è una casa da vivere come preferisci: angoli dove leggere, una tavola a cui attardarsi, una scala consumata da un secolo di passi.",
    rowLabel: "Gli spazi della casa, scorri di lato",
    ownDoor: "E poi, la tua porta.",
  },
  rooms: {
    title: { one: "Una stanza, <accent>unica</accent>", other: "{count} stanze, <accent>tutte diverse</accent>" },
    lead: "{body} Scegli un piano sul disegno, oppure un nome.",
    sleeps: { one: "{n} posto letto", other: "{n} posti letto" },
    size: "{n} m²",
    allLink: "Tutte le stanze, una accanto all’altra",
  },
  day: {
    title: "Dal primo caffè <accent>all’ultima luce</accent>",
  },
  streets: {
    title: "{place}, <accent>a piedi</accent>",
    lead: "La casa è in {street}, in uno dei quartieri che El-Even definisce i più esclusivi di Roma: residenziale, verde, a pochi minuti dal grande parco e, più in là, dal centro storico.",
    mapLink: "Esplora la mappa",
  },
  fallback: {
    heading: "Cosa aspettarsi",
    notListed: "Le stanze non sono ancora pubblicate online.",
    write: "Scrivi al team con le tue date: ti risponderanno personalmente con le disponibilità.",
    enquire: "Scrivici via email",
    enquirySubject: "Richiesta di soggiorno",
  },
  villa: {
    mark: "Prossimamente",
    title: "Il prossimo capitolo è <accent>in campagna</accent>",
    fallbackImageAlt: "Un uomo con un secchio lungo un sentiero tra alberi alti ed erba selvatica",
  },
  close: {
    mark: "Il tuo capitolo",
    title: "Il resto della storia <accent>è tuo</accent>",
    canBook: "Scegli le date e la stanza. Prenoti direttamente con la casa, e al resto pensa il team.",
    cannotBook: "Scrivi al team con le tue date. Ti risponderanno personalmente.",
    reserve: "Prenota il tuo soggiorno",
    write: "Scrivici",
    sample:
      "El-Even è una casa a Roma: questo è confermato. L’indirizzo, le stanze, le tariffe, la storia raccontata in questa pagina e tutte le fotografie sono esempi dimostrativi e saranno sostituiti prima del lancio.",
  },
};
