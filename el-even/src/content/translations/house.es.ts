import type { House } from "../house";
import type { Translation } from "../localize";

/** The house in this language. Text only; see content/localize.ts. */
export const house: Translation<House> = {
  address: { neighbourhood: "Parioli" },

  images: {
    opening: { alt: "Roma al atardecer: la cúpula de San Pedro sobre el Tíber y sus puentes" },
    facade: { alt: "Una casa clara de tres plantas con contraventanas de madera, un balcón y una puerta tallada" },
    key: { alt: "Una mano que gira una larga llave de hierro en una puerta de madera oscura" },
    hall: { alt: "Altas puertas abiertas a una sucesión de estancias, con cortinas largas y suelo de parqué" },
    salon: { alt: "Un banco con cojines en un mirador de tres altos ventanales" },
    table: { alt: "Una mesa larga con sillas de terciopelo verde bajo un espejo redondo" },
    library: { alt: "Viejos libros encuadernados en piel en un estante de madera" },
    street: { alt: "Ventanas con contraventanas en casas ocres y terracota a lo largo de una calle romana" },
    lane: { alt: "Una calle estrecha de Roma entre altas casas ocres" },
    villa: { alt: "Una casa de campo entre cipreses, en una colina al amanecer" },
  },

  story: {
    prologue:
      "Hay en Roma una casa con apenas un puñado de habitaciones. Sin recepción ni pasillos numerados: una puerta, una escalera y alguien que sabe tu nombre antes de que llames al timbre.",
    door: {
      title: ["Cada estancia empieza", "con una llave"],
      body: [
        "Llegas desde la calle como lo haría un invitado de la familia: por la vieja puerta, al frescor del vestíbulo, con tu equipaje ya camino de arriba.",
        "Desde ese momento, un equipo dedicado cuida de tu estancia, para que una habitación en la ciudad de otros empiece a sentirse tuya.",
      ],
    },
    rooms: {
      body: "Una en cada planta, del jardín al tejado. Cada una tiene su carácter, su luz y algo que no encontrarás en las demás.",
    },
    day: [
      {
        title: "Mañana",
        body: "Luz entre las contraventanas, unas sábanas que no tienes por qué dejar y el primer café del día, preparado como lo toma la ciudad: corto, caliente y sin prisa.",
        image: { alt: "Un espresso en una taza marrón sobre una mesa de mármol" },
      },
      {
        title: "La ciudad a pie",
        body: "Deja el mapa en la habitación. Las calles alrededor de la casa son para caminarlas: muros ocres, contraventanas abiertas, un parque al final de la calle y, a un corto trayecto, el centro.",
        image: { alt: "Una calle estrecha de Roma entre altas casas ocres" },
      },
      {
        title: "La hora dorada",
        body: "Cada tarde, durante una hora, Roma se vuelve del color de los albaricoques. Es el momento de volver, abrir algo frío y hacer muy poco, a propósito.",
        image: { alt: "Tres copas de vino ambarino a la luz rasante del atardecer" },
      },
      {
        title: "La casa de noche",
        body: "La calle se queda en silencio. La llave sigue en tu bolsillo, la luz del vestíbulo está encendida y la casa es tuya hasta la mañana.",
        image: { alt: "Tejados y cúpulas de iglesias de Roma bajo un suave cielo de atardecer" },
      },
    ],
    shared: [
      { name: "El salón", body: "Un banco junto a la ventana, una pared de libros y nadie que te pida que te vayas." },
      { name: "La mesa larga", body: "Donde empiezan las mañanas y, algunas noches, se abre una botella." },
      { name: "El vestíbulo", body: "Puertas altas, parqué antiguo y la escalera que lleva a cada habitación." },
    ],
  },

  nearby: [
    { name: "Villa Borghese", kind: "Parque", note: "El gran jardín de Roma: pinos piñoneros, un lago y la terraza del Pincio." },
    { name: "Galería Borghese", kind: "Museo", note: "Bernini y Caravaggio, con entrada por franja horaria. Reserva con antelación." },
    { name: "Villa Ada", kind: "Parque", note: "Más salvaje y tranquila que Villa Borghese; aquí sale a correr el barrio." },
    { name: "Auditorium Parco della Musica", kind: "Música", note: "Las tres salas de conciertos de Renzo Piano." },
    { name: "MAXXI", kind: "Museo", note: "El museo de Zaha Hadid dedicado al arte del siglo XXI." },
    { name: "Galería Nacional de Arte Moderno", kind: "Museo", note: "Pintura italiana moderna, a las puertas del parque." },
    { name: "Plaza del Popolo", kind: "Centro histórico", note: "La puerta norte de la ciudad antigua, donde empieza el centro." },
    { name: "Escalinata de la Plaza de España", kind: "Centro histórico", note: "La Plaza de España y las calles del Tridente." },
    { name: "Fontana de Trevi", kind: "Centro histórico", note: "Mejor a primera hora de la mañana o a altas horas de la noche." },
    { name: "Estación Termini", kind: "Estación", note: "La estación principal, con el tren exprés al aeropuerto." },
  ],
};
