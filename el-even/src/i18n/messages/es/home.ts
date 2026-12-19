import type { HomeMessages } from "../en/home";

export const home: HomeMessages = {
  roomNumbers: ["Ninguna", "Una", "Dos", "Tres", "Cuatro", "Cinco", "Seis", "Siete", "Ocho", "Nueve", "Diez", "Once", "Doce"],
  chapters: {
    door: "La puerta",
    house: "La casa",
    rooms: "Las habitaciones",
    day: "Un día aquí",
    streets: "El barrio",
    next: "Lo que vendrá",
  },
  hero: {
    eyebrow: "Una casa en Roma",
    line1: "Hospitalidad",
    line2: "singular en <accent>Roma</accent>",
    lead: {
      one: "Una casa, una sola habitación y una historia que empieza en la puerta.",
      other: "Una casa, {count} habitaciones y una historia que empieza en la puerta.",
    },
    cue: "La historia",
    fallbackImageAlt: "La Fontana di Trevi, en Roma, iluminada de noche",
  },
  book: {
    heading: "Reserva tu estancia",
    direct: "Directamente con la casa",
  },
  prologue: "Prólogo",
  door: {
    storyLink: "La historia de la casa",
  },
  house: {
    title: "Más <accent>casa</accent> que hotel",
    lead: "Entre la puerta de la calle y la de tu habitación hay toda una casa para vivirla a tu aire: rincones para leer, una mesa donde alargar la sobremesa, una escalera gastada por un siglo de pasos.",
    rowLabel: "Los espacios de la casa; desliza en horizontal",
    ownDoor: "Y, por fin, tu propia puerta.",
  },
  rooms: {
    title: { one: "Una habitación <accent>como ninguna</accent>", other: "{count} habitaciones, <accent>ninguna igual</accent>" },
    lead: "{body} Elige una planta en el dibujo, o una habitación por su nombre.",
    sleeps: { one: "{n} persona", other: "{n} personas" },
    size: "{n} m²",
    allLink: "Todas las habitaciones, de un vistazo",
  },
  day: {
    title: "Del primer café <accent>a la última luz</accent>",
  },
  streets: {
    title: "{place}, <accent>a pie</accent>",
    lead: "La casa está en {street}, en uno de los barrios que El-Even tiene por los más exclusivos de Roma: residencial, verde, a pocos minutos del gran parque y, más allá, del centro histórico.",
    mapLink: "Ver el mapa",
  },
  fallback: {
    heading: "Qué te espera",
    notListed: "Las habitaciones aún no están publicadas en la web.",
    write: "Escribe al equipo con tus fechas y te contestará personalmente con lo que haya disponible.",
    enquire: "Escribir por correo",
    enquirySubject: "Consulta de disponibilidad",
  },
  villa: {
    mark: "Próximamente",
    title: "El próximo capítulo se escribe <accent>en el campo</accent>",
    fallbackImageAlt: "Un hombre con un cubo camina por un sendero entre árboles altos y hierba silvestre",
  },
  close: {
    mark: "Tu capítulo",
    title: "El resto de la historia <accent>lo escribes tú</accent>",
    canBook: "Elige tus fechas y tu habitación. Reservas directamente con la casa, y del resto se ocupa el equipo.",
    cannotBook: "Escribe al equipo con tus fechas: te contestará personalmente.",
    reserve: "Reserva tu estancia",
    write: "Escríbenos",
    sample:
      "Que El-Even es una casa en Roma está confirmado. La dirección, las habitaciones y sus tarifas, la historia que cuenta esta página y todas las fotografías son ejemplos de demostración, y se sustituirán antes del lanzamiento.",
  },
};
