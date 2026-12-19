import type { CommonMessages } from "../en/common";

export const common: CommonMessages = {
  site: {
    tagline: "Une hospitalité singulière à Rome",
    description: "Une maison à Rome et, sous son toit, une poignée de chambres uniques, douillettes et élégantes, dans toute la chaleur de l’hospitalité italienne.",
    shortDescription: "Une maison à Rome et, sous son toit, une poignée de chambres, toutes différentes.",
    socialImageAlt: "La fontaine de Trevi, à Rome, la nuit",
  },
  footer: {
    invitation: "La porte est ouverte.",
    invitationAccent: "Entrez.",
    theHouse: "La maison",
    forGuests: "Pour nos hôtes",
    footerNav: "Pied de page",
    guestNav: "Informations pour nos hôtes",
    stayInfo: "Informations pratiques",
    privacy: "Confidentialité",
    staffSignIn: "Espace équipe",
  },
  /** Offered to a guest whose account was opened for them while booking. */
  choosePassword: {
    lead: "Votre session est ouverte sur cet appareil. Choisissez un mot de passe pour retrouver votre réservation où que vous soyez.",
    label: "Choisissez un mot de passe",
    hint: "Au moins {min} caractères.",
    save: "Enregistrer",
  },
  sample: {
    tag: "Exemple",
    notice: "Contenu d’exemple.",
  },
  count: {
    nights: { one: "{n} nuit", other: "{n} nuits" },
    guests: { one: "{n} personne", other: "{n} personnes" },
    adults: { one: "{n} adulte", other: "{n} adultes" },
    children: { one: "{n} enfant", other: "{n} enfants" },
  },
  status: {
    booking: {
      pending: "En attente de confirmation",
      confirmed: "Confirmée",
      checked_in: "En séjour",
      checked_out: "Départ effectué",
      cancelled: "Annulée",
      expired: "Option expirée",
    },
    ticket: {
      open: "Nouvelle",
      in_progress: "En cours",
      done: "Traitée",
      closed: "Clôturée",
    },
    housekeeping: {
      clean: "Propre, prête",
      dirty: "À nettoyer",
      cleaning: "Nettoyage en cours",
      inspect: "À contrôler",
      out_of_order: "Hors service",
    },
  },
  payment: {
    card: "carte",
    choice: {
      online: "Paiement en ligne",
      bank_transfer: "Virement bancaire",
      on_arrival: "Paiement sur place",
      arrange: "À convenir avec l’équipe",
    },
    method: {
      stripe: "En ligne (Stripe)",
      bank_transfer: "Virement bancaire",
      cash: "Espèces",
      card_terminal: "Terminal de paiement",
      other: "Autre",
    },
    options: {
      online: {
        label: "Payer en ligne, en toute sécurité",
        detail: "Carte bancaire, Apple Pay, Google Pay et les autres moyens proposés au moment de régler. Paiement géré par Stripe ; votre réservation est confirmée dès que le paiement est accepté.",
      },
      bank_transfer: {
        label: "Virement bancaire",
        detail: "Nous vous réservons la chambre 72 heures et confirmons dès réception de votre virement.",
      },
      on_arrival: {
        label: "Régler sur place",
        detail: "Votre demande est retenue 48 heures, le temps que l’équipe la confirme. Le règlement se fait à votre arrivée.",
      },
    },
  },
  ticket: {
    kind: { service: "Demande", complaint: "Réclamation", enquiry: "Message" },
    department: { service: "Service", housekeeping: "Ménage", maintenance: "Maintenance", front_desk: "Accueil" },
    categories: {
      service: { label: "Repas, boissons ou livraison en chambre", hint: "Dites-nous ce qui vous ferait plaisir, et pour quand." },
      housekeeping: { label: "Ménage, linge de lit ou de toilette", hint: "Des serviettes propres, un peu de rangement…" },
      maintenance: { label: "Quelque chose à réparer", hint: "Dites-nous ce qui ne fonctionne pas, et où." },
      front_desk: { label: "Autre chose", hint: "Transfert, arrivée tardive, question sur votre séjour…" },
    },
  },
  roles: {
    guest: "Client",
    cleaner: "Ménage",
    server: "Service",
    manager: "Responsable",
    owner: "Propriétaire",
  },
  arrival: {
    unknown: "Je ne sais pas encore",
    before_15: "Avant 15 h",
    "15_18": "15 h – 18 h",
    "18_21": "18 h – 21 h",
    after_21: "Après 21 h",
  },
  occasion: {
    none: "Un séjour, tout simplement",
    anniversary: "Anniversaire de mariage",
    honeymoon: "Voyage de noces",
    birthday: "Anniversaire",
    family: "Vacances en famille",
    work: "Voyage d’affaires",
  },
};
