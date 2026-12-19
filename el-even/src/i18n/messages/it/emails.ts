import type { EmailMessages } from "../en/emails";

export const emails: EmailMessages = {
  greeting: "Gentile {name},",
  signature: "El-Even",
  booking: {
    received: {
      subject: "Abbiamo ricevuto la tua richiesta di prenotazione {ref}",
      lead: "Grazie. Le tue date sono riservate per te. La prenotazione sarà confermata al ricevimento del pagamento, oppure quando il team la conferma.",
    },
    confirmed: {
      subject: "Il tuo soggiorno è confermato: {ref}",
      lead: "La tua prenotazione è confermata. Ti aspettiamo a Roma.",
    },
    cancelled: {
      subject: "La prenotazione {ref} è stata annullata",
      lead: "Questa prenotazione è stata annullata. Se non te lo aspettavi, rispondi pure a questa email.",
    },
    reference: "Riferimento",
    stay: "Soggiorno",
    stayValue: "{from} – {to} ({nights})",
    guests: "Ospiti",
    total: "Totale",
    manage: "Per vedere o gestire la prenotazione:",
  },
  passwordReset: {
    subject: "Scegli una nuova password per El-Even",
    lead: "Usa questo link entro un’ora per scegliere una nuova password:",
    ignore: "Se non hai fatto tu questa richiesta, puoi ignorare questa email.",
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
      alert: "Intervento richiesto: pagamento su una prenotazione non disponibile ({ref})",
      subjectTaken: "Pagamento ricevuto per {ref}, che non è più disponibile",
      subjectCancelled: "Pagamento ricevuto per {ref}, che risulta annullata",
      bodyTaken: "{name} ha pagato {amount} online per {room} ({from} – {to}), ma l’opzione era scaduta e nel frattempo le date sono state occupate da un’altra prenotazione. Contatta l’ospite e sposta il soggiorno, oppure rimborsa il pagamento.",
      bodyCancelled: "{name} ha pagato {amount} online per {room} ({from} – {to}), ma la prenotazione era già stata annullata. Contatta l’ospite e sposta il soggiorno, oppure rimborsa il pagamento.",
    },
    cancellationRequest: "Richiesta di annullamento: {ref}",
    newRequest: "Nuova richiesta n. {number}: {category}",
    complaint: "Reclamo n. {number}: {subject}",
    guestReply: "Risposta dell’ospite sulla richiesta n. {number}",
    enquiry: "Nuovo messaggio da {name}",
    replyTo: "Rispondi a: {email}",
  },
};
