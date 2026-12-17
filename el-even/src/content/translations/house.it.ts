import type { House } from "../house";
import type { Translation } from "../localize";

/** The house in this language. Text only; see content/localize.ts. */
export const house: Translation<House> = {
  address: { neighbourhood: "Parioli" },

  images: {
    opening: { alt: "Roma al tramonto: la cupola di San Pietro sopra il Tevere e i suoi ponti" },
    facade: { alt: "Una casa chiara di tre piani con persiane di legno, un balcone e un portone scolpito" },
    key: { alt: "Una mano che gira una lunga chiave di ferro in una porta di legno scuro" },
    hall: { alt: "Alte porte spalancate su una fuga di stanze, con lunghe tende e pavimento in parquet" },
    salon: { alt: "Una seduta con cuscini nel bovindo di tre alte finestre" },
    table: { alt: "Un lungo tavolo con sedie di velluto verde sotto uno specchio rotondo" },
    library: { alt: "Vecchi libri rilegati in pelle su uno scaffale di legno" },
    street: { alt: "Finestre con persiane su case color ocra e terracotta lungo una strada romana" },
    lane: { alt: "Una stretta strada romana tra alte case color ocra" },
    villa: { alt: "Un casale tra i cipressi su una collina all’alba" },
  },

  story: {
    prologue:
      "C’è una casa a Roma con poche stanze soltanto. Niente hall, niente corridoi numerati: un portone, una scala e qualcuno che conosce il tuo nome prima ancora che tu suoni il campanello.",
    door: {
      title: ["Ogni soggiorno comincia", "con una chiave"],
      body: [
        "Arrivi dalla strada come farebbe un ospite di famiglia: attraverso il vecchio portone, nel fresco dell’ingresso, mentre i bagagli stanno già salendo al piano.",
        "Da quel momento un team dedicato si prende cura del tuo soggiorno, perché una stanza nella città di qualcun altro cominci a sembrarti tua.",
      ],
    },
    rooms: {
      body: "Una per piano, dal giardino al tetto. Ognuna ha il suo carattere, la sua luce e una cosa che nelle altre non troverai.",
    },
    day: [
      {
        title: "Mattina",
        body: "La luce tra le persiane, lenzuola da cui nulla ti obbliga ad alzarti e il primo caffè della giornata, fatto come lo beve la città: corto, bollente e senza fretta.",
        image: { alt: "Un espresso in una tazzina marrone su un tavolo di marmo" },
      },
      {
        title: "La città a piedi",
        body: "Lascia la mappa in camera. Le strade intorno alla casa sono fatte per camminare: muri color ocra, persiane aperte, un parco in fondo alla via e, poco più in là, il centro.",
        image: { alt: "Una stretta strada romana tra alte case color ocra" },
      },
      {
        title: "L’ora d’oro",
        body: "Ogni sera, per un’ora, Roma prende il colore delle albicocche. È il momento giusto per rientrare, aprire qualcosa di fresco e fare pochissimo, di proposito.",
        image: { alt: "Tre bicchieri di vino ambrato nella luce bassa della sera" },
      },
      {
        title: "La casa di notte",
        body: "La strada si fa silenziosa. La chiave è ancora nella tua tasca, la luce dell’ingresso è accesa e la casa è tua fino al mattino.",
        image: { alt: "Tetti e cupole delle chiese di Roma sotto un tenue cielo serale" },
      },
    ],
    shared: [
      { name: "Il salotto", body: "Una seduta sotto la finestra, una parete di libri e nessuno che ti chieda di andartene." },
      { name: "La tavola lunga", body: "Dove cominciano le mattine e, certe sere, si apre una bottiglia." },
      { name: "L’ingresso", body: "Porte alte, vecchio parquet e la scala che porta a ogni stanza." },
    ],
  },

  nearby: [
    { name: "Villa Borghese", kind: "Parco", note: "Il grande giardino di Roma: pini a ombrello, un laghetto e la terrazza del Pincio." },
    { name: "Galleria Borghese", kind: "Museo", note: "Bernini e Caravaggio, con ingresso a fasce orarie. Prenota per tempo." },
    { name: "Villa Ada", kind: "Parco", note: "Più selvaggia e più quieta di Villa Borghese; è qui che il quartiere va a correre." },
    { name: "Auditorium Parco della Musica", kind: "Musica", note: "Le tre sale da concerto di Renzo Piano." },
    { name: "MAXXI", kind: "Museo", note: "Il museo di Zaha Hadid dedicato all’arte del XXI secolo." },
    { name: "Galleria Nazionale d’Arte Moderna", kind: "Museo", note: "La pittura italiana moderna, ai margini del parco." },
    { name: "Piazza del Popolo", kind: "Centro storico", note: "La porta settentrionale della città antica, dove comincia il centro." },
    { name: "Scalinata di Trinità dei Monti", kind: "Centro storico", note: "Piazza di Spagna e le vie del Tridente." },
    { name: "Fontana di Trevi", kind: "Centro storico", note: "Da vedere al mattino presto o a notte fonda." },
    { name: "Roma Termini", kind: "Stazione", note: "La stazione principale, con il treno espresso per l’aeroporto." },
  ],
};
