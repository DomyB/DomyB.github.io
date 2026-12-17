import type { Translation } from "../localize";
import type { UnitContent } from "../units";

/** The rooms in this language, by slug. Text only; see content/localize.ts. */
export const units: Record<string, Translation<UnitContent>> = {
  "il-giardino": {
    mood: "Vert, calme, de plain-pied",
    summary: "La chambre du rez-de-chaussée, avec sa propre porte sur la cour-jardin. Le coin le plus calme de la maison.",
    description: [
      "Derrière la vieille porte en bois, au fond de la cour-jardin : une chambre claire et simple, avec un lit en noyer, du linge blanc et une fenêtre pleine de feuillage.",
      "La surprise, c’est la salle de bains, toujours habillée de son carrelage d’origine vert sauge. Ici, les matins commencent par le jardin plutôt que par la rue.",
    ],
    specs: {
      beds: "Lit queen size",
      view: "La cour-jardin",
      floor: "Rez-de-chaussée, entrée indépendante",
    },
    amenities: ["Porte privée sur le jardin", "Climatisation", "Wi-Fi rapide", "Machine à expresso", "Bureau", "Douche à l’italienne", "Linge de lit et serviettes", "Ménage quotidien"],
    images: [
      { alt: "Un coin de chambre lumineux : linge blanc, lampe en cuivre et haute fenêtre aux rideaux clairs" },
      { alt: "Une vieille porte en bois ornée d’une couronne, dans un mur envahi de feuillage" },
      { alt: "Une tête de lit en noyer et une table de chevet ronde avec une lampe en cuivre" },
      { alt: "Des lunettes de lecture posées sur un livre ouvert, sur un couvre-lit blanc" },
      { alt: "Une salle de bains carrelée de vert sauge, un peignoir en soie suspendu à la porte" },
    ],
    stepInside: {
      frames: [{ caption: "Par la porte du jardin" }, { caption: "Dans la lumière du matin" }, { caption: "La salle de bains verte" }],
    },
  },
  "piano-nobile": {
    mood: "La grande chambre, avec balcon",
    summary: "La chambre principale de la maison, au premier étage : hauts plafonds, rideaux jusqu’au sol et le balcon au-dessus de la porte d’entrée.",
    description: [
      "La chambre autour de laquelle la maison a été bâtie. De hautes fenêtres habillées de lourds rideaux, un canapé capitonné au pied du lit et, juste à côté, son propre salon.",
      "Ouvrez les volets et vous voilà au-dessus de la rue, à hauteur du palazzo d’en face. Elle convient à un couple en quête d’espace, ou à une petite famille.",
    ],
    specs: {
      beds: "Lit king size, canapé-lit double",
      view: "La rue, depuis le balcon",
      floor: "Premier étage",
    },
    amenities: ["Balcon sur la rue", "Salon séparé", "Climatisation", "Wi-Fi rapide", "Machine à expresso", "Baignoire avec robinetterie en laiton", "Linge de lit et serviettes", "Ménage quotidien"],
    images: [
      { alt: "Chambre avec un canapé capitonné au pied du lit et des rideaux du sol au plafond" },
      { alt: "Une main qui tourne une longue clé en fer dans une porte en bois sombre" },
      { alt: "Salon avec un fauteuil rouge et une grande fenêtre donnant sur un palazzo ocre" },
      { alt: "Robinet en laiton patiné au-dessus d’une baignoire blanche" },
      { alt: "Des fenêtres à volets sur des maisons ocre et terre cuite, le long d’une rue romaine" },
    ],
    stepInside: {
      frames: [{ caption: "La clé tourne" }, { caption: "Quelques pas dans la chambre" }, { caption: "Et, depuis le balcon, la rue" }],
    },
  },
  "la-loggia": {
    mood: "Bois sombre, baignoire en pierre",
    summary: "Au deuxième étage, derrière des volets sombres : une chambre pour les longues nuits, avec une profonde baignoire en pierre où terminer la journée.",
    description: [
      "Une chambre paisible, tout en haut du deuxième étage : tête de lit à panneaux, lampes en laiton et volets qui tiennent l’après-midi entièrement à distance.",
      "Un petit coin salon en lin clair donne sur la rue. La baignoire îlot en pierre est la raison pour laquelle les hôtes demandent cette chambre par son nom.",
    ],
    specs: {
      beds: "Lit king size, lit de repos simple",
      floor: "Deuxième étage",
    },
    amenities: ["Baignoire îlot en pierre", "Coin salon", "Climatisation", "Wi-Fi rapide", "Machine à expresso", "Volets occultants", "Linge de lit et serviettes", "Ménage quotidien"],
    images: [
      { alt: "Chambre avec tête de lit à panneaux, appliques en laiton et volets sombres" },
      { alt: "Poignée en fer forgé sur une vieille porte cloutée" },
      { alt: "Canapé en lin clair avec un plaid en tricot, gravures encadrées et tables d’appoint en bois" },
      { alt: "Table et chaises blanches près d’une fenêtre aux voilages légers" },
      { alt: "Baignoire îlot en pierre près d’un palmier, dans une salle de bains ceinte de murs" },
    ],
    stepInside: {
      frames: [{ caption: "À la porte" }, { caption: "Volets mi-clos" }, { caption: "La baignoire en pierre" }],
    },
  },
  altana: {
    mood: "Sous le toit, au-dessus de la ville",
    summary: "La chambre sous les toits, avec sa propre terrasse qui regarde par-delà la ville jusqu’au dôme de Saint-Pierre.",
    description: [
      "En haut de l’escalier : un lit bas en lin blanc, des tons neutres et chauds, et un petit salon éclairé par des lampes en rotin.",
      "La terrasse vaut à elle seule la montée. Aux premières lueurs, le dôme de Saint-Pierre se détache nettement au-dessus des toits.",
    ],
    specs: {
      beds: "Lit king size",
      view: "La ville et Saint-Pierre, depuis la terrasse",
      floor: "Dernier étage",
    },
    amenities: ["Toit-terrasse privé", "Salon", "Climatisation", "Wi-Fi rapide", "Machine à expresso", "Douche effet pluie", "Linge de lit et serviettes", "Ménage quotidien"],
    images: [
      { alt: "Lit bas au linge blanc sur un cadre en bois clair" },
      { alt: "Lanterne au-dessus d’une porte à volets, dans un mur rose pâle" },
      { alt: "Salon aux tons neutres et chauds avec des suspensions en rotin et un canapé gris" },
      { alt: "Toits et coupoles des églises de Rome sous un doux ciel du soir" },
      { alt: "Le dôme de Saint-Pierre au lever du soleil, derrière des statues de pierre sculptée" },
    ],
    stepInside: {
      frames: [{ caption: "Sous la lanterne" }, { caption: "On monte vers la chambre" }, { caption: "Sur la terrasse" }],
    },
  },
};
