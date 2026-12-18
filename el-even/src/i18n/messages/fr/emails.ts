import type { EmailMessages } from "../en/emails";

export const emails: EmailMessages = {
  greeting: "Bonjour {name},",
  signature: "El-Even",
  booking: {
    received: {
      subject: "Votre demande de réservation {ref} nous est bien parvenue",
      lead: "Merci. Vos dates sont retenues. La réservation sera confirmée à réception du paiement, ou dès que l’équipe l’aura validée.",
    },
    confirmed: {
      subject: "Votre séjour est confirmé : {ref}",
      lead: "Votre réservation est confirmée. Nous nous réjouissons de vous accueillir à Rome.",
    },
    cancelled: {
      subject: "Réservation {ref} annulée",
      lead: "Cette réservation a été annulée. Si vous ne vous y attendiez pas, il vous suffit de répondre à cet e-mail.",
    },
    reference: "Référence",
    stay: "Séjour",
    stayValue: "du {from} au {to} ({nights})",
    guests: "Personnes",
    total: "Total",
    manage: "Pour consulter ou gérer votre réservation :",
  },
  passwordReset: {
    subject: "Choisissez un nouveau mot de passe El-Even",
    lead: "Ce lien, valable une heure, vous permet de choisir un nouveau mot de passe :",
    ignore: "Si vous n’êtes pas à l’origine de cette demande, ignorez simplement cet e-mail.",
  },
  ticketReply: {
    subject: "El-Even : réponse à « {subject} »",
    lead: "L’équipe a répondu à votre message :",
    link: "Pour le lire et y répondre :",
  },
  team: {
    newBooking: "Nouvelle réservation {ref}",
    paidConfirmed: {
      subject: "Payée et confirmée : {ref}",
      body: "{name} a payé {amount} en ligne.",
    },
    paidUnavailable: {
      alert: "Action requise : paiement reçu pour une réservation indisponible ({ref})",
      subjectTaken: "Paiement reçu pour {ref}, dont les dates ne sont plus disponibles",
      subjectCancelled: "Paiement reçu pour {ref}, réservation annulée",
      bodyTaken: "{name} a payé {amount} en ligne pour {room}, du {from} au {to}, mais l’option avait expiré et les dates ont été prises par une autre réservation. Contactez le client pour déplacer le séjour ou rembourser le paiement.",
      bodyCancelled: "{name} a payé {amount} en ligne pour {room}, du {from} au {to}, mais la réservation avait été annulée. Contactez le client pour déplacer le séjour ou rembourser le paiement.",
    },
    cancellationRequest: "Demande d’annulation : {ref}",
    newRequest: "Nouvelle demande n° {number} : {category}",
    complaint: "Réclamation n° {number} : {subject}",
    guestReply: "Réponse du client sur la demande n° {number}",
    enquiry: "Nouveau message de {name}",
    replyTo: "Répondre à : {email}",
  },
};
