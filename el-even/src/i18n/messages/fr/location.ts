import type { LocationMessages } from "../en/location";

export const location: LocationMessages = {
  metaTitle: "Situation",
  metaDescription: "Où se trouve la maison El-Even, à Rome, et ce qui l’entoure. Une villa dans la campagne romaine se prépare.",
  eyebrow: "Situation",
  title: ["{place},", "Rome"],
  titleFallback: ["Dans l’un des quartiers", "les plus prisés de Rome"],
  intro: "Une maison, une adresse : {address}. Choisissez un lieu pour voir où il se trouve par rapport à la maison.",
  introFallback: "El-Even est une maison à Rome. Son adresse et l’itinéraire vous sont communiqués avec les indications d’arrivée, une fois votre séjour réservé.",
  mapHeading: "La maison et ses alentours",
  sample:
    "Cette adresse est un exemple choisi pour la démonstration : El-Even n’a pas encore rendu publique l’adresse de la maison. Les lieux alentour sont bien réels, et leurs distances sont mesurées depuis l’adresse d’exemple.",
  house: {
    heading: "La maison",
    ask: "Vous aimeriez connaître le quartier avant de réserver ? Il suffit de nous le demander.",
  },
  villa: {
    eyebrow: "Prochainement",
    heading: "La villa",
    note: "Son adresse sera dévoilée à l’ouverture de la villa.",
  },
  arrival: {
    heading: "Préparer votre arrivée",
    body: "Dites à l’équipe comment et quand vous arrivez : elle vous aidera à régler les détails. Si vous avez déjà réservé, vous pouvez aussi lui écrire depuis votre compte.",
    subject: "Mon arrivée",
  },
};
