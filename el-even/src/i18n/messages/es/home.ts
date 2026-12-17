import type { HomeMessages } from "../en/home";

export const home: HomeMessages = {
  roomNumbers: ["Ninguna", "Una", "Dos", "Tres", "Cuatro", "Cinco", "Seis", "Siete", "Ocho", "Nueve", "Diez", "Once", "Doce"],
  chapters: {
    door: "La puerta",
    house: "La casa",
    rooms: "Las habitaciones",
    day: "Un día aquí",
    streets: "Las calles",
    next: "Lo que viene",
  },
  hero: {
    eyebrow: "Una casa en Roma",
    line1: "Una hospitalidad fuera de lo común",
    line2: "en <accent>Roma</accent>",
    lead: { one: "Una casa, una habitación y una historia que empieza en la puerta.", other: "Una casa, {count} habitaciones y una historia que empieza en la puerta." },
    cue: "La historia",
    fallbackImageAlt: "La Fontana de Trevi en Roma, iluminada de noche",
  },
  book: {
    heading: "Reserva tu estancia",
    direct: "Reserva directa con la casa",
  },
  prologue: "Prólogo",
  door: {
    storyLink: "La historia de la casa",
  },
  house: {
    title: "Un hogar, <accent>no</accent> un hotel",
    lead: "Entre la puerta de la calle y la tuya hay una casa para usar a tu gusto: rincones para leer, una mesa en la que quedarse, una escalera gastada por un siglo de pasos.",
    rowLabel: "Los espacios de la casa, desplázate de lado",
    ownDoor: "Y luego, tu propia puerta.",
  },
  rooms: {
    title: { one: "Una habitación, <accent>única</accent>", other: "{count} habitaciones, <accent>todas distintas</accent>" },
    lead: "{body} Elige una planta en el dibujo, o un nombre.",
    sleeps: { one: "{n} plaza", other: "{n} plazas" },
    size: "{n} m²",
    allLink: "Todas las habitaciones, una junto a otra",
  },
  day: {
    title: "Del primer café <accent>a la última luz</accent>",
  },
  streets: {
    title: "{place}, <accent>a pie</accent>",
    lead: "La casa está en {street}, en uno de los barrios que El-Even considera de los más exclusivos de Roma: residencial, verde y a pocos minutos del gran parque y, más allá, del centro histórico.",
    mapLink: "Explora el mapa",
  },
  fallback: {
    heading: "Qué esperar",
    notListed: "Las habitaciones aún no figuran en la web.",
    write: "Escribe al equipo con tus fechas y te responderán personalmente con la disponibilidad.",
    enquire: "Consultar por email",
    enquirySubject: "Consulta de estancia",
  },
  villa: {
    mark: "Próximamente",
    title: "El próximo capítulo está <accent>en el campo</accent>",
    fallbackImageAlt: "Un hombre con un cubo por un sendero entre árboles altos y hierba silvestre",
  },
  close: {
    mark: "Tu capítulo",
    title: "El resto de la historia <accent>es tuyo</accent>",
    canBook: "Elige tus fechas y tu habitación. Reservas directamente con la casa, y el equipo se encarga del resto.",
    cannotBook: "Escribe al equipo con tus fechas. Te responderán personalmente.",
    reserve: "Reserva tu estancia",
    write: "Escríbenos",
    sample:
      "El-Even es una casa en Roma; eso está confirmado. La dirección, las habitaciones, sus tarifas, la historia que cuenta esta página y todas las fotografías son ejemplos de demostración y se sustituirán antes del lanzamiento.",
  },
};
