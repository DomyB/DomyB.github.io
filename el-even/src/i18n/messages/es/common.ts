import type { CommonMessages } from "../en/common";

export const common: CommonMessages = {
  site: {
    tagline: "Una hospitalidad fuera de lo común en Roma",
    description: "Una casa en Roma y unas pocas habitaciones en su interior: únicas, acogedoras y con estilo, con la calidez de la hospitalidad italiana.",
    shortDescription: "Una casa en Roma y unas pocas habitaciones en su interior, cada una distinta de las demás.",
    socialImageAlt: "La Fontana de Trevi en Roma, de noche",
  },
  footer: {
    invitation: "La puerta está abierta.",
    invitationAccent: "Pasa.",
    theHouse: "La casa",
    forGuests: "Para los huéspedes",
    footerNav: "Pie de página",
    guestNav: "Información para los huéspedes",
    stayInfo: "Información sobre la estancia",
    privacy: "Privacidad",
    staffSignIn: "Acceso del equipo",
  },
  demo: {
    label: "Demostración.",
    short: "Habitaciones, fotografías y cuentas de ejemplo",
    long: "; no es un sitio de reservas activo. No introduzcas datos personales ni de pago reales",
  },
  /** Offered to a guest whose account was opened for them while booking. */
  choosePassword: {
    lead: "Has iniciado sesión en este dispositivo. Elige una contraseña para volver a tu reserva desde cualquier lugar.",
    label: "Elige una contraseña",
    hint: "Al menos {min} caracteres.",
    save: "Guardar la contraseña",
  },
  sample: {
    tag: "Ejemplo",
    notice: "Contenido de ejemplo.",
  },
  count: {
    nights: { one: "{n} noche", other: "{n} noches" },
    guests: { one: "{n} huésped", other: "{n} huéspedes" },
    adults: { one: "{n} adulto", other: "{n} adultos" },
    children: { one: "{n} niño", other: "{n} niños" },
  },
  status: {
    booking: {
      pending: "Pendiente de confirmación",
      confirmed: "Confirmada",
      checked_in: "En casa",
      checked_out: "Salida hecha",
      cancelled: "Cancelada",
      expired: "Bloqueo vencido",
    },
    ticket: {
      open: "Nueva",
      in_progress: "En curso",
      done: "Hecha",
      closed: "Cerrada",
    },
    housekeeping: {
      clean: "Limpia, lista",
      dirty: "Por limpiar",
      cleaning: "En limpieza",
      inspect: "Lista para revisar",
      out_of_order: "Fuera de servicio",
    },
  },
  payment: {
    card: "tarjeta",
    choice: {
      online: "Pago en línea",
      bank_transfer: "Transferencia bancaria",
      on_arrival: "Pago en el alojamiento",
      arrange: "Por acordar con el equipo",
    },
    method: {
      stripe: "En línea (Stripe)",
      bank_transfer: "Transferencia bancaria",
      cash: "Efectivo",
      card_terminal: "Datáfono",
      other: "Otro",
    },
    options: {
      online: {
        label: "Pagar ahora en línea, de forma segura",
        detail: "Tarjeta, Apple Pay, Google Pay y los demás métodos que se ofrecen al pagar. Gestionado por Stripe; tu reserva queda confirmada en cuanto el pago se completa.",
      },
      bank_transfer: {
        label: "Transferencia bancaria",
        detail: "Guardamos la habitación 72 horas y confirmamos cuando llega tu transferencia.",
      },
      on_arrival: {
        label: "Pago en el alojamiento",
        detail: "Tu solicitud se guarda 48 horas mientras el equipo la confirma. El pago se hace a la llegada.",
      },
    },
  },
  ticket: {
    kind: { service: "Solicitud", complaint: "Queja", enquiry: "Mensaje" },
    department: { service: "Servicio", housekeeping: "Limpieza", maintenance: "Mantenimiento", front_desk: "Recepción" },
    categories: {
      service: { label: "Comida, bebida o una entrega en la habitación", hint: "Dinos qué te apetece y para cuándo." },
      housekeeping: { label: "Limpieza, ropa de cama o toallas", hint: "Por ejemplo, toallas limpias o un repaso." },
      maintenance: { label: "Algo necesita arreglo", hint: "Describe qué no funciona y dónde." },
      front_desk: { label: "Otra cosa", hint: "Traslados, llegada tardía, dudas sobre tu estancia." },
    },
  },
  roles: {
    guest: "Huésped",
    cleaner: "Limpieza",
    server: "Servicio",
    manager: "Responsable",
    owner: "Propietario",
  },
  arrival: {
    unknown: "Aún no lo sé",
    before_15: "Antes de las 15:00",
    "15_18": "15:00 – 18:00",
    "18_21": "18:00 – 21:00",
    after_21: "Después de las 21:00",
  },
  occasion: {
    none: "Solo una estancia",
    anniversary: "Aniversario",
    honeymoon: "Luna de miel",
    birthday: "Cumpleaños",
    family: "Vacaciones en familia",
    work: "Trabajo",
  },
};
