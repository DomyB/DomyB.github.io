import type { EmailMessages } from "../en/emails";

export const emails: EmailMessages = {
  greeting: "Hola, {name}:",
  signature: "El-Even",
  booking: {
    received: {
      subject: "Hemos recibido tu solicitud de reserva {ref}",
      lead: "Gracias. Tus fechas quedan bloqueadas. La reserva se confirma cuando recibimos el pago o cuando el equipo la confirma.",
    },
    confirmed: {
      subject: "Tu estancia está confirmada: {ref}",
      lead: "Tu reserva está confirmada. Estamos deseando darte la bienvenida a Roma.",
    },
    cancelled: {
      subject: "La reserva {ref} ha sido cancelada",
      lead: "Esta reserva ha sido cancelada. Si no lo esperabas, responde a este correo.",
    },
    reference: "Referencia",
    stay: "Estancia",
    stayValue: "del {from} al {to} ({nights})",
    guests: "Huéspedes",
    total: "Total",
    manage: "Ver o gestionar tu reserva:",
  },
  passwordReset: {
    subject: "Elige una nueva contraseña de El-Even",
    lead: "Usa este enlace en el plazo de una hora para elegir una nueva contraseña:",
    ignore: "Si no lo has pedido tú, puedes ignorar este correo.",
  },
  ticketReply: {
    subject: "El-Even: respuesta a «{subject}»",
    lead: "El equipo ha respondido a tu mensaje:",
    link: "Léelo y responde aquí:",
  },
  team: {
    newBooking: "Nueva reserva {ref}",
    paidConfirmed: {
      subject: "Pagada y confirmada: {ref}",
      body: "{name} ha pagado {amount} en línea.",
    },
    paidUnavailable: {
      alert: "Hay que actuar: pago de una reserva no disponible, {ref}",
      subjectTaken: "Pago recibido para {ref}, que ya no está disponible",
      subjectCancelled: "Pago recibido para {ref}, que está cancelada",
      bodyTaken: "{name} ha pagado {amount} en línea por {room}, del {from} al {to}, pero el bloqueo había vencido y otra reserva ocupó las fechas. Ponte en contacto con el huésped y cambia la estancia o reembolsa el pago.",
      bodyCancelled: "{name} ha pagado {amount} en línea por {room}, del {from} al {to}, pero la reserva estaba cancelada. Ponte en contacto con el huésped y cambia la estancia o reembolsa el pago.",
    },
    cancellationRequest: "Solicitud de cancelación: {ref}",
    newRequest: "Nueva solicitud n.º {number}: {category}",
    complaint: "Queja n.º {number}: {subject}",
    guestReply: "Respuesta del huésped en la n.º {number}",
    enquiry: "Nuevo mensaje de {name}",
    replyTo: "Responder a: {email}",
  },
};
