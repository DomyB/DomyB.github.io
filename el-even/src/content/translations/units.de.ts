import type { Translation } from "../localize";
import type { UnitContent } from "../units";

/** The rooms in this language, by slug. Text only; see content/localize.ts. */
export const units: Record<string, Translation<UnitContent>> = {
  "il-giardino": {
    mood: "Grün, ruhig, ebenerdig",
    summary: "Das Zimmer im Erdgeschoss, mit eigener Tür zum Gartenhof. Die ruhigste Ecke des Hauses.",
    description: [
      "Hinter der alten Holztür am Ende des Gartenhofs: ein helles, schlichtes Zimmer mit einem Bett aus Nussbaum, weißer Bettwäsche und einem Fenster voller Blätter.",
      "Die Überraschung ist das Bad, noch immer mit seinen originalen salbeigrünen Fliesen. Hier beginnt der Morgen mit dem Garten, nicht mit der Straße.",
    ],
    specs: {
      beds: "Queensize-Bett",
      view: "Der Gartenhof",
      floor: "Erdgeschoss, eigener Eingang",
    },
    amenities: ["Eigene Tür zum Garten", "Klimaanlage", "Schnelles WLAN", "Espressomaschine", "Schreibtisch", "Begehbare Dusche", "Bettwäsche und Handtücher", "Tägliche Zimmerreinigung"],
    images: [
      { alt: "Eine helle Ecke des Schlafzimmers: weiße Bettwäsche, eine Kupferlampe und ein hohes Fenster mit hellen Vorhängen" },
      { alt: "Eine alte Holztür mit einem Kranz in einer von Blättern überwucherten Mauer" },
      { alt: "Ein Kopfteil aus Nussbaum und ein runder Nachttisch mit Kupferlampe" },
      { alt: "Eine Lesebrille auf einem aufgeschlagenen Buch, liegen gelassen auf einer weißen Tagesdecke" },
      { alt: "Ein salbeigrün gefliestes Bad, an der Tür hängt ein Morgenmantel aus Seide" },
    ],
    stepInside: {
      frames: [{ caption: "Durch die Gartentür" }, { caption: "Hinein ins Morgenlicht" }, { caption: "Das grüne Bad" }],
    },
  },
  "piano-nobile": {
    mood: "Das große Zimmer, mit Balkon",
    summary: "Das Hauptzimmer des Hauses, im ersten Stock: hohe Decken, bodenlange Vorhänge und der Balkon über der Haustür.",
    description: [
      "Das Zimmer, um das herum das Haus gebaut wurde. Hohe Fenster mit schweren Vorhängen, ein Sofa mit Knopfheftung am Fußende des Bettes und nebenan ein eigenes Wohnzimmer.",
      "Öffnen Sie die Fensterläden, und Sie stehen über der Straße, auf Augenhöhe mit dem Palazzo gegenüber. Ideal für ein Paar, das Platz sucht, oder für eine kleine Familie.",
    ],
    specs: {
      beds: "Kingsize-Bett, Doppelschlafsofa",
      view: "Die Straße, vom Balkon aus",
      floor: "Erster Stock",
    },
    amenities: ["Balkon zur Straße", "Separates Wohnzimmer", "Klimaanlage", "Schnelles WLAN", "Espressomaschine", "Badewanne mit Messingarmaturen", "Bettwäsche und Handtücher", "Tägliche Zimmerreinigung"],
    images: [
      { alt: "Schlafzimmer mit einem Sofa mit Knopfheftung am Fußende des Bettes und raumhohen Vorhängen" },
      { alt: "Eine Hand dreht einen langen Eisenschlüssel in einer dunklen Holztür" },
      { alt: "Wohnzimmer mit einem roten Sessel und einem großen Fenster zu einem ockerfarbenen Palazzo" },
      { alt: "Patinierte Messingarmatur über einer weißen Badewanne" },
      { alt: "Fenster mit Läden an ockerfarbenen und terrakottaroten Häusern entlang einer römischen Straße" },
    ],
    stepInside: {
      frames: [{ caption: "Der Schlüssel dreht sich" }, { caption: "Ein paar Schritte ins Zimmer" }, { caption: "Und vom Balkon aus: die Straße" }],
    },
  },
  "la-loggia": {
    mood: "Dunkles Holz, Steinbadewanne",
    summary: "Im zweiten Stock, hinter dunklen Fensterläden: ein Zimmer für langen Schlaf, mit einer tiefen Steinbadewanne, in der der Tag ausklingt.",
    description: [
      "Ein ruhiges Zimmer hoch oben im zweiten Stock: ein vertäfeltes Kopfteil, Messinglampen und Fensterläden, die den Nachmittag vollständig aussperren.",
      "Eine kleine Sitzecke in hellem Leinen blickt auf die Straße. Die freistehende Steinbadewanne ist der Grund, warum Gäste nach diesem Zimmer ausdrücklich fragen.",
    ],
    specs: {
      beds: "Kingsize-Bett, Einzel-Tagesbett",
      floor: "Zweiter Stock",
    },
    amenities: ["Freistehende Steinbadewanne", "Sitzecke", "Klimaanlage", "Schnelles WLAN", "Espressomaschine", "Verdunkelnde Fensterläden", "Bettwäsche und Handtücher", "Tägliche Zimmerreinigung"],
    images: [
      { alt: "Schlafzimmer mit vertäfeltem Kopfteil, Wandleuchten aus Messing und dunklen Fensterläden" },
      { alt: "Schmiedeeiserner Griff an einer alten, mit Nägeln beschlagenen Tür" },
      { alt: "Helles Leinensofa mit Strickdecke, gerahmten Drucken und Beistelltischen aus Holz" },
      { alt: "Weißer Tisch und Stühle neben einem Fenster mit durchscheinenden Vorhängen" },
      { alt: "Freistehende Steinbadewanne neben einer Palme in einem ummauerten Bad" },
    ],
    stepInside: {
      frames: [{ caption: "An der Tür" }, { caption: "Die Läden halb geschlossen" }, { caption: "Die Steinbadewanne" }],
    },
  },
  altana: {
    mood: "Unterm Dach, über der Stadt",
    summary: "Das Zimmer unter dem Dach, mit eigener Terrasse und Blick über die Stadt bis zur Kuppel des Petersdoms.",
    description: [
      "Oben an der Treppe: ein niedriges Bett in weißem Leinen, warme Naturtöne und ein kleines Wohnzimmer im Licht von Rattanlampen.",
      "Die Terrasse ist der Grund für den Aufstieg. Im ersten Licht steht die Kuppel des Petersdoms klar über den Dächern.",
    ],
    specs: {
      beds: "Kingsize-Bett",
      view: "Die Stadt und der Petersdom, von der Terrasse aus",
      floor: "Dachgeschoss",
    },
    amenities: ["Private Dachterrasse", "Wohnzimmer", "Klimaanlage", "Schnelles WLAN", "Espressomaschine", "Regendusche", "Bettwäsche und Handtücher", "Tägliche Zimmerreinigung"],
    images: [
      { alt: "Niedriges Bett mit weißer Bettwäsche auf einem Rahmen aus hellem Holz" },
      { alt: "Laterne über einer Tür mit Fensterläden in einer blassrosa Mauer" },
      { alt: "Wohnzimmer in warmen Naturtönen mit Rattan-Pendelleuchten und einem grauen Sofa" },
      { alt: "Dächer und Kirchenkuppeln Roms unter einem sanften Abendhimmel" },
      { alt: "Die Kuppel des Petersdoms bei Sonnenaufgang, hinter gemeißelten Steinfiguren" },
    ],
    stepInside: {
      frames: [{ caption: "Unter der Laterne" }, { caption: "Hinauf ins Zimmer" }, { caption: "Hinaus auf die Terrasse" }],
    },
  },
};
