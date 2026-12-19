import type { LocationMessages } from "../en/location";

export const location: LocationMessages = {
  metaTitle: "Dove siamo",
  metaDescription: "Dove si trova la casa di El-Even a Roma e cosa c’è nei dintorni. Presto anche una villa nella campagna romana.",
  eyebrow: "Dove siamo",
  title: ["{place},", "Roma"],
  titleFallback: ["In uno dei quartieri", "più esclusivi di Roma"],
  intro: "Una casa, un indirizzo: {address}. Scegli un luogo per vedere dove si trova rispetto alla casa.",
  introFallback: "El-Even è una casa a Roma. L’indirizzo e le indicazioni per raggiungerla ti arrivano insieme alle istruzioni per l’arrivo, una volta prenotato il soggiorno.",
  mapHeading: "La casa e i suoi dintorni",
  sample:
    "Questo indirizzo è un esempio scelto a scopo dimostrativo: El-Even non ha ancora reso noto dove si trova la casa. I luoghi intorno sono reali, e le distanze sono calcolate dall’indirizzo di esempio.",
  house: {
    heading: "La casa",
    ask: "Vuoi conoscere il quartiere prima di prenotare? Chiedi pure.",
  },
  villa: {
    eyebrow: "Prossimamente",
    heading: "La villa",
    note: "Il luogo verrà reso noto all’apertura della villa.",
  },
  arrival: {
    heading: "Il tuo arrivo",
    body: "Facci sapere come e quando arrivi: ti aiuteremo noi con i dettagli. Se hai già prenotato, puoi scriverci anche dal tuo account.",
    subject: "Arrivo",
  },
};
