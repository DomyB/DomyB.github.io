/* =============================================================================
   Impostazioni tecniche del sito della piscina.
   Questo è l'unico file da modificare per collegare il sito al foglio Google
   che conserva prenotazioni e ordini (vedi piscina/README.md).
   Disposizione dei posti, prezzi, menu e orari si cambiano invece dall'area
   riservata (piscina/admin/), senza toccare i file.
   ============================================================================= */
window.PISCINA_CONFIG = {
  /* L'indirizzo dell'app web di Google Apps Script, che finisce con /exec.
     Finché resta vuoto il sito è in "modalità dimostrativa": prenotazioni e
     ordini restano solo nel browser di chi li fa, con qualche prenotazione di
     esempio. Serve per provare il sito prima di collegarlo. */
  endpoint: "",

  /* Il nome della piscina, mostrato nel sito, nelle email e nell'area riservata. */
  nome: "El-Even · Piscina & Solarium",

  /* Il sito di El-Even: il logo e i link "La casa" portano qui. */
  casa: "https://el-even.vercel.app/",

  /* Recapiti mostrati nel sito. Un recapito lasciato vuoto non compare. */
  email: "direzione@el-even.com",
  telefono: "",
  indirizzo: "",
};
