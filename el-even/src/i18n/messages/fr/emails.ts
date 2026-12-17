import type { EmailMessages } from "../en/emails";

export const emails: EmailMessages = {
  greeting: "Bonjour {name},",
  signature: "El-Even",
  booking: {
    received: {
      subject: "Nous avons bien reçu votre demande de réservation {ref}",
      lead: "Merci. Vos dates sont retenues. La réservation est confirmée dès réception du paiement ou dès que l’équipe la confirme.",
    },
    confirmed: {
      subject: "Votre séjour est confirmé : {ref}",
      lead: "Votre réservation est confirmée. Nous avons hâte de vous accueillir à Rome.",
    },
    cancelled: {
      subject: "La réservation {ref} a été annulée",
      lead: "Cette réservation a été annulée. Si vous ne vous y attendiez pas, répondez à cet e-mail.",
    },
    reference: "Référence",
    stay: "Séjour",
    stayValue: "du {from} au {to} ({nights})",
    guests: "Personnes",
    total: "Total",
    manage: "Voir ou gérer votre réservation :",
  },
  passwordReset: {
    subject: "Choisissez un nouveau mot de passe El-Even",
    lead: "Utilisez ce lien dans l’heure pour choisir un nouveau mot de passe :",
    ignore: "Si vous n’êtes pas à l’origine de cette demande, vous pouvez ignorer cet e-mail.",
  },
  ticketReply: {
    subject: "El-Even : réponse à « {subject} »",
    lead: "L’équipe a répondu à votre message :",
    link: "Lire et répondre ici :",
  },
  team: {
    newBooking: "Nouvelle réservation {ref}",
    paidConfirmed: {
      subject: "Payée et confirmée : {ref}",
      body: "{name} a payé {amount} en ligne.",
    },
    paidUnavailable: {
      alert: "Action requise : paiement pour une réservation indisponible, {ref}",
      subjectTaken: "Paiement reçu pour {ref}, qui n’est plus disponible",
      subjectCancelled: "Paiement reçu pour {ref}, qui est annulée",
      bodyTaken: "{name} a payé {amount} en ligne pour {room}, du {from} au {to}, mais l’option avait expiré et les dates ont été prises par une autre réservation. Contactez la personne, puis déplacez le séjour ou remboursez le paiement.",
      bodyCancelled: "{name} a payé {amount} en ligne pour {room}, du {from} au {to}, mais la réservation avait été annulée. Contactez la personne, puis déplacez le séjour ou remboursez le paiement.",
    },
    cancellationRequest: "Demande d’annulation : {ref}",
    newRequest: "Nouvelle demande n° {number} : {category}",
    complaint: "Réclamation n° {number} : {subject}",
    guestReply: "Réponse de l’hôte sur la n° {number}",
    enquiry: "Nouveau message de {name}",
    replyTo: "Répondre à : {email}",
  },
};
