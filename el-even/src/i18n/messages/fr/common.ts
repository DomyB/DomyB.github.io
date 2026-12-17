import type { CommonMessages } from "../en/common";

export const common: CommonMessages = {
  site: {
    tagline: "Une hospitalité singulière à Rome",
    description: "Une maison à Rome et quelques chambres à l’intérieur : uniques, chaleureuses et élégantes, avec la chaleur de l’hospitalité italienne.",
    shortDescription: "Une maison à Rome et quelques chambres à l’intérieur, chacune différente des autres.",
    socialImageAlt: "La fontaine de Trevi à Rome, de nuit",
  },
  footer: {
    invitation: "La porte est ouverte.",
    invitationAccent: "Entrez.",
    theHouse: "La maison",
    forGuests: "Pour nos hôtes",
    footerNav: "Pied de page",
    guestNav: "Informations pour nos hôtes",
    stayInfo: "Informations sur le séjour",
    privacy: "Confidentialité",
    staffSignIn: "Connexion de l’équipe",
  },
  demo: {
    label: "Démonstration.",
    short: "Chambres, photographies et comptes d’exemple",
    long: " : ce n’est pas un site de réservation actif. N’indiquez pas de données personnelles ou de paiement réelles",
  },
  /** Offered to a guest whose account was opened for them while booking. */
  choosePassword: {
    lead: "Vous êtes connecté sur cet appareil. Choisissez un mot de passe pour retrouver votre réservation où que vous soyez.",
    label: "Choisissez un mot de passe",
    hint: "Au moins {min} caractères.",
    save: "Enregistrer le mot de passe",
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
      checked_in: "Sur place",
      checked_out: "Parti",
      cancelled: "Annulée",
      expired: "Option expirée",
    },
    ticket: {
      open: "Nouvelle",
      in_progress: "En cours",
      done: "Traitée",
      closed: "Close",
    },
    housekeeping: {
      clean: "Propre, prête",
      dirty: "À nettoyer",
      cleaning: "En cours de nettoyage",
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
      card_terminal: "Terminal de carte",
      other: "Autre",
    },
    options: {
      online: {
        label: "Payer maintenant en ligne, en toute sécurité",
        detail: "Carte, Apple Pay, Google Pay et les autres moyens proposés au moment du paiement. Géré par Stripe ; votre réservation est confirmée dès que le paiement aboutit.",
      },
      bank_transfer: {
        label: "Virement bancaire",
        detail: "Nous gardons la chambre 72 heures et confirmons à réception de votre virement.",
      },
      on_arrival: {
        label: "Paiement sur place",
        detail: "Votre demande est conservée 48 heures, le temps que l’équipe la confirme. Le paiement se fait à l’arrivée.",
      },
    },
  },
  ticket: {
    kind: { service: "Demande", complaint: "Réclamation", enquiry: "Message" },
    department: { service: "Service", housekeeping: "Ménage", maintenance: "Maintenance", front_desk: "Accueil" },
    categories: {
      service: { label: "Un repas, une boisson ou une livraison en chambre", hint: "Dites-nous ce que vous souhaitez et pour quand." },
      housekeeping: { label: "Ménage, linge ou serviettes", hint: "Par exemple des serviettes propres ou un coup de rangement." },
      maintenance: { label: "Quelque chose à réparer", hint: "Décrivez ce qui ne fonctionne pas et où." },
      front_desk: { label: "Autre chose", hint: "Transferts, arrivée tardive, questions sur votre séjour." },
    },
  },
  roles: {
    guest: "Hôte",
    cleaner: "Ménage",
    server: "Service",
    manager: "Responsable",
    owner: "Propriétaire",
  },
  arrival: {
    unknown: "Je ne sais pas encore",
    before_15: "Avant 15 h",
    "15_18": "15 h – 18 h",
    "18_21": "18 h – 21 h",
    after_21: "Après 21 h",
  },
  occasion: {
    none: "Un simple séjour",
    anniversary: "Anniversaire de mariage",
    honeymoon: "Voyage de noces",
    birthday: "Anniversaire",
    family: "Vacances en famille",
    work: "Travail",
  },
};
