import type { House } from "../house";
import type { Translation } from "../localize";

/** The house in this language. Text only; see content/localize.ts. */
export const house: Translation<House> = {
  address: { neighbourhood: "Parioli" },

  images: {
    opening: { alt: "Roma al tramonto: la cupola di San Pietro sopra il Tevere e i suoi ponti" },
    facade: { alt: "Una casa chiara di tre piani, con persiane di legno, un balcone e un portone scolpito" },
    key: { alt: "Una mano gira una lunga chiave di ferro nella serratura di una porta di legno scuro" },
    hall: { alt: "Alte porte spalancate su un’infilata di stanze, tende lunghe e pavimento in parquet" },
    salon: { alt: "Una seduta imbottita di cuscini nel bovindo, tra tre alte finestre" },
    table: { alt: "Un lungo tavolo con sedie di velluto verde, sotto uno specchio tondo" },
    library: { alt: "Vecchi libri rilegati in pelle su uno scaffale di legno" },
    street: { alt: "Persiane su facciate color ocra e terracotta, lungo una strada romana" },
    lane: { alt: "Un vicolo romano tra alte case color ocra" },
    villa: { alt: "Un casale tra i cipressi, su una collina all’alba" },
  },

  story: {
    prologue:
      "A Roma c’è una casa con poche stanze soltanto. Niente hall, niente corridoi numerati: un portone, una scala e qualcuno che sa il tuo nome prima ancora che tu suoni il campanello.",
    door: {
      title: ["Ogni soggiorno comincia", "con una chiave"],
      body: [
        "Arrivi dalla strada come un ospite di famiglia: varchi il vecchio portone, entri nel fresco dell’ingresso, e intanto i bagagli salgono già al piano.",
        "Da quel momento un team dedicato si prende cura del tuo soggiorno, perché una stanza in una città che non è la tua cominci a sembrarti tua.",
      ],
    },
    rooms: {
      body: "Una per piano, dal giardino al tetto. Ognuna ha il suo carattere, la sua luce e qualcosa che nelle altre non troverai.",
    },
    day: [
      {
        title: "Il mattino",
        body: "Luce tra le persiane, lenzuola che non c’è motivo di lasciare, e il primo caffè della giornata, fatto come lo bevono i romani: corto, bollente e senza fretta.",
        image: { alt: "Un espresso in una tazzina marrone su un tavolino di marmo" },
      },
      {
        title: "La città a piedi",
        body: "Lascia la cartina in stanza. Le strade intorno alla casa sono fatte per camminare: muri color ocra, persiane aperte, un parco in fondo alla via e, un breve tragitto più in là, il centro.",
        image: { alt: "Un vicolo romano tra alte case color ocra" },
      },
      {
        title: "L’ora dorata",
        body: "Ogni sera, per un’ora, Roma prende il colore delle albicocche. È il momento di rientrare, stappare qualcosa di fresco e fare pochissimo, apposta.",
        image: { alt: "Tre calici di vino ambrato nella luce bassa della sera" },
      },
      {
        title: "La casa di notte",
        body: "La strada si fa silenziosa. La chiave è ancora in tasca, la luce dell’ingresso è accesa e la casa è tua fino al mattino.",
        image: { alt: "Tetti e cupole di Roma sotto un tenue cielo serale" },
      },
    ],
    shared: [
      { name: "Il salotto", body: "Una seduta sotto la finestra, una parete di libri e nessuno che ti dica che è ora di andare." },
      { name: "La lunga tavola", body: "Dove cominciano le mattine e, certe sere, si stappa una bottiglia." },
      { name: "L’ingresso", body: "Porte alte, vecchio parquet e la scala che sale a ogni stanza." },
    ],
  },

  nearby: [
    { name: "Villa Borghese", kind: "Parco", note: "Il grande giardino di Roma: pini a ombrello, il laghetto e la terrazza del Pincio." },
    { name: "Galleria Borghese", kind: "Museo", note: "Bernini e Caravaggio, con ingressi a fasce orarie: prenota per tempo." },
    { name: "Villa Ada", kind: "Parco", note: "Più selvatica e tranquilla di Villa Borghese: è qui che il quartiere va a correre." },
    { name: "Auditorium Parco della Musica", kind: "Musica", note: "Le tre sale da concerto di Renzo Piano." },
    { name: "MAXXI", kind: "Museo", note: "Il museo di Zaha Hadid dedicato alle arti del XXI secolo." },
    { name: "Galleria Nazionale d’Arte Moderna", kind: "Museo", note: "La pittura italiana moderna, a ridosso del parco." },
    { name: "Piazza del Popolo", kind: "Centro storico", note: "La porta nord della città storica: da qui comincia il centro." },
    { name: "Scalinata di Trinità dei Monti", kind: "Centro storico", note: "Piazza di Spagna e le vie del Tridente." },
    { name: "Fontana di Trevi", kind: "Centro storico", note: "Da vedere di primo mattino o a notte fonda." },
    { name: "Roma Termini", kind: "Stazione", note: "La stazione centrale, con il treno diretto per l’aeroporto." },
  ],
};
