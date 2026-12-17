import type { House } from "../house";
import type { Translation } from "../localize";

/** The house in this language. Text only; see content/localize.ts. */
export const house: Translation<House> = {
  address: { neighbourhood: "Parioli" },

  images: {
    opening: { alt: "Rome au crépuscule : le dôme de Saint-Pierre au-dessus du Tibre et de ses ponts" },
    facade: { alt: "Une maison claire de trois étages, avec des volets en bois, un balcon et une porte sculptée" },
    key: { alt: "Une main qui tourne une longue clé en fer dans une porte en bois sombre" },
    hall: { alt: "De hautes portes ouvertes sur une enfilade de pièces, avec de longs rideaux et un parquet" },
    salon: { alt: "Une banquette garnie de coussins dans un bow-window à trois hautes fenêtres" },
    table: { alt: "Une longue table entourée de chaises en velours vert, sous un miroir rond" },
    library: { alt: "De vieux livres reliés cuir sur une étagère en bois" },
    street: { alt: "Des fenêtres à volets sur des maisons ocre et terre cuite, le long d’une rue romaine" },
    lane: { alt: "Une ruelle romaine entre de hautes maisons ocre" },
    villa: { alt: "Une ferme parmi les cyprès, sur une colline au lever du soleil" },
  },

  story: {
    prologue:
      "Il est à Rome une maison qui ne compte qu’une poignée de chambres. Ni hall de réception ni couloirs numérotés : une porte d’entrée, un escalier, et quelqu’un qui connaît votre nom avant même que vous ne sonniez.",
    door: {
      title: ["Chaque séjour commence", "par une clé"],
      body: [
        "Vous arrivez de la rue comme le ferait un invité de la famille : par la vieille porte, dans la fraîcheur du vestibule, tandis que vos bagages montent déjà à l’étage.",
        "Dès cet instant, une équipe dédiée veille sur votre séjour, pour qu’une chambre, dans une ville qui n’est pas la vôtre, commence à vous sembler la vôtre.",
      ],
    },
    rooms: {
      body: "Une par étage, du jardin jusqu’au toit. Chacune a son caractère, sa lumière, et quelque chose que vous ne trouverez dans aucune autre.",
    },
    day: [
      {
        title: "Le matin",
        body: "La lumière à travers les volets, des draps que rien ne vous oblige à quitter, et le premier café de la journée, préparé comme la ville le boit : serré, brûlant et sans hâte.",
        image: { alt: "Un expresso dans une tasse brune sur une table en marbre" },
      },
      {
        title: "La ville à pied",
        body: "Laissez le plan dans la chambre. Les rues autour de la maison se découvrent à pied : murs ocre, volets ouverts, un parc au bout de la rue et, à un court trajet de là, le centre.",
        image: { alt: "Une ruelle romaine entre de hautes maisons ocre" },
      },
      {
        title: "L’heure dorée",
        body: "Chaque soir, pendant une heure, Rome prend la couleur des abricots. C’est le bon moment pour rentrer, ouvrir quelque chose de frais et, délibérément, ne pas faire grand-chose.",
        image: { alt: "Trois verres de vin ambré dans la lumière rasante du soir" },
      },
      {
        title: "La maison la nuit",
        body: "La rue se tait. La clé est encore dans votre poche, la lumière du vestibule est allumée, et la maison est à vous jusqu’au matin.",
        image: { alt: "Toits et coupoles des églises de Rome sous un doux ciel du soir" },
      },
    ],
    shared: [
      { name: "Le salon", body: "Une banquette sous la fenêtre, un mur de livres et personne pour vous demander de partir." },
      { name: "La grande table", body: "Là où commencent les matinées et où, certains soirs, on ouvre une bouteille." },
      { name: "Le vestibule", body: "De hautes portes, un vieux parquet et l’escalier qui mène à chaque chambre." },
    ],
  },

  nearby: [
    { name: "Villa Borghese", kind: "Parc", note: "Le grand jardin de Rome : pins parasols, un lac et la terrasse du Pincio." },
    { name: "Galerie Borghèse", kind: "Musée", note: "Le Bernin et le Caravage, sur billet horodaté. Réservez à l’avance." },
    { name: "Villa Ada", kind: "Parc", note: "Plus sauvage et plus calme que la Villa Borghese ; c’est là que le quartier vient courir." },
    { name: "Auditorium Parco della Musica", kind: "Musique", note: "Les trois salles de concert de Renzo Piano." },
    { name: "MAXXI", kind: "Musée", note: "Le musée de Zaha Hadid consacré à l’art du XXIᵉ siècle." },
    { name: "Galerie nationale d’art moderne", kind: "Musée", note: "La peinture italienne moderne, en lisière du parc." },
    { name: "Piazza del Popolo", kind: "Centre historique", note: "La porte nord de la vieille ville, là où commence le centre." },
    { name: "Escalier de la Trinité-des-Monts", kind: "Centre historique", note: "La place d’Espagne et les rues du Tridente." },
    { name: "Fontaine de Trevi", kind: "Centre historique", note: "À voir tôt le matin ou tard dans la nuit." },
    { name: "Gare Termini", kind: "Gare", note: "La gare principale, avec le train express pour l’aéroport." },
  ],
};
