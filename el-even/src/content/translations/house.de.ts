import type { House } from "../house";
import type { Translation } from "../localize";

/** The house in this language. Text only; see content/localize.ts. */
export const house: Translation<House> = {
  address: { neighbourhood: "Parioli" },

  images: {
    opening: { alt: "Rom in der Abenddämmerung: die Kuppel des Petersdoms über dem Tiber und seinen Brücken" },
    facade: { alt: "Ein helles, dreigeschossiges Haus mit hölzernen Fensterläden, einem Balkon und einem geschnitzten Portal" },
    key: { alt: "Eine Hand dreht einen langen Eisenschlüssel in einer dunklen Holztür" },
    hall: { alt: "Hohe, offen stehende Türen zu einer Zimmerflucht, mit langen Vorhängen und Parkettboden" },
    salon: { alt: "Eine Fensterbank mit Kissen in einem Erker mit drei hohen Fenstern" },
    table: { alt: "Ein langer Tisch mit grünen Samtstühlen unter einem runden Spiegel" },
    library: { alt: "Alte, in Leder gebundene Bücher auf einem Holzregal" },
    street: { alt: "Fenster mit Läden an ockerfarbenen und terrakottaroten Häusern entlang einer römischen Straße" },
    lane: { alt: "Eine schmale römische Gasse zwischen hohen ockerfarbenen Häusern" },
    villa: { alt: "Ein Bauernhaus zwischen Zypressen auf einem Hügel bei Sonnenaufgang" },
  },

  story: {
    prologue:
      "In Rom gibt es ein Haus mit nur einer Handvoll Zimmern. Keine Lobby, keine nummerierten Flure: eine Haustür, eine Treppe und jemand, der Ihren Namen kennt, noch bevor Sie klingeln.",
    door: {
      title: ["Jeder Aufenthalt beginnt", "mit einem Schlüssel"],
      body: [
        "Sie kommen von der Straße, wie ein Gast der Familie: durch die alte Tür in die kühle Halle, während Ihr Gepäck schon auf dem Weg nach oben ist.",
        "Von diesem Moment an kümmert sich ein eigenes Team um Ihren Aufenthalt, damit sich ein Zimmer in einer fremden Stadt bald wie Ihr eigenes anfühlt.",
      ],
    },
    rooms: {
      body: "Eines auf jeder Etage, vom Garten bis unters Dach. Jedes hat seinen eigenen Charakter, sein eigenes Licht und etwas, das Sie in keinem der anderen finden.",
    },
    day: [
      {
        title: "Morgen",
        body: "Licht durch die Fensterläden, Bettwäsche, aus der Sie nichts heraustreibt, und der erste Kaffee des Tages, so zubereitet, wie die Stadt ihn trinkt: kurz, heiß und ohne Eile.",
        image: { alt: "Ein Espresso in einer braunen Tasse auf einem Marmortisch" },
      },
      {
        title: "Die Stadt zu Fuß",
        body: "Lassen Sie den Stadtplan im Zimmer. Die Straßen rund um das Haus sind zum Gehen gemacht: ockerfarbene Mauern, offene Fensterläden, ein Park am Ende der Straße und, eine kurze Fahrt weiter, das Zentrum.",
        image: { alt: "Eine schmale römische Gasse zwischen hohen ockerfarbenen Häusern" },
      },
      {
        title: "Die goldene Stunde",
        body: "Jeden Abend nimmt Rom für eine Stunde die Farbe von Aprikosen an. Die richtige Zeit, um zurückzukommen, etwas Kühles zu öffnen und ganz bewusst sehr wenig zu tun.",
        image: { alt: "Drei Gläser bernsteinfarbener Wein in der tief stehenden Abendsonne" },
      },
      {
        title: "Das Haus bei Nacht",
        body: "Die Straße wird still. Der Schlüssel steckt noch in Ihrer Tasche, in der Halle brennt Licht, und das Haus gehört Ihnen bis zum Morgen.",
        image: { alt: "Dächer und Kirchenkuppeln Roms unter einem sanften Abendhimmel" },
      },
    ],
    shared: [
      { name: "Der Salon", body: "Eine Fensterbank, eine Wand voller Bücher und niemand, der Sie bittet zu gehen." },
      { name: "Die lange Tafel", body: "Hier beginnen die Morgen, und an manchen Abenden wird eine Flasche geöffnet." },
      { name: "Die Halle", body: "Hohe Türen, altes Parkett und die Treppe zu jedem Zimmer." },
    ],
  },

  nearby: [
    { name: "Villa Borghese", kind: "Park", note: "Roms großer Garten: Schirmpinien, ein See und die Terrasse des Pincio." },
    { name: "Galleria Borghese", kind: "Museum", note: "Bernini und Caravaggio, mit Zeitfenster-Tickets. Buchen Sie im Voraus." },
    { name: "Villa Ada", kind: "Park", note: "Wilder und ruhiger als die Villa Borghese; hier geht das Viertel joggen." },
    { name: "Auditorium Parco della Musica", kind: "Musik", note: "Die drei Konzertsäle von Renzo Piano." },
    { name: "MAXXI", kind: "Museum", note: "Zaha Hadids Museum für die Kunst des 21. Jahrhunderts." },
    { name: "Galleria Nazionale d’Arte Moderna", kind: "Museum", note: "Moderne italienische Malerei am Rand des Parks." },
    { name: "Piazza del Popolo", kind: "Altstadt", note: "Das Nordtor der alten Stadt, hier beginnt das Zentrum." },
    { name: "Spanische Treppe", kind: "Altstadt", note: "Die Piazza di Spagna und die Straßen des Tridente." },
    { name: "Trevi-Brunnen", kind: "Altstadt", note: "Am schönsten früh am Morgen oder spät in der Nacht." },
    { name: "Roma Termini", kind: "Bahnhof", note: "Der Hauptbahnhof, mit dem Expresszug zum Flughafen." },
  ],
};
