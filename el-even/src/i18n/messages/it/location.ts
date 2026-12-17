import type { LocationMessages } from "../en/location";

export const location: LocationMessages = {
  metaTitle: "Posizione",
  metaDescription: "Dove si trova la casa di El-Even a Roma e cosa c’è intorno. In arrivo una villa nella campagna romana.",
  eyebrow: "Posizione",
  title: ["{place},", "Roma"],
  titleFallback: ["In uno dei quartieri", "più esclusivi di Roma"],
  intro: "Una casa, un indirizzo: {address}. Scegli un luogo per vedere dove si trova rispetto alla casa.",
  introFallback: "El-Even è una casa a Roma. L’indirizzo e le indicazioni per arrivarci ti vengono inviati, con le istruzioni per l’arrivo, a prenotazione effettuata.",
  mapHeading: "La casa e i dintorni",
  sample:
    "Questo indirizzo è un esempio scelto a scopo dimostrativo: El-Even non ha ancora reso noto dove si trova la casa. I luoghi intorno sono reali e le distanze sono misurate dall’indirizzo di esempio.",
  house: {
    heading: "La casa",
    ask: "Se vuoi conoscere il quartiere prima di prenotare, basta chiedere.",
  },
  villa: {
    eyebrow: "Prossimamente",
    heading: "La villa",
    note: "La sua posizione sarà resa nota all’apertura della villa.",
  },
  arrival: {
    heading: "Organizza il tuo arrivo",
    body: "Fai sapere al team come e quando arriverai: ti aiuterà con tutti i dettagli. Se hai già una prenotazione, puoi scrivere anche dal tuo account.",
    subject: "Arrivo",
  },
};
