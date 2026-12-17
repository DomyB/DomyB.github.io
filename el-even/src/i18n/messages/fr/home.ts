import type { HomeMessages } from "../en/home";

export const home: HomeMessages = {
  roomNumbers: ["Aucune", "Une", "Deux", "Trois", "Quatre", "Cinq", "Six", "Sept", "Huit", "Neuf", "Dix", "Onze", "Douze"],
  chapters: {
    door: "La porte",
    house: "La maison",
    rooms: "Les chambres",
    day: "Une journée ici",
    streets: "Les rues",
    next: "La suite",
  },
  hero: {
    eyebrow: "Une maison à Rome",
    line1: "Une hospitalité singulière",
    line2: "à <accent>Rome</accent>",
    lead: { one: "Une maison, une chambre et une histoire qui commence à la porte.", other: "Une maison, {count} chambres et une histoire qui commence à la porte." },
    cue: "L’histoire",
    fallbackImageAlt: "La fontaine de Trevi à Rome, illuminée la nuit",
  },
  book: {
    heading: "Réservez votre séjour",
    direct: "Réservé directement auprès de la maison",
  },
  prologue: "Prologue",
  door: {
    storyLink: "L’histoire de la maison",
  },
  house: {
    title: "Une maison, <accent>pas</accent> un hôtel",
    lead: "Entre la porte d’entrée et la vôtre, une maison à vivre comme bon vous semble : des pièces où lire, une table où s’attarder, un escalier usé par un siècle de pas.",
    rowLabel: "Les pièces de la maison, faites défiler sur le côté",
    ownDoor: "Et puis, votre propre porte.",
  },
  rooms: {
    title: { one: "Une chambre, <accent>unique</accent>", other: "{count} chambres, <accent>toutes différentes</accent>" },
    lead: "{body} Choisissez un étage sur le dessin, ou un nom.",
    sleeps: { one: "{n} couchage", other: "{n} couchages" },
    size: "{n} m²",
    allLink: "Toutes les chambres, côte à côte",
  },
  day: {
    title: "Du premier café <accent>à la dernière lumière</accent>",
  },
  streets: {
    title: "{place}, <accent>à pied</accent>",
    lead: "La maison se trouve {street}, dans l’un des quartiers qu’El-Even compte parmi les plus exclusifs de Rome : résidentiel, verdoyant, à quelques minutes du grand parc et, au-delà, du centre historique.",
    mapLink: "Explorer la carte",
  },
  fallback: {
    heading: "Ce qui vous attend",
    notListed: "Les chambres ne sont pas encore présentées en ligne.",
    write: "Écrivez à l’équipe en indiquant vos dates : elle vous répondra personnellement avec les disponibilités.",
    enquire: "Écrire par e-mail",
    enquirySubject: "Demande de séjour",
  },
  villa: {
    mark: "Bientôt",
    title: "Le prochain chapitre s’écrit <accent>à la campagne</accent>",
    fallbackImageAlt: "Un homme portant un seau sur un sentier, entre de grands arbres et des herbes folles",
  },
  close: {
    mark: "Votre chapitre",
    title: "La suite de l’histoire <accent>vous appartient</accent>",
    canBook: "Choisissez vos dates et votre chambre. Vous réservez directement auprès de la maison, et l’équipe s’occupe du reste.",
    cannotBook: "Écrivez à l’équipe en indiquant vos dates. Elle vous répond personnellement.",
    reserve: "Réservez votre séjour",
    write: "Écrivez-nous",
    sample:
      "El-Even est une maison à Rome ; cela, c’est confirmé. L’adresse, les chambres, leurs tarifs, l’histoire racontée sur cette page et toutes les photographies sont des exemples de démonstration, remplacés avant le lancement.",
  },
};
