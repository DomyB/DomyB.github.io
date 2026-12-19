import type { LaunchBlocker, Property, Translation } from "../localize";

/** The property facts in this language. Text only; see content/localize.ts. */
export const property: Translation<Property> = {
  tagline: "Hospitalidad singular en Roma",
  promise: "Italia auténtica, con estilo",
  city: "Roma",
  country: "Italia",

  introduction: [
    "Una casa en Roma y, dentro, un puñado de habitaciones únicas, acogedoras y con estilo, con la calidez de la hospitalidad italiana desde el momento en que llegas.",
    "Un equipo dedicado cuida de cada estancia, sea una escapada romántica o unas vacaciones en familia, con ese trato personal que hace que una habitación se sienta como en casa.",
  ],

  highlights: [
    {
      title: "Una casa, no un hotel",
      body: "Todas las habitaciones comparten techo, y ninguna se parece a otra: únicas, acogedoras y con estilo, en palabras de la propia casa.",
    },
    {
      title: "En uno de los barrios más exclusivos de Roma",
      body: "La casa se encuentra en la zona de la ciudad que El-Even describe como una de las más exclusivas de Roma.",
    },
    {
      title: "Un equipo dedicado",
      body: "Desde tu llegada, un equipo está a tu disposición para que la estancia transcurra sin contratiempos y con un trato personal.",
    },
  ],

  villa: {
    title: "Una villa en la campiña romana",
    body: "La próxima dirección de El-Even ya está en camino: un refugio exclusivo en plena campiña romana, con cinco alojamientos independientes y un gran parque privado.",
    facts: [{ label: "Alojamientos" }, { label: "Parque privado", value: "30.000 m²" }, { label: "Entorno", value: "Campiña romana" }],
    alsoPromised: ["Vistas a la campiña", "Productos de la tierra"],
  },
};

/** The launch list in this language, in the same order as in content/property.ts. */
export const launchBlockers: LaunchBlocker[] = [
  {
    area: "Habitaciones",
    needed:
      "La lista real de habitaciones: nombres, descripciones, superficie, camas, capacidad, vistas, planta y equipamiento. Las cuatro habitaciones del catálogo (Il Giardino, Piano Nobile, La Loggia, L’Altana) son ejemplos inventados.",
  },
  {
    area: "La casa",
    needed:
      "La dirección real de la casa y su posición en el mapa, cómo es la casa, sus espacios comunes y su historia. Todo lo que contiene content/house.ts, incluida la dirección en Viale Parioli, es de ejemplo.",
  },
  {
    area: "Fotografía",
    needed:
      "Fotografías propias de la casa, de su puerta, de cada habitación y de sus vistas (y, a ser posible, un vídeo del recorrido hasta la habitación). Todo lo que hay en public/photos/sample son fotos de archivo de otros lugares.",
  },
  {
    area: "Tarifas",
    needed: "Precios por noche, estancias mínimas y posibles tarifas de temporada, que la propiedad introduce en Gestión → Habitaciones y tarifas.",
  },
  {
    area: "Pagos",
    needed: "Una cuenta de Stripe a nombre de la sociedad gestora, con los métodos de pago que se quieran ofrecer activados, y sus claves en las variables de entorno.",
  },
  {
    area: "Condiciones",
    needed:
      "Horarios de check-in y check-out, condiciones de cancelación, normas de la casa y gestión de la tasa turística municipal. Los horarios se fijan en Gestión → Ajustes; el resto requiere un texto de condiciones por escrito.",
  },
  {
    area: "Legal",
    needed:
      "Número de IVA, código CIN y una política de privacidad revisada para reservas, cuentas y pagos. La comunicación de huéspedes al portal de la policía (Alloggiati Web) sigue siendo un trámite manual.",
  },
  {
    area: "Correo electrónico",
    needed: "La clave de un proveedor de correo electrónico, para que lleguen las confirmaciones, los enlaces para restablecer la contraseña y los avisos al equipo.",
  },
  {
    area: "Teléfono",
    needed: "Un número de teléfono o de WhatsApp, si la casa quiere publicarlo. La web de referencia solo indica un correo electrónico.",
  },
];
