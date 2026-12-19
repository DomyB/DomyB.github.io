import type { House } from "../house";
import type { Translation } from "../localize";

/** The house in this language. Text only; see content/localize.ts. */
export const house: Translation<House> = {
  address: { neighbourhood: "Parioli" },

  images: {
    opening: { alt: "Roma al atardecer: la cúpula de San Pedro sobre el Tíber y sus puentes" },
    facade: { alt: "Una casa de fachada clara y tres plantas, con contraventanas de madera, un balcón y una portada tallada" },
    key: { alt: "Una mano gira una larga llave de hierro en una puerta de madera oscura" },
    hall: { alt: "Puertas altas abiertas a una sucesión de salas, con cortinas largas y suelo de parqué" },
    salon: { alt: "Un banco con cojines en un mirador de tres altos ventanales" },
    table: { alt: "Una mesa larga con sillas de terciopelo verde bajo un espejo redondo" },
    library: { alt: "Libros antiguos encuadernados en piel en un estante de madera" },
    street: { alt: "Ventanas con contraventanas en fachadas ocres y terracota de una calle romana" },
    lane: { alt: "Una calle estrecha de Roma entre altas casas ocres" },
    villa: { alt: "Una casa de campo entre cipreses, en lo alto de una colina, al amanecer" },
  },

  story: {
    prologue:
      "En Roma hay una casa con apenas un puñado de habitaciones. Ni recepción ni pasillos numerados: una puerta, una escalera y alguien que ya sabe tu nombre antes de que llames al timbre.",
    door: {
      title: ["Toda estancia empieza", "con una llave"],
      body: [
        "Llegas como llegaría un invitado de la familia: desde la calle, por la vieja puerta, al frescor del vestíbulo, mientras tu equipaje ya va camino de arriba.",
        "A partir de ese momento, un equipo dedicado cuida de tu estancia para que una habitación en una ciudad que no es la tuya empiece a sentirse propia.",
      ],
    },
    rooms: {
      body: "Una en cada planta, del jardín al tejado. Cada una con su carácter, su luz y algo que no encontrarás en ninguna otra.",
    },
    day: [
      {
        title: "La mañana",
        body: "Luz entre las contraventanas, unas sábanas que no hay por qué dejar y el primer café del día, como lo toma la ciudad: corto, caliente y sin prisas.",
        image: { alt: "Un espresso en una taza marrón sobre una mesa de mármol" },
      },
      {
        title: "La ciudad a pie",
        body: "Deja el plano en la habitación. Las calles que rodean la casa invitan a caminar: muros ocres, contraventanas abiertas, un parque al final de la calle y, a un corto trayecto, el centro.",
        image: { alt: "Una calle estrecha de Roma entre altas casas ocres" },
      },
      {
        title: "La hora dorada",
        body: "Cada tarde, durante una hora, Roma se tiñe del color del albaricoque. Es el momento de volver, abrir algo frío y, a propósito, no hacer casi nada.",
        image: { alt: "Tres copas de vino ambarino a la luz baja del atardecer" },
      },
      {
        title: "La casa de noche",
        body: "La calle se queda en silencio. La llave sigue en tu bolsillo, la luz del vestíbulo está encendida y la casa es tuya hasta que amanezca.",
        image: { alt: "Tejados y cúpulas de Roma bajo un cielo suave de atardecer" },
      },
    ],
    shared: [
      { name: "El salón", body: "Un banco junto al ventanal, una pared de libros y nadie que te invite a marcharte." },
      { name: "La mesa larga", body: "Donde empiezan las mañanas y, algunas noches, se descorcha una botella." },
      { name: "El vestíbulo", body: "Puertas altas, parqué antiguo y la escalera que sube a cada habitación." },
    ],
  },

  nearby: [
    { name: "Villa Borghese", kind: "Parque", note: "El gran jardín de Roma: pinos piñoneros, un lago y la terraza del Pincio." },
    { name: "Galería Borghese", kind: "Museo", note: "Bernini y Caravaggio, con entrada a hora fija. Conviene reservar." },
    { name: "Villa Ada", kind: "Parque", note: "Más agreste y tranquila que Villa Borghese; es donde sale a correr el barrio." },
    { name: "Auditorium Parco della Musica", kind: "Música", note: "Las tres salas de conciertos de Renzo Piano." },
    { name: "MAXXI", kind: "Museo", note: "El museo de Zaha Hadid para el arte del siglo XXI." },
    { name: "Galería Nacional de Arte Moderno", kind: "Museo", note: "Pintura italiana moderna, a las puertas del parque." },
    { name: "Piazza del Popolo", kind: "Centro histórico", note: "La puerta norte de la ciudad antigua, donde empieza el centro." },
    { name: "Escalinata de la Plaza de España", kind: "Centro histórico", note: "La plaza y, a su alrededor, las calles del Tridente." },
    { name: "Fontana di Trevi", kind: "Centro histórico", note: "Mejor a primera hora de la mañana o ya entrada la noche." },
    { name: "Roma Termini", kind: "Estación", note: "La estación central, con el tren exprés al aeropuerto." },
  ],
};
