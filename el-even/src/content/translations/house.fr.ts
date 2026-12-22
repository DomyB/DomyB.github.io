import type { House } from "../house";
import type { Translation } from "../localize";

/** The house in this language. Text only; see content/localize.ts. */
export const house: Translation<House> = {
  address: { neighbourhood: "Parioli" },

  images: {
    opening: { alt: "Rome au crépuscule : la coupole de Saint-Pierre au-dessus du Tibre et de ses ponts" },
    facade: { alt: "Une maison claire de trois niveaux, avec ses volets de bois, un balcon et une porte sculptée" },
    key: { alt: "Une main tourne une longue clé de fer dans une porte de bois sombre" },
    hall: { alt: "De hautes portes ouvertes sur une enfilade de pièces, de longs rideaux et un parquet ancien" },
    salon: { alt: "Une banquette garnie de coussins, au creux d’une avancée à trois hautes fenêtres" },
    table: { alt: "Une longue table bordée de chaises en velours vert, sous un miroir rond" },
    library: { alt: "De vieux livres reliés de cuir sur une étagère en bois" },
    street: { alt: "Fenêtres à volets sur des façades ocre et terre cuite, le long d’une rue de Rome" },
    lane: { alt: "Une rue étroite de Rome, entre de hautes maisons ocre" },
    villa: { alt: "Une ferme parmi les cyprès, sur une colline, au lever du soleil" },
  },

  story: {
    prologue:
      "Il est à Rome une maison qui ne compte qu’une poignée de chambres. Ni hall ni couloirs numérotés : une porte sur la rue, un escalier, et quelqu’un qui sait déjà votre nom avant que vous ayez sonné.",
    door: {
      title: ["Tout séjour commence", "par une clé"],
      body: [
        "Vous entrez comme on entre chez des proches : par la vieille porte, dans la fraîcheur du vestibule, tandis que vos bagages prennent déjà le chemin de l’étage.",
        "Dès cet instant, une équipe se consacre à votre séjour, et une chambre, dans une ville qui n’est pas la vôtre, commence à devenir un peu la vôtre.",
      ],
    },
    rooms: {
      body: "Une par étage, du jardin jusqu’au toit. Chacune a son caractère, sa lumière, et quelque chose que les autres n’ont pas.",
    },
    day: [
      {
        title: "Le matin",
        body: "Le jour qui filtre entre les volets, des draps que rien ne presse de quitter, et le premier café, pris comme le prend la ville : serré, brûlant, sans hâte.",
        image: { alt: "Un expresso dans une tasse brune, sur une table de marbre" },
      },
      {
        title: "La ville à pied",
        body: "Laissez le plan dans la chambre. Autour de la maison, les rues invitent à flâner : murs ocre, volets ouverts, un parc au bout de la rue et, un peu plus loin, le centre, à un court trajet.",
        image: { alt: "Une rue étroite de Rome, entre de hautes maisons ocre" },
      },
      {
        title: "L’heure dorée",
        body: "Chaque soir, pendant une heure, Rome prend la couleur de l’abricot. C’est le moment de rentrer, de se servir quelque chose de frais et de s’appliquer à ne presque rien faire.",
        image: { alt: "Trois verres de vin ambré dans la lumière rasante du soir" },
      },
      {
        title: "La maison, la nuit",
        body: "La rue se tait. La clé est encore dans votre poche, la lumière du vestibule veille, et la maison est à vous jusqu’au matin.",
        image: { alt: "Les toits et les coupoles de Rome sous un ciel du soir très doux" },
      },
    ],
    shared: [
      { name: "Le salon", body: "Une banquette sous la fenêtre, un mur de livres, et personne pour vous presser de partir." },
      { name: "La grande table", body: "C’est là que commencent les matinées et que, certains soirs, on débouche une bouteille." },
      { name: "Le vestibule", body: "De hautes portes, un vieux parquet, et l’escalier qui mène à chaque chambre." },
    ],
  },

  nearby: [
    { name: "Villa Borghèse", kind: "Parc", note: "Le grand jardin de Rome : pins parasols, un lac et la terrasse du Pincio." },
    { name: "Galerie Borghèse", kind: "Musée", note: "Le Bernin et le Caravage, avec billet à horaire fixe : réservez à l’avance." },
    { name: "Villa Ada", kind: "Parc", note: "Plus sauvage et plus paisible que la Villa Borghèse ; c’est ici que le quartier vient courir." },
    { name: "Auditorium Parco della Musica", kind: "Musique", note: "Les trois salles de concert signées Renzo Piano." },
    { name: "MAXXI", kind: "Musée", note: "Le musée de Zaha Hadid, consacré à l’art du XXIᵉ siècle." },
    { name: "Galerie nationale d’art moderne", kind: "Musée", note: "La peinture italienne moderne, en lisière du parc." },
    { name: "Piazza del Popolo", kind: "Centre historique", note: "La porte nord de la vieille ville, là où commence le centre." },
    { name: "Escalier de la Trinité-des-Monts", kind: "Centre historique", note: "La place d’Espagne et les rues du Tridente." },
    { name: "Fontaine de Trevi", kind: "Centre historique", note: "À voir tôt le matin, ou tard dans la nuit." },
    { name: "Gare de Rome-Termini", kind: "Gare", note: "La gare centrale, d’où part le train express pour l’aéroport." },
  ],
};
