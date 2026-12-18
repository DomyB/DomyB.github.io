import type { House } from "../house";
import type { Translation } from "../localize";

/** The house in this language. Text only; see content/localize.ts. */
export const house: Translation<House> = {
  address: { neighbourhood: "Parioli" },

  images: {
    opening: { alt: "Rom in der Abenddämmerung: die Kuppel des Petersdoms über dem Tiber und seinen Brücken" },
    facade: { alt: "Ein helles, dreigeschossiges Haus mit Holzläden, einem Balkon und einem geschnitzten Portal" },
    key: { alt: "Eine Hand dreht einen langen eisernen Schlüssel in einer dunklen Holztür" },
    hall: { alt: "Hohe, offen stehende Flügeltüren zu einer Zimmerflucht, lange Vorhänge und Parkettboden" },
    salon: { alt: "Eine Sitzbank mit Kissen im Erker, unter drei hohen Fenstern" },
    table: { alt: "Eine lange Tafel mit grünen Samtstühlen unter einem runden Spiegel" },
    library: { alt: "Alte, ledergebundene Bücher auf einem Holzregal" },
    street: { alt: "Fensterläden an ocker- und terrakottafarbenen Häusern entlang einer römischen Straße" },
    lane: { alt: "Eine schmale römische Gasse zwischen hohen ockerfarbenen Häusern" },
    villa: { alt: "Ein Bauernhaus zwischen Zypressen auf einem Hügel bei Sonnenaufgang" },
  },

  story: {
    prologue:
      "In Rom gibt es ein Haus mit nur einer Handvoll Zimmer. Keine Lobby, keine nummerierten Flure – eine Haustür, eine Treppe und jemand, der Ihren Namen kennt, noch bevor Sie klingeln.",
    door: {
      title: ["Am Anfang", "steht ein Schlüssel"],
      body: [
        "Sie treten von der Straße ein wie ein Gast der Familie: durch die alte Tür in die Kühle der Halle, und Ihr Gepäck ist schon auf dem Weg nach oben.",
        "Von diesem Moment an ist ein Team ganz für Ihren Aufenthalt da – damit sich ein Zimmer in einer fremden Stadt bald wie Ihr eigenes anfühlt.",
      ],
    },
    rooms: {
      body: "Eines auf jeder Etage, vom Garten bis unters Dach. Jedes mit eigenem Charakter, eigenem Licht und etwas, das Sie in keinem der anderen finden.",
    },
    day: [
      {
        title: "Am Morgen",
        body: "Licht fällt durch die Fensterläden, nichts treibt Sie aus den Laken, und der erste Kaffee des Tages kommt so, wie Rom ihn trinkt: kurz, heiß und ohne Eile.",
        image: { alt: "Ein Espresso in einer braunen Tasse auf einem Marmortisch" },
      },
      {
        title: "Die Stadt zu Fuß",
        body: "Lassen Sie den Stadtplan im Zimmer. Die Straßen rund ums Haus sind wie gemacht zum Flanieren: ockerfarbene Mauern, offene Fensterläden, am Ende der Straße ein Park und, eine kurze Fahrt weiter, das Zentrum.",
        image: { alt: "Eine schmale römische Gasse zwischen hohen ockerfarbenen Häusern" },
      },
      {
        title: "Die goldene Stunde",
        body: "Jeden Abend färbt sich Rom für eine Stunde aprikosenfarben. Die richtige Zeit, um zurückzukommen, etwas Kühles zu öffnen und ganz bewusst sehr wenig zu tun.",
        image: { alt: "Drei Gläser mit bernsteinfarbenem Wein in der tief stehenden Abendsonne" },
      },
      {
        title: "Das Haus bei Nacht",
        body: "Die Straße wird still. Der Schlüssel steckt noch in Ihrer Tasche, in der Halle brennt Licht, und bis zum Morgen gehört das Haus Ihnen.",
        image: { alt: "Dächer und Kirchenkuppeln Roms unter einem sanften Abendhimmel" },
      },
    ],
    shared: [
      { name: "Der Salon", body: "Ein Platz am Fenster, eine Wand voller Bücher – und niemand, der Sie zum Gehen drängt." },
      { name: "Die lange Tafel", body: "Hier beginnt der Tag, und an manchen Abenden wird hier eine Flasche geöffnet." },
      { name: "Die Halle", body: "Hohe Türen, altes Parkett und die Treppe zu allen Zimmern." },
    ],
  },

  nearby: [
    { name: "Villa Borghese", kind: "Park", note: "Roms großer Garten: Schirmpinien, ein See und die Terrasse des Pincio." },
    { name: "Galleria Borghese", kind: "Museum", note: "Bernini und Caravaggio, Einlass zu festen Zeiten. Tickets vorab buchen." },
    { name: "Villa Ada", kind: "Park", note: "Wilder und stiller als die Villa Borghese; hier joggt das Viertel." },
    { name: "Auditorium Parco della Musica", kind: "Konzerte", note: "Die drei Konzertsäle von Renzo Piano." },
    { name: "MAXXI", kind: "Museum", note: "Zaha Hadids Museum für die Kunst des 21. Jahrhunderts." },
    { name: "Galleria Nazionale d’Arte Moderna", kind: "Museum", note: "Moderne italienische Malerei am Rand des Parks." },
    { name: "Piazza del Popolo", kind: "Altstadt", note: "Das nördliche Tor der alten Stadt: Hier beginnt das Zentrum." },
    { name: "Spanische Treppe", kind: "Altstadt", note: "Die Piazza di Spagna und die Straßen des Tridente." },
    { name: "Trevi-Brunnen", kind: "Altstadt", note: "Am schönsten frühmorgens oder spät in der Nacht." },
    { name: "Roma Termini", kind: "Bahnhof", note: "Der Hauptbahnhof, mit dem Expresszug zum Flughafen." },
  ],
};
