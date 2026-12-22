import type { Translation } from "../localize";
import type { UnitContent } from "../units";

/** The rooms in this language, by slug. Text only; see content/localize.ts. */
export const units: Record<string, Translation<UnitContent>> = {
  "il-giardino": {
    mood: "Grün, ruhig, ebenerdig",
    summary: "Das Zimmer im Erdgeschoss, mit eigener Tür zum Gartenhof – die ruhigste Ecke des Hauses.",
    description: [
      "Hinter der alten Holztür am Ende des Gartenhofs: ein helles, schlichtes Zimmer mit einem Bett aus Nussbaum, weißer Bettwäsche und einem Fenster voller Laub.",
      "Die Überraschung ist das Bad, noch immer in seinem ursprünglichen Salbeigrün gefliest. Der Morgen beginnt hier mit dem Garten, nicht mit der Straße.",
    ],
    specs: {
      beds: "Queensize-Bett",
      view: "Auf den Gartenhof",
      floor: "Erdgeschoss, eigener Eingang",
    },
    amenities: ["Eigene Tür zum Garten", "Klimaanlage", "Schnelles WLAN", "Espressomaschine", "Schreibtisch", "Walk-in-Dusche", "Bettwäsche und Handtücher", "Tägliche Zimmerreinigung"],
    images: [
      { alt: "Eine helle Schlafzimmerecke: weiße Bettwäsche, eine Kupferlampe und ein hohes Fenster mit hellen Vorhängen" },
      { alt: "Eine alte Holztür mit einem Kranz in einer von Blättern überwachsenen Mauer" },
      { alt: "Ein Kopfteil aus Nussbaum und ein runder Nachttisch mit Kupferlampe" },
      { alt: "Eine Lesebrille auf einem aufgeschlagenen Buch, liegen gelassen auf einer weißen Tagesdecke" },
      { alt: "Ein salbeigrün gefliestes Bad, an der Tür hängt ein seidener Morgenmantel" },
    ],
    tour: [
      { line: "Hier kommt der Morgen aus dem Garten herein, nicht von der Straße." },
      { line: "Ein Bett aus Nussbaum, weiße Wäsche, eine Lampe, die für Sie brennt." },
      { line: "Die ruhigste Ecke des Hauses – genau richtig, um das Buch zu Ende zu lesen." },
      { line: "Und die Überraschung: das Bad, noch immer in seinem ursprünglichen Salbeigrün." },
    ],
    stepInside: {
      frames: [{ caption: "Durch die Gartentür" }, { caption: "Hinein ins Morgenlicht" }, { caption: "Das grüne Bad" }],
    },
  },
  "piano-nobile": {
    mood: "Großzügig, mit Balkon",
    summary: "Das wichtigste Zimmer des Hauses, im ersten Stock: hohe Decken, bodenlange Vorhänge und der Balkon über der Haustür.",
    description: [
      "Um dieses Zimmer herum wurde das Haus gebaut. Hohe Fenster hinter schweren Vorhängen, ein Sofa mit Knopfheftung am Fußende des Bettes und gleich nebenan ein eigenes Wohnzimmer.",
      "Öffnen Sie die Fensterläden, und Sie stehen über der Straße, auf Augenhöhe mit dem Palazzo gegenüber. Wie gemacht für ein Paar, das Platz sucht, oder für eine kleine Familie.",
    ],
    specs: {
      beds: "Kingsize-Bett, Schlafsofa für zwei",
      view: "Auf die Straße, vom Balkon",
      floor: "Erster Stock",
    },
    amenities: ["Balkon zur Straße", "Separates Wohnzimmer", "Klimaanlage", "Schnelles WLAN", "Espressomaschine", "Badewanne mit Messingarmaturen", "Bettwäsche und Handtücher", "Tägliche Zimmerreinigung"],
    images: [
      { alt: "Schlafzimmer mit einem Sofa mit Knopfheftung am Fußende des Bettes und raumhohen Vorhängen" },
      { alt: "Eine Hand dreht einen langen eisernen Schlüssel in einer dunklen Holztür" },
      { alt: "Wohnzimmer mit rotem Sessel und einem großen Fenster zu einem ockerfarbenen Palazzo" },
      { alt: "Ein patinierter Messinghahn über einer weißen Badewanne" },
      { alt: "Fensterläden an ocker- und terrakottafarbenen Häusern entlang einer römischen Straße" },
    ],
    tour: [
      { line: "Um dieses Zimmer herum wurde das Haus gebaut: hohe Decken, bodenlange Vorhänge." },
      { line: "Gleich nebenan ein Wohnzimmer, das nur Ihnen gehört." },
      { line: "Lassen Sie sich ein Bad ein. Diese Messinghähne haben schon längere Tage gesehen." },
      { line: "Dann öffnen Sie die Läden: Vom Balkon aus liegt Ihnen die ganze Straße zu Füßen." },
    ],
    stepInside: {
      frames: [{ caption: "Der Schlüssel dreht sich" }, { caption: "Ein paar Schritte ins Zimmer" }, { caption: "Und vom Balkon: die Straße" }],
    },
  },
  "la-loggia": {
    mood: "Dunkles Holz, Steinwanne",
    summary: "Im zweiten Stock, hinter dunklen Läden: ein Zimmer zum Ausschlafen, mit einer tiefen Steinwanne, in der der Tag ausklingt.",
    description: [
      "Ein stilles Zimmer hoch oben im zweiten Stock: ein vertäfeltes Kopfteil, Messinglampen und Fensterläden, die den Nachmittag ganz draußen lassen.",
      "Eine kleine Sitzecke in hellem Leinen blickt auf die Straße. Die frei stehende Steinwanne ist der Grund, weshalb Gäste gezielt nach diesem Zimmer fragen.",
    ],
    specs: {
      beds: "Kingsize-Bett, Tagesbett für eine Person",
      floor: "Zweiter Stock",
    },
    amenities: ["Frei stehende Steinwanne", "Sitzecke", "Klimaanlage", "Schnelles WLAN", "Espressomaschine", "Verdunkelnde Fensterläden", "Bettwäsche und Handtücher", "Tägliche Zimmerreinigung"],
    images: [
      { alt: "Schlafzimmer mit vertäfeltem Kopfteil, Wandleuchten aus Messing und dunklen Fensterläden" },
      { alt: "Ein schmiedeeiserner Griff an einer alten, mit Nägeln beschlagenen Tür" },
      { alt: "Helles Leinensofa mit Strickdecke, gerahmte Drucke und Beistelltische aus Holz" },
      { alt: "Weißer Tisch und Stühle an einem Fenster mit zarten Vorhängen" },
      { alt: "Frei stehende Steinwanne neben einer Palme in einem ummauerten Bad" },
    ],
    tour: [
      { line: "Dunkles Holz, Messinglampen. Läden zu, und der Nachmittag bleibt draußen." },
      { line: "Eine Ecke in hellem Leinen, für die Stunde, in der niemand nach Ihnen sucht." },
      { line: "Ein Tisch am Fenster, für zwei Kaffee und keine Pläne." },
      { line: "Und deshalb fragen Gäste nach genau diesem Zimmer: die Wanne aus Stein." },
    ],
    stepInside: {
      frames: [{ caption: "An der Tür" }, { caption: "Die Läden halb geschlossen" }, { caption: "Die Steinwanne" }],
    },
  },
  altana: {
    mood: "Unterm Dach, über der Stadt",
    summary: "Das Zimmer unter dem Dach, mit eigener Terrasse und Blick über die Stadt bis zur Kuppel des Petersdoms.",
    description: [
      "Ganz oben an der Treppe: ein niedriges Bett in weißem Leinen, warme Naturtöne und ein kleines Wohnzimmer im Schein von Rattanlampen.",
      "Für die Terrasse lohnt sich der Aufstieg. Im ersten Licht steht die Kuppel des Petersdoms klar über den Dächern.",
    ],
    specs: {
      beds: "Kingsize-Bett",
      view: "Über die Stadt bis zum Petersdom, von der Terrasse",
      floor: "Dachgeschoss",
    },
    amenities: ["Eigene Dachterrasse", "Wohnzimmer", "Klimaanlage", "Schnelles WLAN", "Espressomaschine", "Regendusche", "Bettwäsche und Handtücher", "Tägliche Zimmerreinigung"],
    images: [
      { alt: "Niedriges Bett mit weißer Bettwäsche auf einem Gestell aus hellem Holz" },
      { alt: "Eine Laterne über einer Tür mit Fensterläden in einer zartrosa Mauer" },
      { alt: "Wohnzimmer in warmen Naturtönen mit Pendelleuchten aus Rattan und einem grauen Sofa" },
      { alt: "Dächer und Kirchenkuppeln Roms unter einem sanften Abendhimmel" },
      { alt: "Die Kuppel des Petersdoms bei Sonnenaufgang, hinter gemeißelten Steinfiguren" },
    ],
    tour: [
      { line: "Ganz oben an der Treppe: ein niedriges Bett und helle, warme Farben." },
      { line: "Rattanlampen, ein Sofa, und unten wird die Stadt still." },
      { line: "Öffnen Sie die Tür zur Terrasse: die Dächer Roms, alle auf einmal." },
      { line: "Im ersten Licht steht die Kuppel des Petersdoms klar über den Dächern." },
    ],
    stepInside: {
      frames: [{ caption: "Unter der Laterne" }, { caption: "Hinauf ins Zimmer" }, { caption: "Hinaus auf die Terrasse" }],
    },
  },
};
