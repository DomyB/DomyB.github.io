import type { Translation } from "../localize";
import type { UnitContent } from "../units";

/** The rooms in this language, by slug. Text only; see content/localize.ts. */
export const units: Record<string, Translation<UnitContent>> = {
  "il-giardino": {
    mood: "Verde, tranquila, en planta baja",
    summary: "La habitación de la planta baja, con puerta propia al patio ajardinado. El rincón más tranquilo de la casa.",
    description: [
      "Tras la vieja puerta de madera al fondo del patio ajardinado: una habitación luminosa y sencilla, con una cama de nogal, ropa de cama blanca y una ventana llena de hojas.",
      "La sorpresa es el baño, que conserva sus azulejos originales verde salvia. Aquí las mañanas empiezan por el jardín y no por la calle.",
    ],
    specs: {
      beds: "Cama queen",
      view: "El patio ajardinado",
      floor: "Planta baja, entrada independiente",
    },
    amenities: ["Puerta propia al jardín", "Aire acondicionado", "Wi-Fi rápido", "Cafetera espresso", "Escritorio", "Ducha a ras de suelo", "Ropa de cama y toallas", "Limpieza diaria"],
    images: [
      { alt: "Un rincón luminoso del dormitorio: ropa de cama blanca, una lámpara de cobre y un alto ventanal con cortinas claras" },
      { alt: "Una vieja puerta de madera con una corona, en un muro cubierto de hojas" },
      { alt: "Un cabecero de nogal y una mesilla redonda con una lámpara de cobre" },
      { alt: "Unas gafas de leer sobre un libro abierto, olvidado en una colcha blanca" },
      { alt: "Un baño alicatado en verde salvia, con una bata de seda colgada en la puerta" },
    ],
    stepInside: {
      frames: [{ caption: "Por la puerta del jardín" }, { caption: "Hacia la luz de la mañana" }, { caption: "El baño verde" }],
    },
  },
  "piano-nobile": {
    mood: "La gran habitación, con balcón",
    summary: "La habitación principal de la casa, en la primera planta: techos altos, cortinas hasta el suelo y el balcón sobre la puerta de entrada.",
    description: [
      "La habitación en torno a la cual se construyó la casa. Altos ventanales vestidos con pesadas cortinas, un sofá capitoné a los pies de la cama y, al lado, su propia sala de estar.",
      "Abre las contraventanas y estarás sobre la calle, a la altura del palazzo de enfrente. Ideal para una pareja que busca espacio, o para una familia pequeña.",
    ],
    specs: {
      beds: "Cama king, sofá cama doble",
      view: "La calle, desde el balcón",
      floor: "Primera planta",
    },
    amenities: ["Balcón a la calle", "Sala de estar independiente", "Aire acondicionado", "Wi-Fi rápido", "Cafetera espresso", "Bañera con grifería de latón", "Ropa de cama y toallas", "Limpieza diaria"],
    images: [
      { alt: "Dormitorio con un sofá capitoné a los pies de la cama y cortinas de suelo a techo" },
      { alt: "Una mano que gira una larga llave de hierro en una puerta de madera oscura" },
      { alt: "Sala de estar con un sillón rojo y un gran ventanal que da a un palazzo ocre" },
      { alt: "Grifo de latón envejecido sobre una bañera blanca" },
      { alt: "Ventanas con contraventanas en casas ocres y terracota a lo largo de una calle romana" },
    ],
    stepInside: {
      frames: [{ caption: "La llave gira" }, { caption: "Unos pasos dentro de la habitación" }, { caption: "Y desde el balcón, la calle" }],
    },
  },
  "la-loggia": {
    mood: "Madera oscura, bañera de piedra",
    summary: "En la segunda planta, tras contraventanas oscuras: una habitación para dormir sin prisa, con una honda bañera de piedra donde terminar el día.",
    description: [
      "Una habitación serena en lo alto de la segunda planta: cabecero de paneles, lámparas de latón y contraventanas que dejan la tarde completamente fuera.",
      "Un pequeño rincón de estar en lino claro da a la calle. La bañera exenta de piedra es la razón por la que los huéspedes piden esta habitación por su nombre.",
    ],
    specs: {
      beds: "Cama king, diván individual",
      floor: "Segunda planta",
    },
    amenities: ["Bañera exenta de piedra", "Rincón de estar", "Aire acondicionado", "Wi-Fi rápido", "Cafetera espresso", "Contraventanas opacas", "Ropa de cama y toallas", "Limpieza diaria"],
    images: [
      { alt: "Dormitorio con cabecero de paneles, apliques de latón y contraventanas oscuras" },
      { alt: "Tirador de hierro forjado en una vieja puerta claveteada" },
      { alt: "Sofá de lino claro con una manta de punto, láminas enmarcadas y mesitas auxiliares de madera" },
      { alt: "Mesa y sillas blancas junto a una ventana con visillos" },
      { alt: "Bañera exenta de piedra junto a una palmera, en un baño cercado por muros" },
    ],
    stepInside: {
      frames: [{ caption: "En la puerta" }, { caption: "Contraventanas entornadas" }, { caption: "La bañera de piedra" }],
    },
  },
  altana: {
    mood: "Bajo el tejado, sobre la ciudad",
    summary: "La habitación bajo el tejado, con una terraza propia que mira por encima de la ciudad hasta la cúpula de San Pedro.",
    description: [
      "En lo alto de la escalera: una cama baja vestida de lino blanco, tonos neutros y cálidos y una pequeña sala de estar iluminada por lámparas de ratán.",
      "La terraza es la razón para subir. Con las primeras luces, la cúpula de San Pedro se recorta nítida sobre los tejados.",
    ],
    specs: {
      beds: "Cama king",
      view: "La ciudad y San Pedro, desde la terraza",
      floor: "Última planta",
    },
    amenities: ["Terraza privada en la azotea", "Sala de estar", "Aire acondicionado", "Wi-Fi rápido", "Cafetera espresso", "Ducha efecto lluvia", "Ropa de cama y toallas", "Limpieza diaria"],
    images: [
      { alt: "Cama baja con ropa de cama blanca sobre una estructura de madera clara" },
      { alt: "Farol sobre una puerta con contraventanas, en un muro rosa pálido" },
      { alt: "Sala de estar en tonos neutros y cálidos con lámparas colgantes de ratán y un sofá gris" },
      { alt: "Tejados y cúpulas de iglesias de Roma bajo un suave cielo de atardecer" },
      { alt: "La cúpula de San Pedro al amanecer, vista tras figuras de piedra tallada" },
    ],
    stepInside: {
      frames: [{ caption: "Bajo el farol" }, { caption: "Arriba, hacia la habitación" }, { caption: "Y fuera, a la terraza" }],
    },
  },
};
