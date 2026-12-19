/**
 * =============================================================================
 *  Piscina: prenotazioni dei posti e ordini al posto
 * =============================================================================
 *
 *  Questo script gira su Google Apps Script, collegato a un foglio Google.
 *  Riceve le prenotazioni dei posti (ombrelloni, lettini, daybed, gazebo) e
 *  gli ordini del bar dal sito, li salva nelle schede "Prenotazioni" e
 *  "Ordini", avvisa la piscina via email e fornisce i dati all'area riservata.
 *  Nella scheda "Configurazione" conserva la disposizione dei posti, il menu
 *  e gli orari, che si modificano dall'area riservata del sito.
 *
 *  Come installarlo, passo per passo: piscina/README.md nel repository del sito.
 *
 *  Le uniche righe da modificare sono quelle di IMPOSTAZIONI qui sotto.
 *  Le regole (fasce orarie, prezzi, sovrapposizioni) sono le stesse del sito:
 *  piscina/js/core.js e piscina/js/api.js.
 */

var IMPOSTAZIONI = {
  /** Il nome della piscina, usato nelle email. */
  NOME_PISCINA: "El-Even · Piscina & Solarium",

  /** Dove ricevere un avviso per ogni nuova prenotazione fatta dal sito.
   *  Vuoto = nessun avviso. Più indirizzi separati da virgola. */
  EMAIL_AVVISI: "",

  /** true = un'email anche per ogni ordine del bar. Di solito non serve,
   *  perché gli ordini arrivano in tempo reale nell'area riservata. */
  EMAIL_AVVISI_ORDINI: false,

  /** La chiave che protegge l'area riservata del sito. Scegline una lunga e
   *  personale (lettere e numeri, almeno 16 caratteri) e scrivila anche nella
   *  pagina "Area riservata" quando ti viene chiesta. */
  CHIAVE_ADMIN: "cambia-questa-chiave",

  /** true = ogni cliente riceve subito un'email con il codice della prenotazione. */
  CONFERMA_AL_CLIENTE: true,

  /** L'indirizzo del sito, usato nel link "ordina o annulla" delle email. */
  INDIRIZZO_SITO: "https://el-even.vercel.app/piscina",

  /** Quanti giorni di storico mostrare nell'area riservata (0 = tutto). */
  GIORNI_STORICO: 60,

  /** Il fuso orario con cui scrivere date e orari. */
  FUSO_ORARIO: "Europe/Rome",
};

var CHIAVE_PREDEFINITA = "cambia-questa-chiave";

var FOGLIO_PRENOTAZIONI = "Prenotazioni";
var FOGLIO_ORDINI = "Ordini";
var FOGLIO_CONFIG = "Configurazione";

var COLONNE_P = [
  "ID", "Ricevuta il", "Stato", "Pagato", "Data", "Fascia", "Posto", "Tipo", "Prezzo",
  "Nome", "Cognome", "Email", "Telefono", "Persone", "Note", "Origine",
];
var COLONNE_O = [
  "ID", "Ricevuto il", "Stato", "Prenotazione", "Posto", "Data", "Cliente", "Telefono",
  "Articoli", "Dettaglio", "Totale", "Consegna", "Note",
];

var STATI_PRENOTAZIONE = ["Confermata", "Arrivato", "Annullata"];
var STATI_ORDINE = ["Nuovo", "In preparazione", "Consegnato", "Annullato"];

/* ------------------------------------------------- Regole (come in core.js) */

var TIPI = {
  ombrellone: { nome: "Ombrellone + 2 lettini", persone: 2, prezzo: 25 },
  lettino: { nome: "Lettino singolo", persone: 1, prezzo: 12 },
  daybed: { nome: "Daybed con tenda", persone: 2, prezzo: 70 },
  gazebo: { nome: "Gazebo privato", persone: 4, prezzo: 100 },
};

var FASCE = {
  giornata: { nome: "Giornata intera" },
  mattina: { nome: "Mattina" },
  pomeriggio: { nome: "Pomeriggio" },
};

var IMPOSTAZIONI_PREDEFINITE = {
  apertura: "09:00",
  cambio: "13:30",
  chiusura: "19:00",
  fattoreMezza: 0.6,
  giorniAnticipo: 30,
  ordiniAttivi: true,
  annullaFinoA: 2,
  nord: 0,
  latitudine: 41.9,
  longitudine: 12.5,
};

var MENU_PREDEFINITO = [
  { id: "espresso", cat: "Caffetteria", nome: "Caffè espresso", desc: "", prezzo: 1.5, icona: "☕", attivo: true },
  { id: "cappuccino", cat: "Caffetteria", nome: "Cappuccino", desc: "", prezzo: 2, icona: "☕", attivo: true },
  { id: "shakerato", cat: "Caffetteria", nome: "Caffè shakerato", desc: "Con ghiaccio, servito nel calice", prezzo: 3.5, icona: "🧊", attivo: true },
  { id: "acqua", cat: "Bibite", nome: "Acqua minerale 0,5 l", desc: "Naturale o frizzante", prezzo: 1.5, icona: "💧", attivo: true },
  { id: "cola", cat: "Bibite", nome: "Cola 33 cl", desc: "", prezzo: 3, icona: "🥤", attivo: true },
  { id: "tefreddo", cat: "Bibite", nome: "Tè freddo della casa", desc: "Pesca o limone", prezzo: 3, icona: "🍑", attivo: true },
  { id: "spremuta", cat: "Bibite", nome: "Spremuta d'arancia", desc: "", prezzo: 4, icona: "🍊", attivo: true },
  { id: "birra", cat: "Bibite", nome: "Birra alla spina 0,4 l", desc: "", prezzo: 5, icona: "🍺", attivo: true },
  { id: "spritz", cat: "Cocktail", nome: "Spritz", desc: "Aperitivo, prosecco, soda", prezzo: 7, icona: "🍹", attivo: true },
  { id: "mojito", cat: "Cocktail", nome: "Mojito", desc: "Rum, lime, menta, zucchero di canna", prezzo: 8, icona: "🌿", attivo: true },
  { id: "gintonic", cat: "Cocktail", nome: "Gin tonic", desc: "", prezzo: 8, icona: "🍸", attivo: true },
  { id: "analcolico", cat: "Cocktail", nome: "Cocktail analcolico alla frutta", desc: "", prezzo: 6, icona: "🍓", attivo: true },
  { id: "piadina", cat: "Cucina", nome: "Piadina crudo e squacquerone", desc: "Con rucola", prezzo: 7.5, icona: "🥙", attivo: true },
  { id: "club", cat: "Cucina", nome: "Club sandwich", desc: "Pollo, bacon, uovo, insalata, patatine", prezzo: 10, icona: "🥪", attivo: true },
  { id: "insalatona", cat: "Cucina", nome: "Insalatona della piscina", desc: "Misticanza, tonno, mozzarella, olive, pomodorini", prezzo: 9, icona: "🥗", attivo: true },
  { id: "poke", cat: "Cucina", nome: "Poke di salmone", desc: "Riso, salmone, avocado, edamame, sesamo", prezzo: 12, icona: "🍣", attivo: true },
  { id: "caprese", cat: "Cucina", nome: "Panino caprese", desc: "Mozzarella, pomodoro, basilico", prezzo: 6, icona: "🍅", attivo: true },
  { id: "patatine", cat: "Cucina", nome: "Patatine fritte", desc: "", prezzo: 4, icona: "🍟", attivo: true },
  { id: "frutta", cat: "Gelati e frutta", nome: "Coppa di frutta fresca", desc: "", prezzo: 6, icona: "🍉", attivo: true },
  { id: "cono", cat: "Gelati e frutta", nome: "Cono gelato artigianale", desc: "Due gusti", prezzo: 3, icona: "🍦", attivo: true },
  { id: "ghiacciolo", cat: "Gelati e frutta", nome: "Ghiacciolo", desc: "", prezzo: 2, icona: "🧊", attivo: true },
];

/** La disposizione iniziale dei posti: la stessa di layoutPredefinito() in core.js. */
var LAYOUT_PREDEFINITO = [
  { id: "A1", tipo: "ombrellone", fila: "A", x: -7.14, z: 8.23, rot: 3.037, prezzo: 30, attivo: true },
  { id: "A2", tipo: "ombrellone", fila: "A", x: -9.92, z: 7.3, rot: 2.618, prezzo: 30, attivo: true },
  { id: "A3", tipo: "ombrellone", fila: "A", x: -12.14, z: 5.53, rot: 2.217, prezzo: 30, attivo: true },
  { id: "A4", tipo: "ombrellone", fila: "A", x: -13.69, z: 3.02, rot: 1.815, prezzo: 30, attivo: true },
  { id: "A5", tipo: "ombrellone", fila: "A", x: -14.02, z: -0.01, rot: 1.414, prezzo: 30, attivo: true },
  { id: "A6", tipo: "ombrellone", fila: "A", x: -12.88, z: -2.85, rot: 1.012, prezzo: 30, attivo: true },
  { id: "A7", tipo: "ombrellone", fila: "A", x: -10.88, z: -5.2, rot: 0.611, prezzo: 30, attivo: true },
  { id: "A8", tipo: "ombrellone", fila: "A", x: -8.02, z: -6.44, rot: 0.209, prezzo: 30, attivo: true },
  { id: "A9", tipo: "ombrellone", fila: "A", x: -4.89, z: -6.58, rot: -0.192, prezzo: 30, attivo: true },
  { id: "B1", tipo: "ombrellone", fila: "B", x: -12.87, z: 8.65, rot: 2.426, prezzo: 25, attivo: true },
  { id: "B2", tipo: "ombrellone", fila: "B", x: -15.44, z: 5.61, rot: 2.025, prezzo: 25, attivo: true },
  { id: "B3", tipo: "ombrellone", fila: "B", x: -16.85, z: 1.75, rot: 1.623, prezzo: 25, attivo: true },
  { id: "B4", tipo: "ombrellone", fila: "B", x: -16.16, z: -2.35, rot: 1.222, prezzo: 25, attivo: true },
  { id: "B5", tipo: "ombrellone", fila: "B", x: -14.07, z: -5.95, rot: 0.82, prezzo: 25, attivo: true },
  { id: "B6", tipo: "ombrellone", fila: "B", x: -10.7, z: -8.46, rot: 0.419, prezzo: 25, attivo: true },
  { id: "C1", tipo: "lettino", fila: "C", x: 2.6, z: -7.6, rot: 0.12, prezzo: 12, attivo: true },
  { id: "C2", tipo: "lettino", fila: "C", x: 4.4, z: -7.6, rot: 0.08, prezzo: 12, attivo: true },
  { id: "C3", tipo: "lettino", fila: "C", x: 6.2, z: -7.6, rot: 0.04, prezzo: 12, attivo: true },
  { id: "C4", tipo: "lettino", fila: "C", x: 8, z: -7.6, rot: 0, prezzo: 12, attivo: true },
  { id: "C5", tipo: "lettino", fila: "C", x: 9.8, z: -7.6, rot: -0.04, prezzo: 12, attivo: true },
  { id: "C6", tipo: "lettino", fila: "C", x: 11.6, z: -6.97, rot: -0.08, prezzo: 12, attivo: true },
  { id: "D1", tipo: "ombrellone", fila: "D", x: 6.6, z: 9.2, rot: -3.058, prezzo: 25, attivo: true },
  { id: "D2", tipo: "ombrellone", fila: "D", x: 9.6, z: 8.8, rot: -2.655, prezzo: 25, attivo: true },
  { id: "D3", tipo: "ombrellone", fila: "D", x: 12, z: 6, rot: -2.159, prezzo: 25, attivo: true },
  { id: "D4", tipo: "ombrellone", fila: "D", x: 10.6, z: 11.6, rot: -2.695, prezzo: 25, attivo: true },
  { id: "V1", tipo: "daybed", fila: "V", x: 15.9, z: -6.4, rot: -0.953, prezzo: 70, attivo: true },
  { id: "V2", tipo: "daybed", fila: "V", x: 18.3, z: -3.8, rot: -1.328, prezzo: 70, attivo: true },
  { id: "G1", tipo: "gazebo", fila: "G", x: -21.3, z: -5, rot: 1.571, prezzo: 100, attivo: true },
  { id: "G2", tipo: "gazebo", fila: "G", x: -21.4, z: 10.6, rot: 2.131, prezzo: 100, attivo: true },
];

/* ------------------------------------------------------------------ Ingressi */

/** Risponde alle richieste GET: serve solo a verificare che l'app sia attiva. */
function doGet(e) {
  return json_({ ok: true, service: "piscina-prenotazioni", version: 1 });
}

/** Risponde alle richieste POST del sito (clienti e area riservata). */
function doPost(e) {
  var dati;
  try {
    dati = JSON.parse((e && e.postData && e.postData.contents) || "{}");
  } catch (err) {
    return json_({ ok: false, error: "bad_json", message: "Richiesta non leggibile." });
  }
  if (!dati || typeof dati !== "object") dati = {};
  var action = String(dati.action || "");

  try {
    /* Azioni pubbliche, usate dal sito dei clienti. */
    if (action === "config") {
      var c = leggiConfig_();
      return json_({ ok: true, layout: c.layout, menu: c.menu, impostazioni: c.impostazioni });
    }
    if (action === "disponibilita") return json_(disponibilita_(dati));
    if (action === "prenota") return json_(prenota_(dati, false));
    if (action === "cerca") return json_(cerca_(dati));
    if (action === "annulla") return json_(annulla_(dati));
    if (action === "ordina") return json_(ordina_(dati));

    /* Azioni dell'area riservata: serve la chiave. */
    var riservate = ["elenco", "statoPrenotazione", "statoOrdine", "prenotaAdmin", "salva"];
    if (riservate.indexOf(action) >= 0) {
      if (!autorizzato_(dati)) return json_(nonAutorizzato_());
      if (action === "elenco") return json_(elenco_());
      if (action === "statoPrenotazione") return json_(statoPrenotazione_(dati));
      if (action === "statoOrdine") return json_(statoOrdine_(dati));
      if (action === "prenotaAdmin") return json_(prenota_(dati, true));
      if (action === "salva") return json_(salvaConfig_(dati));
    }
    return json_({ ok: false, error: "unknown_action", message: "Azione sconosciuta." });
  } catch (err) {
    return json_({ ok: false, error: "server", message: String((err && err.message) || err) });
  }
}

/* ------------------------------------------------------------ Disponibilità */

/** I posti già occupati in una data, senza nessun dato personale. */
function disponibilita_(d) {
  var data = String(d.data || "");
  if (!dataIso_(data)) return errore_("La data non è valida.", "invalid");
  var occupati = leggiPrenotazioni_()
    .filter(function (p) { return p.data === data && p.stato !== "Annullata"; })
    .map(function (p) { return { posto: p.posto, fascia: p.fascia }; });
  return { ok: true, data: data, occupati: occupati };
}

/* ------------------------------------------------------------- Prenotazioni */

function prenota_(d, admin) {
  /* Il campo invisibile anti-spam è compilato solo dai programmi automatici:
     fingiamo che sia andato tutto bene e non salviamo nulla. */
  if (d.sito_web) return { ok: true, id: "—" };

  var conf = leggiConfig_();
  var problema = validaPrenotazione_(d, conf, admin);
  if (problema) return errore_(problema, "invalid");
  var posto = trovaPosto_(conf.layout, d.posto);

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  var pren;
  try {
    /* Controllo di nuovo dentro il blocco: due clienti potrebbero aver scelto
       lo stesso posto nello stesso istante. */
    var conflitto = leggiPrenotazioni_().some(function (p) {
      return p.data === d.data && p.posto === d.posto && p.stato !== "Annullata" && fasceInConflitto_(p.fascia, d.fascia);
    });
    if (conflitto) {
      return errore_("Il posto " + d.posto + " è appena stato prenotato da qualcun altro per questa fascia. Scegline un altro.", "occupato");
    }

    var sheet = foglioPrenotazioni_();
    var ricevuta = new Date();
    pren = {
      id: prossimoId_(sheet, "P"),
      ricevuta: isoOra_(ricevuta),
      stato: "Confermata",
      pagato: false,
      data: d.data,
      fascia: d.fascia,
      posto: posto.id,
      tipo: posto.tipo,
      prezzo: prezzoPosto_(posto, d.fascia, conf.impostazioni),
      nome: taglia_(d.nome, 80),
      cognome: taglia_(d.cognome, 80),
      email: taglia_(d.email, 120),
      telefono: taglia_(d.telefono, 40),
      persone: Math.max(1, Math.min(TIPI[posto.tipo].persone + 2, parseInt(d.persone, 10) || 1)),
      note: taglia_(d.note, 500),
      origine: admin ? "cassa" : taglia_(d.origine, 300),
    };
    sheet.appendRow([
      pren.id, ricevuta, pren.stato, "No", dataLocale_(pren.data), pren.fascia, pren.posto, pren.tipo,
      pren.prezzo, sicuro_(pren.nome), sicuro_(pren.cognome), sicuro_(pren.email), sicuro_(pren.telefono),
      pren.persone, sicuro_(pren.note), sicuro_(pren.origine),
    ]);
    var ultima = sheet.getLastRow();
    sheet.getRange(ultima, 2).setNumberFormat("dd/mm/yyyy hh:mm");
    sheet.getRange(ultima, 5).setNumberFormat("dd/mm/yyyy");
  } finally {
    lock.releaseLock();
  }

  try { if (!admin) avvisaPiscina_(pren); } catch (err) { Logger.log("Avviso alla piscina non inviato: " + err); }
  try {
    if (IMPOSTAZIONI.CONFERMA_AL_CLIENTE && emailValida_(pren.email)) confermaCliente_(pren, conf.impostazioni);
  } catch (err) { Logger.log("Conferma al cliente non inviata: " + err); }

  return { ok: true, id: pren.id, prenotazione: pren };
}

function validaPrenotazione_(d, conf, admin) {
  var oggi = oggi_();
  var imp = conf.impostazioni;
  if (!dataIso_(String(d.data || ""))) return "La data non è valida.";
  if (d.data < oggi) return "La data è già passata.";
  if (!admin && d.data > aggiungiGiorni_(oggi, imp.giorniAnticipo)) {
    return "Si può prenotare al massimo " + imp.giorniAnticipo + " giorni prima.";
  }
  if (!FASCE.hasOwnProperty(String(d.fascia))) return "Scegli giornata intera, mattina o pomeriggio.";
  if (!admin && fascePrenotabili_(d.data, imp).indexOf(d.fascia) < 0) return "Questa fascia oraria è già terminata.";
  var posto = trovaPosto_(conf.layout, d.posto);
  if (!posto || !posto.attivo) return "Il posto scelto non esiste o non è disponibile.";
  if (!testo_(d.nome)) return "Manca il nome.";
  if (!admin) {
    if (!testo_(d.cognome)) return "Manca il cognome.";
    if (!emailValida_(d.email)) return "L'email non è valida.";
    if (String(d.telefono || "").replace(/\D/g, "").length < 6) return "Il telefono non è valido.";
    if (d.privacy !== true) return "Manca il consenso al trattamento dei dati.";
  }
  return "";
}

function cerca_(d) {
  var pren = trovaPrenotazione_(d.id, d.email);
  if (!pren) {
    return errore_("Non troviamo una prenotazione con questo codice ed email. Controlla di averli scritti come nella conferma.", "not_found");
  }
  var ordini = leggiOrdini_().filter(function (o) { return o.prenotazione === pren.id; });
  return { ok: true, prenotazione: senzaRiga_(pren), ordini: ordini.map(senzaRiga_) };
}

function annulla_(d) {
  var pren = trovaPrenotazione_(d.id, d.email);
  if (!pren) return errore_("Prenotazione non trovata.", "not_found");
  if (pren.stato === "Annullata") return { ok: true, prenotazione: senzaRiga_(pren) };
  var conf = leggiConfig_();
  var motivo = nonAnnullabile_(pren, conf.impostazioni);
  if (motivo) return errore_(motivo, "troppo_tardi");

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    foglioPrenotazioni_().getRange(pren._riga, 3).setValue("Annullata");
  } finally {
    lock.releaseLock();
  }
  pren.stato = "Annullata";
  try { avvisaAnnullamento_(pren); } catch (err) { Logger.log("Avviso di annullamento non inviato: " + err); }
  return { ok: true, prenotazione: senzaRiga_(pren) };
}

/** Il cliente può annullare online fino a "annullaFinoA" ore prima dell'inizio della fascia. */
function nonAnnullabile_(pren, imp) {
  var inizio = orariFascia_(pren.fascia, imp)[0];
  var giorni = giorniTra_(oggi_(), pren.data);
  var minutiMancanti = giorni * 1440 + inizio - minutiAdesso_();
  if (minutiMancanti < Math.round((Number(imp.annullaFinoA) || 0) * 60)) {
    return "Non è più possibile annullare online (al più tardi " + (imp.annullaFinoA || 0) + " ore prima dell'inizio). Chiama la piscina.";
  }
  return "";
}

/* ------------------------------------------------------------------- Ordini */

function ordina_(d) {
  var conf = leggiConfig_();
  if (!conf.impostazioni.ordiniAttivi) {
    return errore_("Gli ordini dal sito sono sospesi in questo momento. Chiedi al personale.", "chiuso");
  }
  var pren = trovaPrenotazione_(d.prenotazione, d.email);
  if (!pren) return errore_("Prenotazione non trovata: controlla codice ed email.", "not_found");
  if (pren.stato === "Annullata") return errore_("Questa prenotazione è annullata.", "invalid");
  if (pren.data < oggi_()) return errore_("Si può ordinare solo per il giorno della prenotazione.", "invalid");

  var r = calcolaOrdine_(d.articoli, conf.menu);
  if (r.errore) return errore_(r.errore, "invalid");
  var consegna = /^\d{1,2}:\d{2}$/.test(String(d.consegna || "")) ? String(d.consegna) : "Appena possibile";

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  var ordine;
  try {
    var sheet = foglioOrdini_();
    var ricevuto = new Date();
    ordine = {
      id: prossimoId_(sheet, "O"),
      ricevuto: isoOra_(ricevuto),
      stato: "Nuovo",
      prenotazione: pren.id,
      posto: pren.posto,
      data: pren.data,
      cliente: (pren.nome + " " + pren.cognome).trim(),
      telefono: pren.telefono,
      articoli: r.voci,
      totale: r.totale,
      consegna: consegna,
      note: taglia_(d.note, 300),
    };
    var testoArticoli = r.voci.map(function (v) { return v.qta + "× " + v.nome; }).join(", ");
    sheet.appendRow([
      ordine.id, ricevuto, ordine.stato, ordine.prenotazione, ordine.posto, dataLocale_(ordine.data),
      sicuro_(ordine.cliente), sicuro_(ordine.telefono), sicuro_(testoArticoli), JSON.stringify(r.voci),
      ordine.totale, consegna, sicuro_(ordine.note),
    ]);
    var ultima = sheet.getLastRow();
    sheet.getRange(ultima, 2).setNumberFormat("dd/mm/yyyy hh:mm");
    sheet.getRange(ultima, 6).setNumberFormat("dd/mm/yyyy");
    sheet.getRange(ultima, 11).setNumberFormat("€ #,##0.00");
  } finally {
    lock.releaseLock();
  }

  try { if (IMPOSTAZIONI.EMAIL_AVVISI_ORDINI) avvisaOrdine_(ordine); } catch (err) { Logger.log("Avviso dell'ordine non inviato: " + err); }
  return { ok: true, id: ordine.id, ordine: ordine };
}

/** Prezzi e nomi presi dal menu salvato, mai da quelli inviati dal browser. */
function calcolaOrdine_(articoli, menu) {
  if (!Array.isArray(articoli) || !articoli.length) return { errore: "Il carrello è vuoto." };
  var voci = [];
  for (var i = 0; i < articoli.length; i++) {
    var a = articoli[i] || {};
    var qta = Math.max(0, Math.min(20, parseInt(a.qta, 10) || 0));
    if (!qta) continue;
    var m = null;
    for (var j = 0; j < menu.length; j++) if (menu[j].id === a.id) { m = menu[j]; break; }
    if (!m || !m.attivo) return { errore: "Un prodotto non è più disponibile: aggiorna il carrello." };
    voci.push({ id: m.id, nome: m.nome, qta: qta, prezzo: m.prezzo });
  }
  if (!voci.length) return { errore: "Il carrello è vuoto." };
  var totale = Math.round(voci.reduce(function (s, v) { return s + v.qta * v.prezzo; }, 0) * 100) / 100;
  return { voci: voci, totale: totale };
}

/* ------------------------------------------------------- Area riservata */

function elenco_() {
  var conf = leggiConfig_();
  var giorni = parseInt(IMPOSTAZIONI.GIORNI_STORICO, 10) || 0;
  var dal = giorni > 0 ? aggiungiGiorni_(oggi_(), -giorni) : "";
  var prenotazioni = leggiPrenotazioni_().filter(function (p) { return !dal || p.data >= dal; }).map(senzaRiga_);
  var ordini = leggiOrdini_().filter(function (o) { return !dal || o.data >= dal; }).map(senzaRiga_);
  return {
    ok: true, prenotazioni: prenotazioni, ordini: ordini,
    layout: conf.layout, menu: conf.menu, impostazioni: conf.impostazioni,
  };
}

function statoPrenotazione_(d) {
  var id = String(d.id || "");
  if (!id) return errore_("Manca il codice della prenotazione.", "invalid");
  if (d.stato !== undefined && STATI_PRENOTAZIONE.indexOf(d.stato) < 0) return errore_("Stato non valido.", "invalid");

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var pren = null;
    var tutte = leggiPrenotazioni_();
    for (var i = 0; i < tutte.length; i++) if (tutte[i].id === id) { pren = tutte[i]; break; }
    if (!pren) return errore_("Prenotazione non trovata.", "not_found");
    var sheet = foglioPrenotazioni_();
    if (d.stato !== undefined) {
      sheet.getRange(pren._riga, 3).setValue(d.stato);
      pren.stato = d.stato;
    }
    if (d.pagato !== undefined) {
      pren.pagato = d.pagato === true;
      sheet.getRange(pren._riga, 4).setValue(pren.pagato ? "Sì" : "No");
    }
    return { ok: true, prenotazione: senzaRiga_(pren) };
  } finally {
    lock.releaseLock();
  }
}

function statoOrdine_(d) {
  var id = String(d.id || "");
  if (!id) return errore_("Manca il codice dell'ordine.", "invalid");
  if (STATI_ORDINE.indexOf(d.stato) < 0) return errore_("Stato non valido.", "invalid");

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var ordine = null;
    var tutti = leggiOrdini_();
    for (var i = 0; i < tutti.length; i++) if (tutti[i].id === id) { ordine = tutti[i]; break; }
    if (!ordine) return errore_("Ordine non trovato.", "not_found");
    foglioOrdini_().getRange(ordine._riga, 3).setValue(d.stato);
    ordine.stato = d.stato;
    return { ok: true, ordine: senzaRiga_(ordine) };
  } finally {
    lock.releaseLock();
  }
}

function salvaConfig_(d) {
  var chiave = String(d.chiave || "");
  var valore;
  if (chiave === "layout") valore = normalizzaLayout_(d.valore);
  else if (chiave === "menu") valore = normalizzaMenu_(d.valore);
  else if (chiave === "impostazioni") valore = normalizzaImpostazioni_(d.valore);
  else return errore_("Cosa salvare?", "invalid");

  var testo = JSON.stringify(valore);
  if (testo.length > 45000) return errore_("I dati da salvare sono troppo grandi per una cella del foglio.", "invalid");

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sheet = foglioConfig_();
    var ultima = sheet.getLastRow();
    var riga = 0;
    if (ultima >= 2) {
      var chiavi = sheet.getRange(2, 1, ultima - 1, 1).getValues();
      for (var i = 0; i < chiavi.length; i++) if (String(chiavi[i][0]) === chiave) { riga = i + 2; break; }
    }
    if (riga) {
      sheet.getRange(riga, 2, 1, 2).setValues([[testo, new Date()]]);
    } else {
      sheet.appendRow([chiave, testo, new Date()]);
      riga = sheet.getLastRow();
    }
    sheet.getRange(riga, 3).setNumberFormat("dd/mm/yyyy hh:mm");
    CacheService.getScriptCache().remove("config");
  } finally {
    lock.releaseLock();
  }
  var conf = leggiConfig_();
  return { ok: true, layout: conf.layout, menu: conf.menu, impostazioni: conf.impostazioni };
}

/* ------------------------------------------------------------ Configurazione */

/** Disposizione, menu e impostazioni: dalla scheda "Configurazione", oppure i
 *  valori predefiniti finché il proprietario non li salva dall'area riservata.
 *  Tenuti in memoria per 60 secondi, così il sito risponde più in fretta. */
function leggiConfig_() {
  var cache = CacheService.getScriptCache();
  var inCache = cache.get("config");
  if (inCache) {
    try { return JSON.parse(inCache); } catch (err) { /* rileggi dal foglio */ }
  }
  var salvati = {};
  var sheet = foglioConfig_();
  var ultima = sheet.getLastRow();
  if (ultima >= 2) {
    sheet.getRange(2, 1, ultima - 1, 2).getValues().forEach(function (r) {
      var k = String(r[0] || "");
      if (!k) return;
      try { salvati[k] = JSON.parse(String(r[1] || "")); } catch (err) { Logger.log("Configurazione '" + k + "' non leggibile: " + err); }
    });
  }
  var conf = {
    layout: normalizzaLayout_(salvati.layout !== undefined ? salvati.layout : copia_(LAYOUT_PREDEFINITO)),
    menu: normalizzaMenu_(salvati.menu !== undefined ? salvati.menu : null),
    impostazioni: normalizzaImpostazioni_(salvati.impostazioni !== undefined ? salvati.impostazioni : IMPOSTAZIONI_PREDEFINITE),
  };
  try { cache.put("config", JSON.stringify(conf), 60); } catch (err) { /* troppo grande: niente cache */ }
  return conf;
}

function normalizzaLayout_(lista) {
  if (!Array.isArray(lista)) return normalizzaLayout_(copia_(LAYOUT_PREDEFINITO));
  var visti = {};
  var out = [];
  lista.forEach(function (p) {
    if (!p || typeof p.id !== "string" || !p.id.trim() || !TIPI.hasOwnProperty(String(p.tipo))) return;
    var id = p.id.trim().slice(0, 12);
    if (visti[id]) return;
    visti[id] = true;
    out.push({
      id: id,
      tipo: p.tipo,
      fila: String(p.fila || "").slice(0, 2).toUpperCase() || p.id.trim().charAt(0).toUpperCase(),
      x: arrotonda_(Number(p.x) || 0, 2),
      z: arrotonda_(Number(p.z) || 0, 2),
      rot: arrotonda_(Number(p.rot) || 0, 3),
      prezzo: Math.max(0, Number(p.prezzo) || TIPI[p.tipo].prezzo),
      attivo: p.attivo !== false,
      note: p.note ? String(p.note).slice(0, 140) : "",
    });
  });
  return out;
}

function normalizzaMenu_(lista) {
  if (!Array.isArray(lista)) return copia_(MENU_PREDEFINITO);
  return lista
    .filter(function (m) { return m && m.id && m.nome; })
    .map(function (m) {
      return {
        id: String(m.id).slice(0, 40),
        cat: String(m.cat || "Altro").slice(0, 40),
        nome: String(m.nome).slice(0, 80),
        desc: String(m.desc || "").slice(0, 160),
        prezzo: Math.max(0, Math.round((Number(m.prezzo) || 0) * 100) / 100),
        icona: String(m.icona || "").slice(0, 4),
        attivo: m.attivo !== false,
      };
    });
}

function normalizzaImpostazioni_(o) {
  var i = copia_(IMPOSTAZIONI_PREDEFINITE);
  if (o && typeof o === "object") for (var k in o) if (o.hasOwnProperty(k)) i[k] = o[k];
  ["apertura", "cambio", "chiusura"].forEach(function (k) {
    if (!/^\d{1,2}:\d{2}$/.test(String(i[k]))) i[k] = IMPOSTAZIONI_PREDEFINITE[k];
  });
  i.fattoreMezza = Math.min(1, Math.max(0.1, Number(i.fattoreMezza) || 0.6));
  i.giorniAnticipo = Math.min(365, Math.max(0, parseInt(i.giorniAnticipo, 10) || 0));
  i.ordiniAttivi = i.ordiniAttivi !== false;
  i.annullaFinoA = Math.min(72, Math.max(0, Number(i.annullaFinoA) || 0));
  i.nord = Number(i.nord) || 0;
  i.latitudine = Number(i.latitudine) || 41.9;
  i.longitudine = Number(i.longitudine) || 12.5;
  return i;
}

function trovaPosto_(layout, id) {
  for (var i = 0; i < layout.length; i++) if (layout[i].id === id) return layout[i];
  return null;
}

/* ---------------------------------------------------------------- Regole */

/** Due fasce si sovrappongono se una delle due è la giornata intera o se sono uguali. */
function fasceInConflitto_(a, b) {
  return a === "giornata" || b === "giornata" || a === b;
}

/** Il prezzo di un posto per una fascia: la mezza giornata costa una parte della
 *  giornata intera, arrotondata a 50 centesimi. */
function prezzoPosto_(posto, fascia, imp) {
  var base = Number(posto && posto.prezzo) || ((TIPI[posto && posto.tipo] || {}).prezzo) || 0;
  if (fascia === "giornata") return base;
  var f = Number(imp.fattoreMezza) || 0.6;
  return Math.round(base * f * 2) / 2;
}

/** Gli orari di una fascia, come minuti dalla mezzanotte. */
function orariFascia_(fascia, imp) {
  var a = minuti_(imp.apertura), c = minuti_(imp.cambio), z = minuti_(imp.chiusura);
  if (fascia === "mattina") return [a, c];
  if (fascia === "pomeriggio") return [c, z];
  return [a, z];
}

/** Le fasce ancora prenotabili per quella data (oggi esclude quelle già finite). */
function fascePrenotabili_(dataIso, imp) {
  var oggi = oggi_();
  if (dataIso < oggi) return [];
  var tutte = ["giornata", "mattina", "pomeriggio"];
  if (dataIso > oggi) return tutte;
  var m = minutiAdesso_();
  return tutte.filter(function (f) { return orariFascia_(f, imp)[1] - 30 > m; });
}

/* ------------------------------------------------------------------ Email */

function avvisaPiscina_(p) {
  if (!IMPOSTAZIONI.EMAIL_AVVISI) return;
  var oggetto = "Nuova prenotazione " + p.id + " · " + p.posto + " · " + dataIt_(p.data) + " · " + FASCE[p.fascia].nome;
  var righe = [
    "Nuova prenotazione dal sito.",
    "",
    "Numero: " + p.id,
    "Posto: " + p.posto + " (" + TIPI[p.tipo].nome + ")",
    "Data: " + dataEstesa_(p.data),
    "Fascia: " + FASCE[p.fascia].nome,
    "Prezzo: " + euro_(p.prezzo) + " (da pagare alla cassa)",
    "Persone: " + p.persone,
    "",
    "Cliente: " + p.nome + " " + p.cognome,
    "Email: " + p.email,
    "Telefono: " + (p.telefono || "—"),
    "",
    "Note:",
    p.note || "—",
    "",
    "Rispondi direttamente a questa email per scrivere al cliente.",
    "Tutte le prenotazioni: " + SpreadsheetApp.getActiveSpreadsheet().getUrl(),
  ];
  MailApp.sendEmail({
    to: IMPOSTAZIONI.EMAIL_AVVISI,
    replyTo: emailValida_(p.email) ? p.email : undefined,
    subject: oggetto,
    body: righe.join("\n"),
    name: IMPOSTAZIONI.NOME_PISCINA + " · Sito",
  });
}

function confermaCliente_(p, imp) {
  var orari = orariFascia_(p.fascia, imp);
  var link = IMPOSTAZIONI.INDIRIZZO_SITO + "?prenotazione=" + encodeURIComponent(p.id) + "#ordina";
  var righe = [
    "Gentile " + p.nome + ",",
    "",
    "la sua prenotazione è confermata. Ecco il riepilogo:",
    "",
    "• Codice: " + p.id,
    "• Posto: " + p.posto + " (" + TIPI[p.tipo].nome + ")",
    "• Data: " + dataEstesa_(p.data),
    "• Fascia: " + FASCE[p.fascia].nome + ", " + ora_(orari[0]) + "–" + ora_(orari[1]),
    "• Persone: " + p.persone,
    "• Prezzo: " + euro_(p.prezzo) + ", da pagare alla cassa all'arrivo",
    "",
    "Al suo arrivo basta dire il codice alla cassa.",
    "",
    "Dal sito può ordinare da bere e da mangiare direttamente al suo posto, oppure annullare la prenotazione (fino a " +
      (imp.annullaFinoA || 0) + " ore prima dell'inizio):",
    link,
    "Le servirà il codice " + p.id + " e questo indirizzo email.",
    "",
    "A presto,",
    IMPOSTAZIONI.NOME_PISCINA,
  ];
  MailApp.sendEmail({
    to: p.email,
    subject: "Prenotazione " + p.id + " confermata · " + p.posto + " · " + dataIt_(p.data) + " · " + IMPOSTAZIONI.NOME_PISCINA,
    body: righe.join("\n"),
    name: IMPOSTAZIONI.NOME_PISCINA,
    replyTo: IMPOSTAZIONI.EMAIL_AVVISI ? String(IMPOSTAZIONI.EMAIL_AVVISI).split(",")[0].trim() : undefined,
  });
}

function avvisaAnnullamento_(p) {
  if (!IMPOSTAZIONI.EMAIL_AVVISI) return;
  MailApp.sendEmail({
    to: IMPOSTAZIONI.EMAIL_AVVISI,
    subject: "Prenotazione annullata " + p.id + " · " + p.posto + " · " + dataIt_(p.data),
    body: [
      "Il cliente ha annullato la prenotazione dal sito: il posto è di nuovo libero.",
      "",
      "Numero: " + p.id,
      "Posto: " + p.posto,
      "Data: " + dataEstesa_(p.data) + " · " + FASCE[p.fascia].nome,
      "Cliente: " + p.nome + " " + p.cognome + " (" + p.email + ")",
    ].join("\n"),
    name: IMPOSTAZIONI.NOME_PISCINA + " · Sito",
  });
}

function avvisaOrdine_(o) {
  if (!IMPOSTAZIONI.EMAIL_AVVISI) return;
  var righe = ["Nuovo ordine al posto " + o.posto + ".", "", "Numero: " + o.id, "Cliente: " + o.cliente, ""];
  o.articoli.forEach(function (v) { righe.push(v.qta + "× " + v.nome + " · " + euro_(v.qta * v.prezzo)); });
  righe.push("", "Totale: " + euro_(o.totale), "Consegna: " + o.consegna);
  if (o.note) righe.push("Note: " + o.note);
  MailApp.sendEmail({
    to: IMPOSTAZIONI.EMAIL_AVVISI,
    subject: "Ordine " + o.id + " · posto " + o.posto + " · " + euro_(o.totale),
    body: righe.join("\n"),
    name: IMPOSTAZIONI.NOME_PISCINA + " · Sito",
  });
}

/* ------------------------------------------------------------------ Fogli */

function foglio_(nome, colonne, prepara) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(nome);
  if (!sheet) sheet = ss.insertSheet(nome);
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, colonne.length).setValues([colonne]).setFontWeight("bold");
    sheet.setFrozenRows(1);
    if (prepara) prepara(sheet);
  }
  return sheet;
}

function foglioPrenotazioni_() {
  return foglio_(FOGLIO_PRENOTAZIONI, COLONNE_P, function (sheet) {
    sheet.getRange("B:B").setNumberFormat("dd/mm/yyyy hh:mm");
    sheet.getRange("E:E").setNumberFormat("dd/mm/yyyy");
    sheet.getRange("M:M").setNumberFormat("@");
    sheet.getRange("I:I").setNumberFormat("€ #,##0.00");
    sheet.setColumnWidth(15, 280);
  });
}

function foglioOrdini_() {
  return foglio_(FOGLIO_ORDINI, COLONNE_O, function (sheet) {
    sheet.getRange("B:B").setNumberFormat("dd/mm/yyyy hh:mm");
    sheet.getRange("F:F").setNumberFormat("dd/mm/yyyy");
    sheet.getRange("H:H").setNumberFormat("@");
    sheet.getRange("K:K").setNumberFormat("€ #,##0.00");
    sheet.getRange("L:L").setNumberFormat("@");
    sheet.setColumnWidth(9, 320);
    sheet.hideColumns(10);
  });
}

function foglioConfig_() {
  return foglio_(FOGLIO_CONFIG, ["Chiave", "Valore", "Aggiornato il"], function (sheet) {
    sheet.setColumnWidth(2, 480);
    sheet.getRange("B:B").setNumberFormat("@");
    sheet.getRange("E1").setValue("Questi dati si modificano dall'area riservata del sito: non serve toccarli qui.").setFontStyle("italic");
  });
}

/** Tutte le prenotazioni, con il numero di riga per gli aggiornamenti. */
function leggiPrenotazioni_() {
  var sheet = foglioPrenotazioni_();
  var ultima = sheet.getLastRow();
  if (ultima < 2) return [];
  var tz = IMPOSTAZIONI.FUSO_ORARIO;
  var valori = sheet.getRange(2, 1, ultima - 1, COLONNE_P.length).getValues();
  var out = [];
  for (var i = 0; i < valori.length; i++) {
    var r = valori[i];
    if (r[0] === "" || r[0] === null) continue;
    out.push({
      _riga: i + 2,
      id: String(r[0]),
      ricevuta: r[1] instanceof Date ? isoOra_(r[1]) : String(r[1] || ""),
      stato: STATI_PRENOTAZIONE.indexOf(String(r[2])) >= 0 ? String(r[2]) : "Confermata",
      pagato: String(r[3]) === "Sì",
      data: giorno_(r[4], tz),
      fascia: chiaveFascia_(r[5]),
      posto: String(r[6] || ""),
      tipo: TIPI.hasOwnProperty(String(r[7])) ? String(r[7]) : "ombrellone",
      prezzo: Number(r[8]) || 0,
      nome: stringa_(r[9]),
      cognome: stringa_(r[10]),
      email: stringa_(r[11]),
      telefono: stringa_(r[12]),
      persone: Number(r[13]) || 1,
      note: stringa_(r[14]),
      origine: stringa_(r[15]),
    });
  }
  return out;
}

function leggiOrdini_() {
  var sheet = foglioOrdini_();
  var ultima = sheet.getLastRow();
  if (ultima < 2) return [];
  var tz = IMPOSTAZIONI.FUSO_ORARIO;
  var valori = sheet.getRange(2, 1, ultima - 1, COLONNE_O.length).getValues();
  var out = [];
  for (var i = 0; i < valori.length; i++) {
    var r = valori[i];
    if (r[0] === "" || r[0] === null) continue;
    var articoli = [];
    try { articoli = JSON.parse(String(r[9] || "[]")); } catch (err) { articoli = []; }
    if (!Array.isArray(articoli)) articoli = [];
    var consegna = r[11] instanceof Date ? Utilities.formatDate(r[11], tz, "HH:mm") : String(r[11] || "Appena possibile");
    out.push({
      _riga: i + 2,
      id: String(r[0]),
      ricevuto: r[1] instanceof Date ? isoOra_(r[1]) : String(r[1] || ""),
      stato: STATI_ORDINE.indexOf(String(r[2])) >= 0 ? String(r[2]) : "Nuovo",
      prenotazione: String(r[3] || ""),
      posto: String(r[4] || ""),
      data: giorno_(r[5], tz),
      cliente: stringa_(r[6]),
      telefono: stringa_(r[7]),
      articoli: articoli,
      totale: Number(r[10]) || 0,
      consegna: consegna,
      note: stringa_(r[12]),
    });
  }
  return out;
}

function trovaPrenotazione_(id, email) {
  var i = String(id || "").trim().toUpperCase();
  var e = String(email || "").trim().toLowerCase();
  if (!i || !e) return null;
  var tutte = leggiPrenotazioni_();
  for (var k = 0; k < tutte.length; k++) {
    if (tutte[k].id.toUpperCase() === i && tutte[k].email.toLowerCase() === e) return tutte[k];
  }
  return null;
}

/** Il prossimo numero: P-ANNO-0001, P-ANNO-0002… (O- per gli ordini), senza
 *  mai ripetere un numero anche se qualche riga è stata cancellata. */
function prossimoId_(sheet, prefisso) {
  var anno = Utilities.formatDate(new Date(), IMPOSTAZIONI.FUSO_ORARIO, "yyyy");
  var massimo = 0;
  var ultima = sheet.getLastRow();
  if (ultima >= 2) {
    var ids = sheet.getRange(2, 1, ultima - 1, 1).getValues();
    var re = new RegExp("^" + prefisso + "-" + anno + "-(\\d+)$");
    ids.forEach(function (r) {
      var m = re.exec(String(r[0]));
      if (m) massimo = Math.max(massimo, parseInt(m[1], 10));
    });
  }
  var n = String(massimo + 1);
  while (n.length < 4) n = "0" + n;
  return prefisso + "-" + anno + "-" + n;
}

/* ---------------------------------------------------------------- Sicurezza */

function autorizzato_(d) {
  var chiave = IMPOSTAZIONI.CHIAVE_ADMIN;
  if (!chiave || chiave === CHIAVE_PREDEFINITA) return false;
  return typeof d.token === "string" && d.token === chiave;
}

function nonAutorizzato_() {
  var msg = IMPOSTAZIONI.CHIAVE_ADMIN === CHIAVE_PREDEFINITA
    ? "Imposta una CHIAVE_ADMIN personale nello script prima di usare l'area riservata."
    : "Chiave di accesso non valida.";
  return { ok: false, error: "unauthorized", message: msg };
}

/** Un testo che inizia con = + - @ verrebbe letto dal foglio come una formula:
 *  l'apostrofo iniziale lo fa restare testo (e non si vede nella cella). */
function sicuro_(v) {
  var s = v === null || v === undefined ? "" : String(v);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

/* ---------------------------------------------------------------- Utilità */

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function errore_(messaggio, codice) {
  return { ok: false, error: codice || "errore", message: messaggio };
}

function senzaRiga_(o) {
  var c = {};
  for (var k in o) if (o.hasOwnProperty(k) && k !== "_riga") c[k] = o[k];
  return c;
}

function copia_(v) { return JSON.parse(JSON.stringify(v)); }

function testo_(v) { return typeof v === "string" && v.trim().length > 0; }

function stringa_(v) { return v === null || v === undefined ? "" : String(v); }

function taglia_(v, max) {
  if (v === null || v === undefined) return "";
  var s = String(v).trim();
  return s.length > max ? s.slice(0, max) : s;
}

function arrotonda_(n, cifre) {
  var f = Math.pow(10, cifre);
  return Math.round(n * f) / f;
}

function emailValida_(s) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(s || "").trim()); }

function dataIso_(v) { return typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(new Date(v + "T12:00:00Z").getTime()); }

function chiaveFascia_(v) {
  var s = String(v || "").trim().toLowerCase();
  if (FASCE.hasOwnProperty(s)) return s;
  for (var k in FASCE) if (FASCE[k].nome.toLowerCase() === s) return k;
  return "giornata";
}

function minuti_(hhmm) {
  var m = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm || ""));
  return m ? parseInt(m[1], 10) * 60 + parseInt(m[2], 10) : 0;
}

function ora_(min) {
  var h = Math.floor(min / 60), m = Math.round(min % 60);
  return (h < 10 ? "0" : "") + h + ":" + (m < 10 ? "0" : "") + m;
}

/** Oggi a Roma, come "AAAA-MM-GG". */
function oggi_() {
  return Utilities.formatDate(new Date(), IMPOSTAZIONI.FUSO_ORARIO, "yyyy-MM-dd");
}

/** I minuti trascorsi dalla mezzanotte, ora di Roma. */
function minutiAdesso_() {
  var adesso = new Date();
  var tz = IMPOSTAZIONI.FUSO_ORARIO;
  return parseInt(Utilities.formatDate(adesso, tz, "H"), 10) * 60 + parseInt(Utilities.formatDate(adesso, tz, "m"), 10);
}

function isoOra_(d) {
  return Utilities.formatDate(d, IMPOSTAZIONI.FUSO_ORARIO, "yyyy-MM-dd'T'HH:mm:ssXXX");
}

function aggiungiGiorni_(iso, n) {
  var p = iso.split("-");
  var d = new Date(Date.UTC(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10) + n, 12));
  return d.getUTCFullYear() + "-" + ("0" + (d.getUTCMonth() + 1)).slice(-2) + "-" + ("0" + d.getUTCDate()).slice(-2);
}

function giorniTra_(da, a) {
  var p = da.split("-"), q = a.split("-");
  var t1 = Date.UTC(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10));
  var t2 = Date.UTC(parseInt(q[0], 10), parseInt(q[1], 10) - 1, parseInt(q[2], 10));
  return Math.round((t2 - t1) / 86400000);
}

/** "2027-06-20" → una data del foglio (a mezzogiorno, così il fuso orario non la sposta di giorno). */
function dataLocale_(iso) {
  var p = iso.split("-");
  return new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10), 12, 0, 0);
}

function giorno_(v, tz) {
  if (v instanceof Date) return Utilities.formatDate(v, tz, "yyyy-MM-dd");
  return String(v || "").slice(0, 10);
}

function dataIt_(iso) {
  if (!dataIso_(iso)) return String(iso || "");
  var p = iso.split("-");
  return p[2] + "/" + p[1] + "/" + p[0];
}

var GIORNI_SETTIMANA = ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"];
var MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];

/** "2027-06-20" → "domenica 20 giugno 2027". */
function dataEstesa_(iso) {
  if (!dataIso_(iso)) return String(iso || "");
  var p = iso.split("-");
  var d = new Date(Date.UTC(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10), 12));
  return GIORNI_SETTIMANA[d.getUTCDay()] + " " + d.getUTCDate() + " " + MESI[d.getUTCMonth()] + " " + d.getUTCFullYear();
}

function euro_(n) {
  var s = (Number(n) || 0).toFixed(2).replace(".", ",");
  return "€ " + s.replace(",00", "");
}

/* ------------------------------------------------------------------- Prove */

/** Da eseguire una volta dall'editor (menu Esegui) per creare le schede e
 *  controllare che tutto funzioni: prenota per domani il primo posto libero
 *  a nome di un cliente di prova. La riga si può poi cancellare dal foglio. */
function provaInserimento() {
  foglioOrdini_();
  foglioConfig_();
  var conf = leggiConfig_();
  var domani = aggiungiGiorni_(oggi_(), 1);
  var occupati = disponibilita_({ data: domani }).occupati || [];
  var libero = null;
  for (var i = 0; i < conf.layout.length && !libero; i++) {
    var p = conf.layout[i];
    if (!p.attivo) continue;
    var preso = occupati.some(function (o) { return o.posto === p.id && fasceInConflitto_(o.fascia, "giornata"); });
    if (!preso) libero = p;
  }
  if (!libero) { Logger.log("Nessun posto libero domani per la prova."); return; }
  var esito = prenota_({
    data: domani, fascia: "giornata", posto: libero.id,
    nome: "Mario", cognome: "Rossi", email: "mario.rossi@example.com", telefono: "+39 333 0000000",
    persone: 2, note: "Prenotazione di prova creata dall'editor.", privacy: true, origine: "editor",
  }, false);
  Logger.log(JSON.stringify(esito));
}
