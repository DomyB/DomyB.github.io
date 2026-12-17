import type { LaunchBlocker, Property, Translation } from "../localize";

/** The property facts in this language. Text only; see content/localize.ts. */
export const property: Translation<Property> = {
  tagline: "Ungewöhnliche Gastfreundschaft in Rom",
  promise: "Italienische Authentizität mit Stil",
  city: "Rom",
  country: "Italien",

  introduction: [
    "Ein Haus in Rom und darin eine Handvoll Zimmer: einzigartig, gemütlich und stilvoll, mit der Herzlichkeit italienischer Gastfreundschaft vom ersten Moment an.",
    "Ein eigenes Team kümmert sich um jeden Aufenthalt, ob romantische Auszeit oder Familienurlaub, mit dem persönlichen Service, der ein Zimmer zu einem Zuhause macht.",
  ],

  highlights: [
    {
      title: "Ein Haus, kein Hotel",
      body: "Alle Zimmer liegen unter einem Dach, und jedes ist ein Einzelstück: einzigartig, gemütlich und stilvoll, wie das Haus selbst es beschreibt.",
    },
    {
      title: "In einer der exklusivsten Gegenden Roms",
      body: "Das Haus liegt in dem Teil der Stadt, den es selbst zu den exklusivsten Roms zählt.",
    },
    {
      title: "Ein eigenes Team",
      body: "Von der Anreise an ist ein Team für Sie da, damit Ihr Aufenthalt reibungslos und persönlich verläuft.",
    },
  ],

  villa: {
    title: "Eine Villa in der römischen Campagna",
    body: "Die nächste Adresse von El-Even ist auf dem Weg: ein exklusiver Rückzugsort mitten in der römischen Campagna, mit fünf individuellen Unterkünften und einem großen privaten Park.",
    facts: [{ label: "Unterkünfte" }, { label: "Privater Park", value: "30.000 m²" }, { label: "Lage", value: "Römische Campagna" }],
    alsoPromised: ["Blick über die Landschaft", "Regionale Produkte"],
  },
};

/** The launch list in this language, in the same order as in content/property.ts. */
export const launchBlockers: LaunchBlocker[] = [
  {
    area: "Zimmer",
    needed:
      "Die tatsächliche Liste der Zimmer: Namen, Beschreibungen, Größe, Betten, Belegung, Aussicht, Etage, Ausstattung. Die vier Zimmer im Katalog (Il Giardino, Piano Nobile, La Loggia, L’Altana) sind erfundene Beispiele.",
  },
  {
    area: "Das Haus",
    needed:
      "Die tatsächliche Adresse des Hauses und seine Position auf der Karte, wie das Haus aussieht, seine Gemeinschaftsräume und seine Geschichte. Alles in content/house.ts, einschließlich der Adresse am Viale Parioli, ist ein Beispiel.",
  },
  {
    area: "Fotografie",
    needed:
      "Eigene Fotos des Hauses, seiner Tür, jedes Zimmers und seiner Aussicht (idealerweise auch Videoaufnahmen beim Betreten). Alles in public/photos/sample sind Stockfotos, die andere Orte zeigen.",
  },
  {
    area: "Preise",
    needed: "Übernachtungspreise, Mindestaufenthalte und gegebenenfalls saisonale Preise, vom Inhaber einzutragen unter Staff → Zimmer & Preise.",
  },
  {
    area: "Zahlungen",
    needed: "Ein Stripe-Konto für die Betreibergesellschaft, mit den gewünschten Zahlungsarten aktiviert, und dessen Schlüssel in den Umgebungsvariablen.",
  },
  {
    area: "Richtlinien",
    needed:
      "Check-in- und Check-out-Zeiten, Stornobedingungen, Hausordnung, Umgang mit der städtischen Kurtaxe. Die Zeiten werden unter Staff → Einstellungen festgelegt; für den Rest werden schriftliche Richtlinien benötigt.",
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
