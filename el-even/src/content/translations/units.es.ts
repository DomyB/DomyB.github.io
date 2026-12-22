import type { Translation } from "../localize";
import type { UnitContent } from "../units";

/** The rooms in this language, by slug. Text only; see content/localize.ts. */
export const units: Record<string, Translation<UnitContent>> = {
  "il-giardino": {
    mood: "Verde, tranquila, en planta baja",
    summary: "La habitación de la planta baja, con entrada propia desde el patio ajardinado. El rincón más tranquilo de la casa.",
    description: [
      "Tras la vieja puerta de madera, al fondo del patio ajardinado: una habitación luminosa y sencilla, con cama de nogal, sábanas blancas y una ventana llena de hojas.",
      "El baño es la sorpresa: conserva su alicatado original en verde salvia. Aquí las mañanas no empiezan con la calle, sino con el jardín.",
    ],
    specs: {
      beds: "Cama queen size",
      view: "El patio ajardinado",
      floor: "Planta baja, entrada independiente",
    },
    amenities: ["Entrada propia desde el jardín", "Aire acondicionado", "Wi-Fi rápido", "Cafetera de espresso", "Escritorio", "Ducha a ras de suelo", "Ropa de cama y toallas", "Limpieza diaria"],
    images: [
      { alt: "Un rincón luminoso del dormitorio: sábanas blancas, una lámpara de cobre y un ventanal alto con cortinas claras" },
      { alt: "Una vieja puerta de madera con una corona, en un muro cubierto de hojas" },
      { alt: "Un cabecero de nogal y una mesilla redonda con una lámpara de cobre" },
      { alt: "Unas gafas de leer sobre un libro abierto, encima de una colcha blanca" },
      { alt: "Un baño alicatado en verde salvia, con una bata de seda colgada en la puerta" },
    ],
    tour: [
      { line: "Aquí la mañana entra por el jardín, no por la calle." },
      { line: "Una cama de nogal, sábanas blancas y una lámpara encendida para ti." },
      { line: "El rincón más tranquilo de la casa: el sitio perfecto para terminar el libro." },
      { line: "Y la sorpresa: el baño, todavía en su verde salvia original." },
    ],
    stepInside: {
      frames: [{ caption: "Por la puerta del jardín" }, { caption: "Hacia la luz de la mañana" }, { caption: "El baño verde" }],
    },
  },
  "piano-nobile": {
    mood: "La gran habitación, con balcón",
    summary: "La habitación principal de la casa, en la primera planta: techos altos, cortinas hasta el suelo y el balcón que se asoma sobre la puerta de entrada.",
    description: [
      "La habitación en torno a la cual se construyó la casa. Altos ventanales vestidos con pesados cortinajes, un sofá capitoné a los pies de la cama y, al lado, una sala de estar propia.",
      "Abre las contraventanas: la calle a tus pies y, a tu altura, el palazzo de enfrente. Ideal para una pareja que busca amplitud o para una familia pequeña.",
    ],
    specs: {
      beds: "Cama king size y sofá cama doble",
      view: "La calle, desde el balcón",
      floor: "Primera planta",
    },
    amenities: ["Balcón a la calle", "Sala de estar independiente", "Aire acondicionado", "Wi-Fi rápido", "Cafetera de espresso", "Bañera con grifería de latón", "Ropa de cama y toallas", "Limpieza diaria"],
    images: [
      { alt: "Dormitorio con un sofá capitoné a los pies de la cama y cortinas de suelo a techo" },
      { alt: "Una mano gira una larga llave de hierro en una puerta de madera oscura" },
      { alt: "Sala de estar con un sillón rojo y un gran ventanal frente a un palazzo ocre" },
      { alt: "Grifo de latón envejecido sobre una bañera blanca" },
      { alt: "Ventanas con contraventanas en fachadas ocres y terracota de una calle romana" },
    ],
    tour: [
      { line: "La habitación en torno a la cual se construyó la casa: techos altos, cortinas hasta el suelo." },
      { line: "Al lado, una sala de estar solo para ti." },
      { line: "Llena la bañera. Estos grifos de latón han visto días más largos que el tuyo." },
      { line: "Y abre las contraventanas: desde el balcón, toda la calle queda a tus pies." },
    ],
    stepInside: {
      frames: [{ caption: "Gira la llave" }, { caption: "Los primeros pasos dentro" }, { caption: "Y, desde el balcón, la calle" }],
    },
  },
  "la-loggia": {
    mood: "Madera oscura, bañera de piedra",
    summary: "En la segunda planta, tras unas contraventanas oscuras: una habitación para dormir a pierna suelta, con una honda bañera de piedra donde cerrar el día.",
    description: [
      "Una habitación serena en lo alto de la segunda planta: cabecero de paneles, lámparas de latón y contraventanas que dejan la tarde fuera por completo.",
      "Un pequeño rincón de estar, en lino claro, mira a la calle. La bañera exenta de piedra es el motivo por el que los huéspedes piden esta habitación por su nombre.",
    ],
    specs: {
      beds: "Cama king size y diván individual",
      floor: "Segunda planta",
    },
    amenities: ["Bañera exenta de piedra", "Rincón de estar", "Aire acondicionado", "Wi-Fi rápido", "Cafetera de espresso", "Contraventanas opacas", "Ropa de cama y toallas", "Limpieza diaria"],
    images: [
      { alt: "Dormitorio con cabecero de paneles, apliques de latón y contraventanas oscuras" },
      { alt: "Tirador de hierro forjado en una vieja puerta claveteada" },
      { alt: "Sofá de lino claro con una manta de punto, láminas enmarcadas y mesitas auxiliares de madera" },
      { alt: "Mesa y sillas blancas junto a una ventana con visillos" },
      { alt: "Bañera exenta de piedra junto a una palmera, en un baño rodeado de muros" },
    ],
    tour: [
      { line: "Madera oscura, lámparas de latón. Cierra las contraventanas y la tarde se queda fuera." },
      { line: "Un rincón en lino claro, para la hora en que nadie te busca." },
      { line: "Una mesa junto a la ventana, para dos cafés y ningún plan." },
      { line: "Y por esto la piden por su nombre: la bañera de piedra." },
    ],
    stepInside: {
      frames: [{ caption: "Ante la puerta" }, { caption: "Contraventanas entornadas" }, { caption: "La bañera de piedra" }],
    },
  },
  altana: {
    mood: "Bajo el tejado, sobre la ciudad",
    summary: "La habitación bajo el tejado, con una terraza propia desde la que la mirada cruza la ciudad hasta la cúpula de San Pedro.",
    description: [
      "En lo alto de la escalera: una cama baja vestida de lino blanco, tonos neutros y cálidos, y una pequeña sala de estar iluminada por lámparas de ratán.",
      "La terraza es la razón para subir. Con la primera luz, la cúpula de San Pedro se recorta nítida sobre los tejados.",
    ],
    specs: {
      beds: "Cama king size",
      view: "La ciudad y San Pedro, desde la terraza",
      floor: "Última planta",
    },
    amenities: ["Terraza privada en la azotea", "Sala de estar", "Aire acondicionado", "Wi-Fi rápido", "Cafetera de espresso", "Ducha efecto lluvia", "Ropa de cama y toallas", "Limpieza diaria"],
    images: [
      { alt: "Cama baja con sábanas blancas sobre una estructura de madera clara" },
      { alt: "Un farol sobre una puerta con contraventanas, en un muro rosa pálido" },
      { alt: "Sala de estar en tonos neutros y cálidos, con lámparas colgantes de ratán y un sofá gris" },
      { alt: "Tejados y cúpulas de Roma bajo un cielo suave de atardecer" },
      { alt: "La cúpula de San Pedro al amanecer, vista tras unas figuras de piedra tallada" },
    ],
    tour: [
      { line: "En lo alto de la escalera, una cama baja y colores claros y cálidos." },
      { line: "Lámparas de ratán, un sofá y la ciudad que se va callando ahí abajo." },
      { line: "Abre la puerta de la terraza: los tejados de Roma, todos a la vez." },
      { line: "Con la primera luz, la cúpula de San Pedro se recorta nítida sobre los tejados." },
    ],
    stepInside: {
      frames: [{ caption: "Bajo el farol" }, { caption: "Arriba, la habitación" }, { caption: "Y fuera, la terraza" }],
    },
  },
};
