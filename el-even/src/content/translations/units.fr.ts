import type { Translation } from "../localize";
import type { UnitContent } from "../units";

/** The rooms in this language, by slug. Text only; see content/localize.ts. */
export const units: Record<string, Translation<UnitContent>> = {
  "il-giardino": {
    mood: "Verdure et calme, de plain-pied",
    summary: "La chambre du rez-de-chaussée, avec sa propre porte sur la cour-jardin. Le coin le plus paisible de la maison.",
    description: [
      "Derrière la vieille porte de bois, au fond de la cour-jardin : une chambre claire et simple, un lit en noyer, du linge blanc et une fenêtre pleine de feuillage.",
      "La surprise vient de la salle de bains, qui a gardé son carrelage d’origine vert sauge. Ici, la journée commence côté jardin plutôt que côté rue.",
    ],
    specs: {
      beds: "Lit queen size",
      view: "La cour-jardin",
      floor: "Rez-de-chaussée, entrée indépendante",
    },
    amenities: ["Porte privative sur le jardin", "Climatisation", "Wi-Fi haut débit", "Machine à expresso", "Table à écrire", "Douche à l’italienne", "Linge de lit et de toilette", "Ménage quotidien"],
    images: [
      { alt: "Un coin de chambre lumineux : linge blanc, lampe en cuivre et haute fenêtre aux rideaux clairs" },
      { alt: "Une vieille porte de bois ornée d’une couronne, dans un mur envahi de feuillage" },
      { alt: "Une tête de lit en noyer et une table de chevet ronde avec sa lampe en cuivre" },
      { alt: "Des lunettes de lecture posées sur un livre ouvert, sur un couvre-lit blanc" },
      { alt: "Une salle de bains carrelée de vert sauge, un peignoir de soie suspendu à la porte" },
    ],
    tour: [
      { line: "Ici, le matin entre par le jardin, pas par la rue." },
      { line: "Un lit en noyer, du linge blanc, une lampe restée allumée pour vous." },
      { line: "Le coin le plus paisible de la maison : l’endroit rêvé pour finir son livre." },
      { line: "Et la surprise : la salle de bains, toujours dans son vert sauge d’origine." },
    ],
    stepInside: {
      frames: [{ caption: "Par la porte du jardin" }, { caption: "Dans la lumière du matin" }, { caption: "La salle de bains vert sauge" }],
    },
  },
  "piano-nobile": {
    mood: "La grande chambre, côté balcon",
    summary: "La chambre principale de la maison, au premier étage : hauts plafonds, rideaux tombant jusqu’au sol et le balcon qui surplombe la porte d’entrée.",
    description: [
      "La pièce autour de laquelle la maison a été bâtie. De hautes fenêtres habillées de lourds rideaux, un canapé capitonné au pied du lit et, juste à côté, un salon rien qu’à elle.",
      "Ouvrez les volets : vous voilà au-dessus de la rue, à hauteur du palazzo d’en face. Elle convient à un couple qui aime l’espace, ou à une petite famille.",
    ],
    specs: {
      beds: "Lit king size, canapé-lit deux places",
      view: "La rue, depuis le balcon",
      floor: "Premier étage",
    },
    amenities: ["Balcon sur rue", "Salon séparé", "Climatisation", "Wi-Fi haut débit", "Machine à expresso", "Baignoire, robinetterie en laiton", "Linge de lit et de toilette", "Ménage quotidien"],
    images: [
      { alt: "Une chambre, un canapé capitonné au pied du lit et des rideaux du sol au plafond" },
      { alt: "Une main tourne une longue clé de fer dans une porte de bois sombre" },
      { alt: "Un salon avec un fauteuil rouge et une grande fenêtre ouverte sur un palazzo ocre" },
      { alt: "Un robinet de laiton patiné au-dessus d’une baignoire blanche" },
      { alt: "Fenêtres à volets sur des façades ocre et terre cuite, le long d’une rue de Rome" },
    ],
    tour: [
      { line: "La pièce autour de laquelle la maison a été bâtie : hauts plafonds, rideaux jusqu’au sol." },
      { line: "Juste à côté, un salon rien que pour vous." },
      { line: "Faites couler un bain. Ces robinets de laiton ont connu des journées plus longues que la vôtre." },
      { line: "Puis ouvrez les persiennes : du balcon, toute la rue est à vos pieds." },
    ],
    stepInside: {
      frames: [{ caption: "La clé tourne" }, { caption: "Quelques pas dans la chambre" }, { caption: "Et, du balcon, la rue" }],
    },
  },
  "la-loggia": {
    mood: "Bois sombre, bain de pierre",
    summary: "Au deuxième étage, derrière des volets sombres : une chambre faite pour les longues nuits, avec une baignoire de pierre profonde où finir la journée.",
    description: [
      "Une chambre paisible, tout en haut du deuxième étage : tête de lit à panneaux, lampes de laiton, et des volets qui tiennent l’après-midi tout entier à distance.",
      "Un petit coin salon en lin clair donne sur la rue. Quant à la baignoire de pierre posée au milieu de la pièce, c’est pour elle que l’on demande cette chambre par son nom.",
    ],
    specs: {
      beds: "Lit king size, lit de repos une place",
      floor: "Deuxième étage",
    },
    amenities: ["Baignoire îlot en pierre", "Coin salon", "Climatisation", "Wi-Fi haut débit", "Machine à expresso", "Volets occultants", "Linge de lit et de toilette", "Ménage quotidien"],
    images: [
      { alt: "Une chambre, une tête de lit à panneaux, des appliques de laiton et des volets sombres" },
      { alt: "Une poignée en fer forgé sur une vieille porte cloutée" },
      { alt: "Un canapé en lin clair et son plaid tricoté, des gravures encadrées et des guéridons en bois" },
      { alt: "Une table et des chaises blanches près d’une fenêtre voilée de rideaux légers" },
      { alt: "Une baignoire îlot en pierre près d’un palmier, entre les murs de la salle de bains" },
    ],
    tour: [
      { line: "Bois sombre, lampes en laiton. Fermez les persiennes, et l’après-midi reste dehors." },
      { line: "Un coin de lin clair, pour l’heure où personne ne vous cherche." },
      { line: "Une table près de la fenêtre, pour deux cafés et aucun programme." },
      { line: "Et voilà pourquoi on demande cette chambre par son nom : la baignoire en pierre." },
    ],
    stepInside: {
      frames: [{ caption: "Devant la porte" }, { caption: "Volets mi-clos" }, { caption: "Le bain de pierre" }],
    },
  },
  altana: {
    mood: "Sous les toits, au-dessus de la ville",
    summary: "La chambre sous les toits, avec sa terrasse à elle, d’où le regard file par-dessus la ville jusqu’à la coupole de Saint-Pierre.",
    description: [
      "En haut de l’escalier : un lit bas habillé de lin blanc, des tons neutres et chauds, et un petit salon éclairé par des suspensions en rotin.",
      "La terrasse vaut à elle seule la montée. Aux premières lueurs, la coupole de Saint-Pierre se détache nettement au-dessus des toits.",
    ],
    specs: {
      beds: "Lit king size",
      view: "La ville et Saint-Pierre, depuis la terrasse",
      floor: "Dernier étage",
    },
    amenities: ["Toit-terrasse privatif", "Salon", "Climatisation", "Wi-Fi haut débit", "Machine à expresso", "Douche à effet pluie", "Linge de lit et de toilette", "Ménage quotidien"],
    images: [
      { alt: "Un lit bas au linge blanc, sur un cadre de bois clair" },
      { alt: "Une lanterne au-dessus d’une porte à volets, dans un mur rose pâle" },
      { alt: "Un salon aux tons neutres et chauds, des suspensions en rotin et un canapé gris" },
      { alt: "Les toits et les coupoles de Rome sous un ciel du soir très doux" },
      { alt: "La coupole de Saint-Pierre au lever du soleil, derrière des statues de pierre" },
    ],
    tour: [
      { line: "En haut de l’escalier, un lit bas et des tons clairs et chauds." },
      { line: "Des lampes en rotin, un canapé, et la ville qui s’apaise en contrebas." },
      { line: "Ouvrez la porte de la terrasse : les toits de Rome, tous à la fois." },
      { line: "Aux premières lueurs, la coupole de Saint-Pierre se détache au-dessus des toits." },
    ],
    stepInside: {
      frames: [{ caption: "Sous la lanterne" }, { caption: "On monte jusqu’à la chambre" }, { caption: "Et l’on sort sur la terrasse" }],
    },
  },
};
