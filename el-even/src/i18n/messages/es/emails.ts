import type { EmailMessages } from "../en/emails";

export const emails: EmailMessages = {
  greeting: "Hola, {name}:",
  signature: "El-Even",
  booking: {
    received: {
      subject: "Hemos recibido tu solicitud de reserva {ref}",
      lead: "Gracias. Te guardamos las fechas. La reserva quedará confirmada en cuanto recibamos el pago o el equipo la confirme.",
    },
    confirmed: {
      subject: "Tu estancia está confirmada: {ref}",
      lead: "Tu reserva está confirmada. Estamos deseando darte la bienvenida en Roma.",
    },
    cancelled: {
      subject: "Tu reserva {ref} se ha cancelado",
      lead: "Esta reserva se ha cancelado. Si no lo esperabas, responde a este correo.",
    },
    reference: "Referencia",
    stay: "Estancia",
    stayValue: "Del {from} al {to} ({nights})",
    guests: "Huéspedes",
    total: "Total",
    manage: "Consulta o gestiona tu reserva aquí:",
  },
  passwordReset: {
    subject: "Elige una nueva contraseña para El-Even",
    lead: "Usa este enlace en el plazo de una hora para elegir una nueva contraseña:",
    ignore: "Si no lo has pedido tú, puedes ignorar este correo.",
  },
  ticketReply: {
    subject: "El-Even: respuesta a «{subject}»",
    lead: "El equipo ha respondido a tu mensaje:",
    link: "Léelo y contesta aquí:",
  },
  team: {
    newBooking: "Nueva reserva {ref}",
    paidConfirmed: {
      subject: "Pagada y confirmada: {ref}",
      body: "{name} ha pagado {amount} online.",
    },
    paidUnavailable: {
      alert: "Requiere atención: pago de una reserva no disponible ({ref})",
      subjectTaken: "Pago recibido para {ref}, que ya no está disponible",
      subjectCancelled: "Pago recibido para {ref}, que está cancelada",
      bodyTaken: "{name} ha pagado {amount} online por {room}, del {from} al {to}, pero el bloqueo había caducado y otra reserva ocupó esas fechas. Ponte en contacto con el huésped para trasladar la estancia o reembolsar el pago.",
      bodyCancelled: "{name} ha pagado {amount} online por {room}, del {from} al {to}, pero la reserva estaba cancelada. Ponte en contacto con el huésped para trasladar la estancia o reembolsar el pago.",
    },
    cancellationRequest: "Solicitud de cancelación: {ref}",
    newRequest: "Nueva solicitud n.º {number}: {category}",
    complaint: "Incidencia n.º {number}: {subject}",
    guestReply: "Respuesta del huésped en la n.º {number}",
    enquiry: "Nueva consulta de {name}",
    replyTo: "Responder a: {email}",
  },
};
