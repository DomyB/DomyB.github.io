import type { LocationMessages } from "../en/location";

export const location: LocationMessages = {
  metaTitle: "Situation",
  metaDescription: "Où se trouve la maison El-Even à Rome, et ce qu’il y a autour. Une villa dans la campagne romaine est en préparation.",
  eyebrow: "Situation",
  title: ["{place},", "Rome"],
  titleFallback: ["Dans l’un des quartiers", "les plus exclusifs de Rome"],
  intro: "Une maison, une adresse : {address}. Choisissez un lieu pour voir où il se situe par rapport à la maison.",
  introFallback: "El-Even est une maison à Rome. Son adresse et l’itinéraire vous sont envoyés, avec les instructions d’arrivée, une fois le séjour réservé.",
  mapHeading: "La maison et ses alentours",
  sample:
    "Cette adresse est un exemple choisi pour la démonstration ; El-Even n’a pas encore publié l’emplacement de la maison. Les lieux alentour sont réels, et leurs distances sont mesurées depuis l’adresse d’exemple.",
  house: {
    heading: "La maison",
    ask: "Si vous souhaitez connaître le quartier avant de réserver, il suffit de demander.",
  },
  villa: {
    eyebrow: "Bientôt",
    heading: "La villa",
    note: "Son emplacement sera publié à l’ouverture de la villa.",
  },
  arrival: {
    heading: "Préparer votre arrivée",
    body: "Indiquez à l’équipe comment et quand vous arrivez : elle vous aidera pour les détails. Les hôtes ayant une réservation peuvent aussi envoyer un message depuis leur compte.",
    subject: "Arrivée",
  },
};
