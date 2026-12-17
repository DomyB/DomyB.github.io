import type { EmailMessages } from "../en/emails";

export const emails: EmailMessages = {
  greeting: "Gentile {name},",
  signature: "El-Even",
  booking: {
    received: {
      subject: "Abbiamo ricevuto la tua richiesta di prenotazione {ref}",
      lead: "Grazie. Le date sono riservate per te. La prenotazione è confermata quando riceviamo il pagamento o quando il team la conferma.",
    },
    confirmed: {
      subject: "Il tuo soggiorno è confermato: {ref}",
      lead: "La prenotazione è confermata. Non vediamo l’ora di accoglierti a Roma.",
    },
    cancelled: {
      subject: "La prenotazione {ref} è stata annullata",
      lead: "Questa prenotazione è stata annullata. Se non te lo aspettavi, rispondi a questa email.",
    },
    reference: "Riferimento",
    stay: "Soggiorno",
    stayValue: "dal {from} al {to} ({nights})",
    guests: "Ospiti",
    total: "Totale",
    manage: "Vedi o gestisci la prenotazione:",
  },
  passwordReset: {
    subject: "Scegli una nuova password per El-Even",
    lead: "Usa questo link entro un’ora per scegliere una nuova password:",
    ignore: "Se non l’hai chiesto tu, puoi ignorare questa email.",
  },
  ticketReply: {
    subject: "El-Even: risposta a «{subject}»",
    lead: "Il team ha risposto al tuo messaggio:",
    link: "Leggi e rispondi qui:",
  },
  team: {
    newBooking: "Nuova prenotazione {ref}",
    paidConfirmed: {
      subject: "Pagata e confermata: {ref}",
      body: "{name} ha pagato {amount} online.",
    },
    paidUnavailable: {
      alert: "Serve un intervento: pagamento per una prenotazione non disponibile, {ref}",
      subjectTaken: "Pagamento ricevuto per {ref}, che non è più disponibile",
      subjectCancelled: "Pagamento ricevuto per {ref}, che è annullata",
      bodyTaken: "{name} ha pagato {amount} online per {room}, dal {from} al {to}, ma l’opzione era scaduta e le date sono state prese da un’altra prenotazione. Contatta l’ospite e sposta il soggiorno oppure rimborsa il pagamento.",
      bodyCancelled: "{name} ha pagato {amount} online per {room}, dal {from} al {to}, ma la prenotazione era stata annullata. Contatta l’ospite e sposta il soggiorno oppure rimborsa il pagamento.",
    },
    cancellationRequest: "Richiesta di annullamento: {ref}",
    newRequest: "Nuova richiesta n. {number}: {category}",
    complaint: "Reclamo n. {number}: {subject}",
    guestReply: "Risposta dell’ospite sulla n. {number}",
    enquiry: "Nuovo messaggio da {name}",
    replyTo: "Rispondi a: {email}",
  },
};
