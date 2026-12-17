import type { LaunchBlocker, Property, Translation } from "../localize";

/** The property facts in this language. Text only; see content/localize.ts. */
export const property: Translation<Property> = {
  tagline: "Une hospitalité singulière à Rome",
  promise: "L’authenticité italienne, avec style",
  city: "Rome",
  country: "Italie",

  introduction: [
    "Une maison à Rome et, à l’intérieur, une poignée de chambres : uniques, douillettes et élégantes, avec la chaleur de l’hospitalité italienne dès votre arrivée.",
    "Une équipe dédiée veille sur chaque séjour, escapade romantique ou vacances en famille, avec ce service personnel qui fait d’une chambre un chez-soi.",
  ],

  highlights: [
    {
      title: "Une maison, pas un hôtel",
      body: "Toutes les chambres sont sous le même toit et chacune est différente : unique, douillette et élégante, selon les mots de la maison elle-même.",
    },
    {
      title: "L’un des quartiers les plus exclusifs de Rome",
      body: "La maison se trouve dans la partie de la ville qu’elle présente elle-même comme l’une des plus exclusives de Rome.",
    },
    {
      title: "Une équipe dédiée",
      body: "Dès votre arrivée, une équipe est à votre disposition pour que le séjour soit fluide et personnalisé.",
    },
  ],

  villa: {
    title: "Une villa dans la campagne romaine",
    body: "La prochaine adresse d’El-Even est en chemin : une retraite exclusive au cœur de la campagne romaine, avec cinq hébergements indépendants et un grand parc privé.",
    facts: [{ label: "Hébergements" }, { label: "Parc privé", value: "30 000 m²" }, { label: "Cadre", value: "Campagne romaine" }],
    alsoPromised: ["Vue sur la campagne", "Produits locaux"],
  },
};

/** The launch list in this language, in the same order as in content/property.ts. */
export const launchBlockers: LaunchBlocker[] = [
  {
    area: "Chambres",
    needed:
      "La vraie liste des chambres : noms, descriptions, surface, lits, capacité, vue, étage, équipements. Les quatre chambres du catalogue (Il Giardino, Piano Nobile, La Loggia, L’Altana) sont des exemples inventés.",
  },
  {
    area: "La maison",
    needed:
      "La véritable adresse de la maison et sa position sur la carte, son aspect, ses espaces communs et son histoire. Tout le contenu de content/house.ts, y compris l’adresse Viale Parioli, est un exemple.",
  },
  {
    area: "Photographie",
    needed:
      "Les propres photographies de l’établissement : la maison, sa porte, chaque chambre et sa vue (et, idéalement, une vidéo d’entrée dans la chambre). Tout ce qui se trouve dans public/photos/sample est une photo de banque d’images montrant d’autres lieux.",
  },
  {
    area: "Tarifs",
    needed: "Tarifs par nuit, durées minimales de séjour et éventuels tarifs saisonniers, à saisir par le propriétaire dans Staff → Chambres et tarifs.",
  },
  {
    area: "Paiements",
    needed: "Un compte Stripe au nom de la société exploitante, avec les moyens de paiement à proposer activés, et ses clés dans les variables d’environnement.",
  },
  {
    area: "Conditions",
    needed:
      "Horaires d’arrivée et de départ, conditions d’annulation, règlement intérieur, gestion de la taxe de séjour municipale. Les horaires se règlent dans Staff → Paramètres ; le reste nécessite des conditions rédigées.",
  },
  {
    area: "Juridique",
    needed:
      "Numéro de TVA, code CIN et une politique de confidentialité vérifiée pour les réservations, les comptes et les paiements. La déclaration des clients sur le portail de la police (Alloggiati Web) reste une démarche manuelle.",
  },
  {
    area: "E-mail",
    needed: "Une clé de service d’envoi d’e-mails, pour que les confirmations, les réinitialisations de mot de passe et les alertes à l’équipe soient bien délivrées.",
  },
  {
    area: "Téléphone",
    needed: "Un numéro de téléphone ou WhatsApp, si l’établissement souhaite en publier un. Le site de référence n’indique qu’une adresse e-mail.",
  },
];
