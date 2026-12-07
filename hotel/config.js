/* =============================================================================
   Impostazioni tecniche del sito dell'hotel.
   Questo è l'unico file da modificare per collegare il modulo di richiesta
   al foglio Google che conserva le richieste (vedi hotel/README.md).
   ============================================================================= */
window.HOTEL_CONFIG = {
  /* L'indirizzo dell'app web di Google Apps Script, che finisce con /exec.
     Finché resta vuoto il sito è in "modalità dimostrativa": le richieste
     vengono salvate solo nel browser di chi le compila, utile per provare
     il sito prima di collegarlo. */
  endpoint: "",

  /* Il nome dell'hotel usato nei messaggi del modulo e nell'area riservata. */
  hotelName: "Hotel Bellavista",

  /* Recapiti mostrati se l'invio non riesce, così l'ospite può comunque
     mettersi in contatto. */
  email: "info@tuohotel.it",
  phone: "+39 000 000 0000",

  /* Entro quanto tempo l'hotel promette di rispondere. */
  replyWithin: "24 ore",
};
