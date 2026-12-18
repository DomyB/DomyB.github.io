import type { LaunchBlocker, Property, Translation } from "../localize";

/** The property facts in this language. Text only; see content/localize.ts. */
export const property: Translation<Property> = {
  tagline: "Anders zu Gast in Rom",
  promise: "Echt italienisch, mit Stil",
  city: "Rom",
  country: "Italien",

  introduction: [
    "Ein Haus in Rom und darin eine Handvoll Zimmer: einzigartig, behaglich und stilvoll – und vom ersten Moment an mit der Herzlichkeit italienischer Gastfreundschaft.",
    "Ob romantische Auszeit oder Familienurlaub: Ein eigenes Team kümmert sich um jeden Aufenthalt, mit jener persönlichen Aufmerksamkeit, die aus einem Zimmer ein Zuhause macht.",
  ],

  highlights: [
    {
      title: "Ein Haus, kein Hotel",
      body: "Alle Zimmer liegen unter einem Dach, und jedes ist ein Einzelstück – einzigartig, behaglich und stilvoll, wie das Haus es selbst beschreibt.",
    },
    {
      title: "Eine der ersten Adressen Roms",
      body: "Das Haus liegt in einem Teil der Stadt, den El-Even selbst zu den exklusivsten Roms zählt.",
    },
    {
      title: "Ein Team ganz für Sie",
      body: "Vom Moment Ihrer Ankunft an ist ein Team für Sie da, damit Ihr Aufenthalt reibungslos und persönlich verläuft.",
    },
  ],

  villa: {
    title: "Eine Villa in der römischen Campagna",
    body: "Die nächste Adresse von El-Even ist bereits in Vorbereitung: ein exklusiver Rückzugsort mitten in der römischen Campagna, mit fünf individuellen Unterkünften und einem großen privaten Park.",
    facts: [{ label: "Unterkünfte" }, { label: "Privater Park", value: "30.000 m²" }, { label: "Lage", value: "Römische Campagna" }],
    alsoPromised: ["Blick über die Landschaft", "Produkte aus der Region"],
  },
};

/** The launch list in this language, in the same order as in content/property.ts. */
export const launchBlockers: LaunchBlocker[] = [
  {
    area: "Zimmer",
    needed:
      "Die echte Zimmerliste: Namen, Beschreibungen, Größe, Betten, Belegung, Aussicht, Etage, Ausstattung. Die vier Zimmer im Katalog (Il Giardino, Piano Nobile, La Loggia, L’Altana) sind erfundene Beispiele.",
  },
  {
    area: "Das Haus",
    needed:
      "Die echte Adresse des Hauses und seine Position auf der Karte, wie das Haus aussieht, seine gemeinsamen Räume und seine Geschichte. Alles in content/house.ts, auch die Adresse am Viale Parioli, ist ein Beispiel.",
  },
  {
    area: "Fotos",
    needed:
      "Eigene Fotos des Hauses, seiner Tür, jedes Zimmers und seiner Aussicht (idealerweise auch Videoaufnahmen beim Betreten). Alles in public/photos/sample sind Stockfotos, die andere Orte zeigen.",
  },
  {
    area: "Preise",
    needed: "Preise pro Nacht, Mindestaufenthalte und gegebenenfalls Saisonpreise, vom Inhaber im Backoffice unter Zimmer & Preise einzutragen.",
  },
  {
    area: "Zahlungen",
    needed: "Ein Stripe-Konto für die Betreibergesellschaft, mit den gewünschten Zahlungsarten aktiviert, und dessen Schlüssel in den Umgebungsvariablen.",
  },
  {
    area: "Richtlinien",
    needed:
      "Check-in- und Check-out-Zeiten, Stornobedingungen, Hausordnung, Umgang mit der städtischen Übernachtungssteuer. Die Zeiten werden im Backoffice unter Einstellungen festgelegt; für den Rest braucht es schriftliche Richtlinien.",
  },
  {
    area: "Rechtliches",
    needed:
      "Umsatzsteuer-ID, CIN-Code und eine Datenschutzerklärung, die für Buchungen, Konten und Zahlungen geprüft ist. Die Gästemeldung über das Polizeiportal (Alloggiati Web) bleibt ein manueller Vorgang.",
  },
  {
    area: "E-Mail",
    needed: "Ein Schlüssel für einen E-Mail-Dienst, damit Bestätigungen, Links zum Zurücksetzen des Passworts und Benachrichtigungen an das Team zugestellt werden.",
  },
  {
    area: "Telefon",
    needed: "Eine Telefon- oder WhatsApp-Nummer, falls das Haus eine veröffentlichen möchte. Die Referenz-Website nennt nur eine E-Mail-Adresse.",
  },
];
