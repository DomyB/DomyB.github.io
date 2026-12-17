import type { LaunchBlocker, Property, Translation } from "../localize";

/** The property facts in this language. Text only; see content/localize.ts. */
export const property: Translation<Property> = {
  tagline: "Una hospitalidad fuera de lo común en Roma",
  promise: "Autenticidad italiana con estilo",
  city: "Roma",
  country: "Italia",

  introduction: [
    "Una casa en Roma y, dentro, un puñado de habitaciones: únicas, acogedoras y con estilo, con la calidez de la hospitalidad italiana desde el momento en que llegas.",
    "Un equipo dedicado cuida de cada estancia, ya sea una escapada romántica o unas vacaciones en familia, con el trato personal que hace que una habitación se sienta como en casa.",
  ],

  highlights: [
    {
      title: "Una casa, no un hotel",
      body: "Todas las habitaciones están bajo el mismo techo y cada una es distinta: única, acogedora y con estilo, en palabras de la propia casa.",
    },
    {
      title: "Una de las zonas más exclusivas de Roma",
      body: "La casa está en la zona de la ciudad que ella misma describe como una de las más exclusivas de Roma.",
    },
    {
      title: "Un equipo dedicado",
      body: "Desde tu llegada, un equipo está a tu disposición para que la estancia sea fluida y personal.",
    },
  ],

  villa: {
    title: "Una villa en la campiña romana",
    body: "La próxima dirección de El-Even está en camino: un refugio exclusivo en el corazón de la campiña romana, con cinco alojamientos independientes y un gran parque privado.",
    facts: [{ label: "Alojamientos" }, { label: "Parque privado", value: "30.000 m²" }, { label: "Entorno", value: "Campiña romana" }],
    alsoPromised: ["Vistas al campo", "Productos locales"],
  },
};

/** The launch list in this language, in the same order as in content/property.ts. */
export const launchBlockers: LaunchBlocker[] = [
  {
    area: "Habitaciones",
    needed:
      "La lista real de habitaciones: nombres, descripciones, superficie, camas, capacidad, vistas, planta, equipamiento. Las cuatro habitaciones del catálogo (Il Giardino, Piano Nobile, La Loggia, L’Altana) son ejemplos inventados.",
  },
  {
    area: "La casa",
    needed:
      "La dirección real de la casa y su posición en el mapa, cómo es la casa, sus espacios comunes y su historia. Todo lo que hay en content/house.ts, incluida la dirección en Viale Parioli, es de ejemplo.",
  },
  {
    area: "Fotografía",
    needed:
      "Fotografías propias de la casa, su puerta, cada habitación y sus vistas (e idealmente un vídeo entrando en la habitación). Todo lo que hay en public/photos/sample son fotos de archivo que muestran otros lugares.",
  },
  {
    area: "Tarifas",
    needed: "Tarifas por noche, estancias mínimas y cualquier precio de temporada, que el propietario introduce en Staff → Habitaciones y tarifas.",
  },
  {
    area: "Pagos",
    needed: "Una cuenta de Stripe a nombre de la sociedad gestora, con los métodos de pago que se quieran ofrecer activados, y sus claves en las variables de entorno.",
  },
  {
    area: "Políticas",
    needed:
      "Horarios de check-in y check-out, condiciones de cancelación, normas de la casa, gestión de la tasa turística municipal. Los horarios se fijan en Staff → Ajustes; el resto requiere un texto de políticas por escrito.",
  },
  {
    area: "Legal",
    needed:
      "Número de IVA, código CIN y una política de privacidad revisada para reservas, cuentas y pagos. El registro de huéspedes en el portal de la policía (Alloggiati Web) sigue siendo un trámite manual.",
  },
  {
    area: "Correo electrónico",
    needed: "Una clave de un proveedor de correo electrónico para que se entreguen las confirmaciones, los restablecimientos de contraseña y los avisos al equipo.",
  },
  {
    area: "Teléfono",
    needed: "Un número de teléfono o de WhatsApp, si la casa quiere publicar uno. La web de referencia solo indica un correo electrónico.",
  },
];
