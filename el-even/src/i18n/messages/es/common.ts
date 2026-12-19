import type { CommonMessages } from "../en/common";

export const common: CommonMessages = {
  site: {
    tagline: "Hospitalidad singular en Roma",
    description: "Una casa en Roma y, dentro, un puñado de habitaciones únicas, acogedoras y con estilo, con la calidez de la hospitalidad italiana.",
    shortDescription: "Una casa en Roma con un puñado de habitaciones, ninguna igual a otra.",
    socialImageAlt: "La Fontana di Trevi, en Roma, de noche",
  },
  footer: {
    invitation: "La puerta está abierta.",
    invitationAccent: "Adelante.",
    theHouse: "La casa",
    forGuests: "Para huéspedes",
    footerNav: "Pie de página",
    guestNav: "Información para huéspedes",
    stayInfo: "Información práctica",
    privacy: "Privacidad",
    staffSignIn: "Acceso del equipo",
  },
  /** Offered to a guest whose account was opened for them while booking. */
  choosePassword: {
    lead: "Has iniciado sesión en este dispositivo. Elige una contraseña y podrás volver a tu reserva desde cualquier lugar.",
    label: "Elige una contraseña",
    hint: "Al menos {min} caracteres.",
    save: "Guardar contraseña",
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
      pending: "Pendiente de confirmar",
      confirmed: "Confirmada",
      checked_in: "En la casa",
      checked_out: "Salida realizada",
      cancelled: "Cancelada",
      expired: "Caducada",
    },
    ticket: {
      open: "Nueva",
      in_progress: "En curso",
      done: "Resuelta",
      closed: "Cerrada",
    },
    housekeeping: {
      clean: "Limpia y lista",
      dirty: "Por limpiar",
      cleaning: "En limpieza",
      inspect: "Por revisar",
      out_of_order: "Fuera de servicio",
    },
  },
  payment: {
    card: "tarjeta",
    choice: {
      online: "Pago online",
      bank_transfer: "Transferencia bancaria",
      on_arrival: "Pago a la llegada",
      arrange: "A convenir con el equipo",
    },
    method: {
      stripe: "Online (Stripe)",
      bank_transfer: "Transferencia bancaria",
      cash: "Efectivo",
      card_terminal: "Datáfono",
      other: "Otro",
    },
    options: {
      online: {
        label: "Pagar ahora online, de forma segura",
        detail: "Tarjeta, Apple Pay, Google Pay y los demás métodos que verás al pagar. Lo gestiona Stripe, y tu reserva queda confirmada en cuanto se completa el pago.",
      },
      bank_transfer: {
        label: "Transferencia bancaria",
        detail: "Te guardamos la habitación 72 horas y confirmamos la reserva en cuanto recibimos la transferencia.",
      },
      on_arrival: {
        label: "Pago a la llegada",
        detail: "Guardamos tu solicitud 48 horas mientras el equipo la confirma. El pago se realiza a tu llegada.",
      },
    },
  },
  ticket: {
    kind: { service: "Solicitud", complaint: "Incidencia", enquiry: "Consulta" },
    department: { service: "Servicio", housekeeping: "Limpieza", maintenance: "Mantenimiento", front_desk: "Recepción" },
    categories: {
      service: { label: "Comida, bebida o algo que llevarte a la habitación", hint: "Dinos qué te apetece y a qué hora." },
      housekeeping: { label: "Limpieza, ropa de cama o toallas", hint: "Por ejemplo, toallas limpias o un repaso a la habitación." },
      maintenance: { label: "Algo no funciona", hint: "Cuéntanos qué falla y dónde." },
      front_desk: { label: "Cualquier otra cosa", hint: "Traslados, una llegada tardía, dudas sobre tu estancia." },
    },
  },
  roles: {
    guest: "Huésped",
    cleaner: "Limpieza",
    server: "Servicio",
    manager: "Gerente",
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
    none: "Nada en especial",
    anniversary: "Aniversario",
    honeymoon: "Luna de miel",
    birthday: "Cumpleaños",
    family: "Vacaciones en familia",
    work: "Trabajo",
  },
};
