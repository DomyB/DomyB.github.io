import type { LaunchBlocker, Property, Translation } from "../localize";

/** The property facts in this language. Text only; see content/localize.ts. */
export const property: Translation<Property> = {
  tagline: "Une hospitalité singulière à Rome",
  promise: "L’Italie authentique, avec élégance",
  city: "Rome",
  country: "Italie",

  introduction: [
    "Une maison à Rome et, sous son toit, une poignée de chambres uniques, douillettes et élégantes, où l’hospitalité italienne vous accueille dans toute sa chaleur dès votre arrivée.",
    "Escapade en amoureux ou vacances en famille, une équipe se consacre à chaque séjour, avec cette attention personnelle qui fait d’une chambre un chez-soi.",
  ],

  highlights: [
    {
      title: "Une maison, et non un hôtel",
      body: "Toutes les chambres sont sous le même toit, et aucune ne ressemble à une autre : « uniques, douillettes et élégantes », selon les mots de la maison.",
    },
    {
      title: "L’un des quartiers les plus prisés de Rome",
      body: "La maison se trouve dans un quartier que l’établissement compte parmi les plus prisés de Rome.",
    },
    {
      title: "Une équipe à vos côtés",
      body: "Dès votre arrivée, une équipe est là pour que tout se déroule sans accroc, et à votre mesure.",
    },
  ],

  villa: {
    title: "Une villa dans la campagne romaine",
    body: "La prochaine adresse d’El-Even se prépare : une retraite d’exception au cœur de la campagne romaine, avec cinq hébergements indépendants et un vaste parc privé.",
    facts: [{ label: "Hébergements" }, { label: "Parc privé", value: "30 000 m²" }, { label: "Cadre", value: "Campagne romaine" }],
    alsoPromised: ["Vue sur la campagne", "Produits du terroir"],
  },
};

/** The launch list in this language, in the same order as in content/property.ts. */
export const launchBlockers: LaunchBlocker[] = [
  {
    area: "Chambres",
    needed:
      "La liste réelle des chambres : noms, descriptions, surface, literie, capacité, vue, étage, équipements. Les quatre chambres du catalogue (Il Giardino, Piano Nobile, La Loggia, L’Altana) sont des exemples inventés.",
  },
  {
    area: "La maison",
    needed:
      "L’adresse réelle de la maison et sa position sur la carte, son aspect, ses pièces communes et son histoire. Tout le contenu de content/house.ts, y compris l’adresse Viale Parioli, est un exemple.",
  },
  {
    area: "Photographies",
    needed:
      "Les photographies de l’établissement lui-même : la maison, sa porte, chaque chambre et sa vue (et, idéalement, une vidéo d’entrée dans la chambre). Tout ce qui se trouve dans public/photos/sample provient de banques d’images et montre d’autres lieux.",
  },
  {
    area: "Tarifs",
    needed: "Tarifs à la nuit, durées minimales de séjour et éventuels tarifs saisonniers, à saisir par le propriétaire dans Back-office → Chambres et tarifs.",
  },
  {
    area: "Paiements",
    needed: "Un compte Stripe au nom de la société exploitante, avec les moyens de paiement à proposer activés, et ses clés dans les variables d’environnement.",
  },
  {
    area: "Conditions",
    needed:
      "Horaires d’arrivée et de départ, conditions d’annulation, règlement intérieur, traitement de la taxe de séjour municipale. Les horaires se règlent dans Back-office → Paramètres ; le reste demande des conditions rédigées.",
  },
  {
    area: "Juridique",
    needed:
      "Numéro de TVA, code CIN et une politique de confidentialité revue pour les réservations, les comptes et les paiements. La déclaration des voyageurs sur le portail de la police (Alloggiati Web) reste une démarche manuelle.",
  },
  {
    area: "E-mails",
    needed: "Une clé de service d’envoi d’e-mails, pour que les confirmations, les réinitialisations de mot de passe et les alertes à l’équipe soient bien distribuées.",
  },
  {
    area: "Téléphone",
    needed: "Un numéro de téléphone ou WhatsApp, si l’établissement souhaite en publier un. Le site de référence ne donne qu’une adresse e-mail.",
  },
];
