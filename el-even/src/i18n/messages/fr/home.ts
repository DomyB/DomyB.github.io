import type { HomeMessages } from "../en/home";

export const home: HomeMessages = {
  /** Nombres en toutes lettres, au féminin pour s’accorder avec « chambre ». */
  roomNumbers: ["Aucune", "Une", "Deux", "Trois", "Quatre", "Cinq", "Six", "Sept", "Huit", "Neuf", "Dix", "Onze", "Douze"],
  chapters: {
    door: "La porte",
    house: "La maison",
    rooms: "Les chambres",
    day: "Au fil du jour",
    streets: "Le quartier",
    next: "La suite",
  },
  hero: {
    eyebrow: "Une maison à Rome",
    line1: "Une hospitalité",
    line2: "<accent>singulière</accent>",
    lead: {
      one: "Une maison, une chambre, et une histoire qui commence sur le pas de la porte.",
      other: "Une maison, {count} chambres, et une histoire qui commence sur le pas de la porte.",
    },
    cue: "L’histoire",
    fallbackImageAlt: "La fontaine de Trevi, à Rome, illuminée la nuit",
  },
  book: {
    heading: "Réserver votre séjour",
    direct: "En direct avec la maison",
  },
  prologue: "Prologue",
  door: {
    storyLink: "L’histoire de la maison",
  },
  house: {
    title: "Une maison, <accent>et non</accent> un hôtel",
    lead: "Entre la porte de la rue et celle de votre chambre, toute une maison à vivre comme il vous plaira : des pièces où lire, une table où s’attarder, un escalier poli par un siècle de pas.",
    rowLabel: "Les pièces de la maison, à faire défiler",
    ownDoor: "Et puis, votre porte à vous.",
  },
  rooms: {
    title: { one: "Une chambre, <accent>sans pareille</accent>", other: "{count} chambres, <accent>pas deux pareilles</accent>" },
    lead: "{body} Choisissez un étage sur le dessin, ou une chambre par son nom.",
    sleeps: { one: "{n} personne", other: "{n} personnes" },
    size: "{n} m²",
    allLink: "Toutes les chambres, côte à côte",
  },
  day: {
    title: "Du premier café <accent>aux dernières lueurs</accent>",
  },
  streets: {
    title: "{place}, <accent>à pied</accent>",
    lead: "La maison se trouve {street}, dans un quartier qu’El-Even tient pour l’un des plus prisés de Rome : résidentiel, verdoyant, à quelques minutes du grand parc et, au-delà, du centre historique.",
    mapLink: "Explorer la carte",
  },
  fallback: {
    heading: "Ce qui vous attend",
    notListed: "Les chambres ne sont pas encore présentées en ligne.",
    write: "Indiquez vos dates à l’équipe : elle vous répondra personnellement, en vous précisant les disponibilités.",
    enquire: "Nous écrire",
    enquirySubject: "Projet de séjour",
  },
  villa: {
    mark: "Prochainement",
    title: "Le prochain chapitre s’écrira <accent>à la campagne</accent>",
    fallbackImageAlt: "Un homme portant un seau sur un sentier, entre de grands arbres et des herbes folles",
  },
  close: {
    mark: "Votre chapitre",
    title: "La suite de l’histoire, <accent>à vous de l’écrire</accent>",
    canBook: "Choisissez vos dates et votre chambre. Vous réservez en direct auprès de la maison ; l’équipe s’occupe du reste.",
    cannotBook: "Écrivez à l’équipe en lui indiquant vos dates. Elle vous répondra personnellement.",
    reserve: "Réserver votre séjour",
    write: "Nous écrire",
    sample:
      "Qu’El-Even soit une maison à Rome, cela est confirmé. L’adresse, les chambres, leurs tarifs, l’histoire racontée sur cette page et toutes les photographies sont des exemples de démonstration, qui seront remplacés avant le lancement.",
  },
};
