import type { LocationMessages } from "../en/location";

export const location: LocationMessages = {
  metaTitle: "Lage",
  metaDescription: "Wo das Haus von El-Even in Rom liegt und was es in der Umgebung gibt. Eine Villa in der römischen Campagna ist in Vorbereitung.",
  eyebrow: "Lage",
  title: ["{place},", "Rom"],
  // Soft hyphen: the long word may break on narrow screens.
  titleFallback: ["In einem der exklusiv\u00ADsten", "Viertel Roms"],
  intro: "Ein Haus, eine Adresse: {address}. Wählen Sie einen Ort, um zu sehen, wo er im Verhältnis zum Haus liegt.",
  introFallback: "El-Even ist ein Haus in Rom. Adresse und Wegbeschreibung erhalten Sie zusammen mit den Hinweisen zur Anreise, sobald Ihr Aufenthalt gebucht ist.",
  mapHeading: "Das Haus und seine Umgebung",
  sample:
    "Diese Adresse ist ein Beispiel zur Demonstration; El-Even hat noch nicht veröffentlicht, wo das Haus liegt. Die Orte in der Umgebung sind echt, ihre Entfernungen sind von der Beispieladresse aus gemessen.",
  house: {
    heading: "Das Haus",
    ask: "Wenn Sie das Viertel vor der Buchung kennen möchten, fragen Sie einfach.",
  },
  villa: {
    eyebrow: "Demnächst",
    heading: "Die Villa",
    note: "Ihre Lage wird bekannt gegeben, sobald die Villa eröffnet.",
  },
  arrival: {
    heading: "Ihre Anreise planen",
    body: "Teilen Sie dem Team mit, wie und wann Sie anreisen, und es hilft Ihnen bei den Einzelheiten. Gäste mit einer Buchung können auch über ihr Konto eine Nachricht senden.",
    subject: "Anreise",
  },
};
