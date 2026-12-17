import type { HomeMessages } from "../en/home";

export const home: HomeMessages = {
  roomNumbers: ["Keine", "Ein", "Zwei", "Drei", "Vier", "Fünf", "Sechs", "Sieben", "Acht", "Neun", "Zehn", "Elf", "Zwölf"],
  chapters: {
    door: "Die Tür",
    house: "Das Haus",
    rooms: "Die Zimmer",
    day: "Ein Tag hier",
    streets: "Die Straßen",
    next: "Was als Nächstes kommt",
  },
  hero: {
    eyebrow: "Ein Haus in Rom",
    // Soft hyphens let the long word break on narrow screens.
    line1: "Ungewöhnliche Gast\u00ADfreund\u00ADschaft",
    line2: "in <accent>Rom</accent>",
    lead: { one: "Ein Haus, ein Zimmer und eine Geschichte, die an der Tür beginnt.", other: "Ein Haus, {count} Zimmer und eine Geschichte, die an der Tür beginnt." },
    cue: "Die Geschichte",
    fallbackImageAlt: "Der Trevi-Brunnen in Rom, nachts beleuchtet",
  },
  book: {
    heading: "Ihren Aufenthalt buchen",
    direct: "Direkt beim Haus gebucht",
  },
  prologue: "Prolog",
  door: {
    storyLink: "Die Geschichte des Hauses",
  },
  house: {
    title: "Ein Zuhause, <accent>kein</accent> Hotel",
    lead: "Zwischen der Haustür und Ihrer eigenen liegt ein Haus, das Sie ganz nach Belieben nutzen: Räume zum Lesen, ein Tisch zum Verweilen, eine Treppe, ausgetreten von hundert Jahren Schritten.",
    rowLabel: "Räume des Hauses, seitlich blättern",
    ownDoor: "Und dann Ihre eigene Tür.",
  },
  rooms: {
    title: { one: "Ein Zimmer, <accent>ein Unikat</accent>", other: "{count} Zimmer, <accent>keines wie das andere</accent>" },
    lead: "{body} Wählen Sie ein Stockwerk auf der Zeichnung oder einen Namen.",
    sleeps: { one: "{n} Schlafplatz", other: "{n} Schlafplätze" },
    size: "{n} m²",
    allLink: "Alle Zimmer im Vergleich",
  },
  day: {
    title: "Vom ersten Kaffee <accent>bis zum letzten Licht</accent>",
  },
  streets: {
    title: "{place}, <accent>zu Fuß</accent>",
    lead: "Das Haus liegt am {street}, in einem der Viertel, die El-Even zu den exklusivsten Roms zählt: ein grünes Wohnviertel, nur wenige Minuten vom großen Park und der Altstadt dahinter entfernt.",
    mapLink: "Zur Karte",
  },
  fallback: {
    heading: "Was Sie erwartet",
    notListed: "Die Zimmer sind noch nicht online aufgeführt.",
    write: "Schreiben Sie dem Team Ihre Reisedaten; Sie erhalten eine persönliche Antwort mit allem, was frei ist.",
    enquire: "Per E-Mail anfragen",
    enquirySubject: "Anfrage für einen Aufenthalt",
  },
  villa: {
    mark: "Demnächst",
    title: "Das nächste Kapitel spielt <accent>auf dem Land</accent>",
    fallbackImageAlt: "Ein Mann mit einem Eimer auf einem Pfad zwischen hohen Bäumen und wildem Gras",
  },
  close: {
    mark: "Ihr Kapitel",
    title: "Der Rest der Geschichte <accent>gehört Ihnen</accent>",
    canBook: "Wählen Sie Ihre Reisedaten und Ihr Zimmer. Sie buchen direkt beim Haus, um alles Weitere kümmert sich das Team.",
    cannotBook: "Schreiben Sie dem Team Ihre Reisedaten. Sie erhalten eine persönliche Antwort.",
    reserve: "Ihren Aufenthalt buchen",
    write: "Schreiben Sie uns",
    sample:
      "El-Even ist ein Haus in Rom, so viel steht fest. Adresse, Zimmer, Preise, die auf dieser Seite erzählte Geschichte und alle Fotos sind Beispiele zur Demonstration und werden vor dem Start ersetzt.",
  },
};
