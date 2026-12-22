import type { HomeMessages } from "../en/home";

export const home: HomeMessages = {
  roomNumbers: ["Keine", "Ein", "Zwei", "Drei", "Vier", "Fünf", "Sechs", "Sieben", "Acht", "Neun", "Zehn", "Elf", "Zwölf"],
  chapters: {
    door: "Die Tür",
    house: "Das Haus",
    day: "Ein Tag bei uns",
    streets: "Das Viertel",
    next: "Ausblick",
  },
  hero: {
    eyebrow: "Ein Haus in Rom",
    line1: "Anders zu Gast",
    line2: "in <accent>Rom</accent>",
    lead: {
      one: "Ein Haus, ein Zimmer – und eine Geschichte, die an der Haustür beginnt.",
      other: "Ein Haus, {count} Zimmer – und eine Geschichte, die an der Haustür beginnt.",
    },
    cue: "Die Geschichte",
    enter: "Treten Sie ein",
    fallbackImageAlt: "Der Trevi-Brunnen in Rom, nachts angestrahlt",
  },
  book: {
    heading: "Aufenthalt reservieren",
    direct: "Direkt beim Haus gebucht",
  },
  prologue: "Prolog",
  door: {
    storyLink: "Die Geschichte des Hauses",
  },
  house: {
    title: "Ein Zuhause, <accent>kein</accent> Hotel",
  },
  rooms: {
    lead: "{body} Tippen Sie auf eine Etage und treten Sie ein.",
    sleeps: { one: "Für {n} Gast", other: "Für {n} Gäste" },
    size: "{n} m²",
    allLink: "Alle Zimmer im Vergleich",
  },
  day: {
    title: "Vom ersten Kaffee <accent>bis zum letzten Licht</accent>",
  },
  streets: {
    title: "{place}, <accent>zu Fuß</accent>",
    lead: "Das Haus steht am {street}, in einem der Viertel, die El-Even zu den exklusivsten Roms zählt: ein grünes Wohnviertel, nur wenige Minuten vom großen Park und von der Altstadt dahinter.",
    mapLink: "Zur Karte",
  },
  fallback: {
    heading: "Was Sie erwartet",
    notListed: "Die Zimmer stehen noch nicht online.",
    write: "Schreiben Sie uns Ihre Reisedaten – unser Team antwortet Ihnen persönlich und sagt Ihnen, was frei ist.",
    enquire: "Per E-Mail anfragen",
    enquirySubject: "Anfrage zu einem Aufenthalt",
  },
  villa: {
    mark: "Demnächst",
    title: "Das nächste Kapitel spielt <accent>auf dem Land</accent>",
    fallbackImageAlt: "Ein Mann trägt einen Eimer über einen Pfad zwischen hohen Bäumen und wildem Gras",
  },
  close: {
    mark: "Ihr Kapitel",
    title: "Den Rest der Geschichte <accent>schreiben Sie</accent>",
    canBook: "Wählen Sie Ihre Reisedaten und Ihr Zimmer. Sie buchen direkt beim Haus, alles Weitere übernimmt unser Team.",
    cannotBook: "Schreiben Sie uns Ihre Reisedaten. Wir antworten Ihnen persönlich.",
    reserve: "Aufenthalt buchen",
    write: "Schreiben Sie uns",
    sample:
      "Dass El-Even ein Haus in Rom ist, steht fest. Adresse, Zimmer und Preise, die Geschichte auf dieser Seite und sämtliche Fotos sind dagegen Beispiele zur Veranschaulichung und werden vor dem Start ersetzt.",
  },
};
