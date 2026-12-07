/**
 * =============================================================================
 *  Hotel: ricezione e archivio delle richieste di disponibilità
 * =============================================================================
 *
 *  Questo script gira su Google Apps Script, collegato a un foglio Google.
 *  Riceve le richieste inviate dal modulo del sito, le salva nel foglio
 *  "Richieste", avvisa l'hotel via email e fornisce i dati all'area riservata.
 *
 *  Come installarlo, passo per passo: hotel/README.md nel repository del sito.
 *
 *  Le uniche righe da modificare sono quelle di IMPOSTAZIONI qui sotto.
 */

var IMPOSTAZIONI = {
  /** Il nome dell'hotel, usato nelle email. */
  NOME_HOTEL: "Hotel Bellavista",

  /** Dove ricevere un avviso per ogni nuova richiesta. Vuoto = nessun avviso.
   *  Più indirizzi separati da virgola, es. "info@tuohotel.it, mario@gmail.com". */
  EMAIL_AVVISI: "",

  /** La chiave che protegge l'area riservata del sito. Scegline una lunga e
   *  personale (lettere e numeri, almeno 16 caratteri) e scrivila anche nella
   *  pagina "Area riservata" quando ti viene chiesta. */
  CHIAVE_ADMIN: "cambia-questa-chiave",

  /** true = ogni ospite riceve subito un'email automatica di avvenuta ricezione. */
  CONFERMA_ALL_OSPITE: true,

  /** Il nome della scheda del foglio in cui finiscono le richieste. */
  FOGLIO: "Richieste",

  /** Il fuso orario con cui scrivere date e orari. */
  FUSO_ORARIO: "Europe/Rome",
};

var CHIAVE_PREDEFINITA = "cambia-questa-chiave";

var COLONNE = [
  "ID", "Ricevuta il", "Stato", "Nome", "Cognome", "Email", "Telefono",
  "Arrivo", "Partenza", "Notti", "Adulti", "Bambini", "Camera", "Messaggio",
  "Consenso privacy", "Origine", "Lingua",
];
var CHIAVI = [
  "id", "ricevuta", "stato", "nome", "cognome", "email", "telefono",
  "checkin", "checkout", "notti", "adulti", "bambini", "camera", "messaggio",
  "privacy", "origine", "lingua",
];
var STATI = ["Nuova", "Risposta", "Confermata", "Annullata"];

/* ------------------------------------------------------------------ Ingressi */

/** Risponde alle richieste GET: serve solo a verificare che l'app sia attiva. */
function doGet(e) {
  return json_({ ok: true, service: "hotel-richieste", version: 1 });
}

/** Risponde alle richieste POST del sito (modulo e area riservata). */
function doPost(e) {
  var dati;
  try {
    dati = JSON.parse((e && e.postData && e.postData.contents) || "{}");
  } catch (err) {
    return json_({ ok: false, error: "bad_json", message: "Richiesta non leggibile." });
  }
  if (!dati || typeof dati !== "object") dati = {};
  var action = String(dati.action || "create");

  try {
    if (action === "create") return json_(creaRichiesta_(dati));
    if (action === "list") {
      if (!autorizzato_(dati)) return json_(nonAutorizzato_());
      return json_({ ok: true, richieste: elencoRichieste_() });
    }
    if (action === "status") {
      if (!autorizzato_(dati)) return json_(nonAutorizzato_());
      return json_(cambiaStato_(dati));
    }
    return json_({ ok: false, error: "unknown_action", message: "Azione sconosciuta." });
  } catch (err) {
    return json_({ ok: false, error: "server", message: String((err && err.message) || err) });
  }
}

/* ---------------------------------------------------------------- Richieste */

function creaRichiesta_(d) {
  /* Il campo invisibile anti-spam è compilato solo dai programmi automatici:
     fingiamo che sia andato tutto bene e non salviamo nulla. */
  if (d.sito_web) return { ok: true, id: "—" };

  var problema = valida_(d);
  if (problema) return { ok: false, error: "invalid", message: problema };

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  var id;
  try {
    var sheet = foglio_();
    id = prossimoId_(sheet);
    var ricevuta = new Date();
    var riga = [
      id,
      ricevuta,
      "Nuova",
      taglia_(d.nome, 80),
      taglia_(d.cognome, 80),
      taglia_(d.email, 120),
      taglia_(d.telefono, 40),
      dataLocale_(d.checkin),
      dataLocale_(d.checkout),
      notti_(d.checkin, d.checkout),
      intero_(d.adulti, 1, 20),
      intero_(d.bambini, 0, 20),
      taglia_(d.camera, 80),
      taglia_(d.messaggio, 2000),
      d.privacy === true ? "Sì" : "No",
      taglia_(d.origine, 300),
      taglia_(d.lingua, 20),
    ];
    sheet.appendRow(riga);
    var ultima = sheet.getLastRow();
    sheet.getRange(ultima, 2).setNumberFormat("dd/mm/yyyy hh:mm");
    sheet.getRange(ultima, 8, 1, 2).setNumberFormat("dd/mm/yyyy");
  } finally {
    lock.releaseLock();
  }

  var record = {
    id: id, nome: d.nome, cognome: d.cognome, email: d.email, telefono: d.telefono,
    checkin: d.checkin, checkout: d.checkout, notti: notti_(d.checkin, d.checkout),
    adulti: intero_(d.adulti, 1, 20), bambini: intero_(d.bambini, 0, 20),
    camera: d.camera, messaggio: d.messaggio,
  };
  try { avvisaHotel_(record); } catch (err) { Logger.log("Avviso all'hotel non inviato: " + err); }
  try { if (IMPOSTAZIONI.CONFERMA_ALL_OSPITE) confermaOspite_(record); } catch (err) { Logger.log("Conferma all'ospite non inviata: " + err); }

  return { ok: true, id: id };
}

function valida_(d) {
  if (!testo_(d.nome)) return "Manca il nome.";
  if (!testo_(d.cognome)) return "Manca il cognome.";
  if (!testo_(d.email) || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email)) return "L'email non è valida.";
  if (!dataIso_(d.checkin)) return "La data di arrivo non è valida.";
  if (!dataIso_(d.checkout)) return "La data di partenza non è valida.";
  if (d.checkout <= d.checkin) return "La partenza deve essere dopo l'arrivo.";
  if (intero_(d.adulti, 0, 99) < 1) return "Serve almeno un adulto.";
  if (d.privacy !== true) return "Manca il consenso al trattamento dei dati.";
  return "";
}

function elencoRichieste_() {
  var sheet = foglio_();
  var ultima = sheet.getLastRow();
  if (ultima < 2) return [];
  var valori = sheet.getRange(2, 1, ultima - 1, COLONNE.length).getValues();
  var tz = IMPOSTAZIONI.FUSO_ORARIO;
  return valori
    .filter(function (r) { return r[0] !== "" && r[0] !== null; })
    .map(function (r) {
      var o = {};
      for (var i = 0; i < CHIAVI.length; i++) o[CHIAVI[i]] = r[i];
      o.id = String(o.id);
      o.ricevuta = o.ricevuta instanceof Date ? Utilities.formatDate(o.ricevuta, tz, "yyyy-MM-dd'T'HH:mm:ssXXX") : String(o.ricevuta || "");
      o.checkin = giorno_(o.checkin, tz);
      o.checkout = giorno_(o.checkout, tz);
      o.notti = Number(o.notti) || 0;
      o.adulti = Number(o.adulti) || 0;
      o.bambini = Number(o.bambini) || 0;
      o.stato = STATI.indexOf(o.stato) >= 0 ? o.stato : "Nuova";
      o.privacy = o.privacy === "Sì";
      ["nome", "cognome", "email", "telefono", "camera", "messaggio", "origine", "lingua"].forEach(function (k) {
        o[k] = o[k] === null || o[k] === undefined ? "" : String(o[k]);
      });
      return o;
    });
}

function cambiaStato_(d) {
  var id = String(d.id || "");
  var stato = String(d.stato || "");
  if (!id) return { ok: false, error: "invalid", message: "Manca l'ID della richiesta." };
  if (STATI.indexOf(stato) < 0) return { ok: false, error: "invalid", message: "Stato non valido." };

  var sheet = foglio_();
  var ultima = sheet.getLastRow();
  if (ultima >= 2) {
    var ids = sheet.getRange(2, 1, ultima - 1, 1).getValues();
    for (var i = 0; i < ids.length; i++) {
      if (String(ids[i][0]) === id) {
        sheet.getRange(i + 2, 3).setValue(stato);
        return { ok: true, id: id, stato: stato };
      }
    }
  }
  return { ok: false, error: "not_found", message: "Richiesta non trovata." };
}

/* ------------------------------------------------------------------- Email */

function avvisaHotel_(r) {
  if (!IMPOSTAZIONI.EMAIL_AVVISI) return;
  var oggetto = "Nuova richiesta " + r.id + " · " + r.nome + " " + r.cognome + " · " + dataIt_(r.checkin) + " → " + dataIt_(r.checkout);
  var righe = [
    "Nuova richiesta di disponibilità dal sito.",
    "",
    "Numero: " + r.id,
    "Ospite: " + r.nome + " " + r.cognome,
    "Email: " + r.email,
    "Telefono: " + (r.telefono || "—"),
    "Arrivo: " + dataIt_(r.checkin),
    "Partenza: " + dataIt_(r.checkout) + " (" + r.notti + (r.notti === 1 ? " notte" : " notti") + ")",
    "Ospiti: " + r.adulti + (r.adulti === 1 ? " adulto" : " adulti") + (r.bambini ? ", " + r.bambini + (r.bambini === 1 ? " bambino" : " bambini") : ""),
    "Camera: " + (r.camera || "Nessuna preferenza"),
    "",
    "Messaggio:",
    r.messaggio || "—",
    "",
    "Rispondi direttamente a questa email per scrivere all'ospite.",
    "Tutte le richieste: " + SpreadsheetApp.getActiveSpreadsheet().getUrl(),
  ];
  MailApp.sendEmail({
    to: IMPOSTAZIONI.EMAIL_AVVISI,
    replyTo: r.email,
    subject: oggetto,
    body: righe.join("\n"),
    name: IMPOSTAZIONI.NOME_HOTEL + " · Sito",
  });
}

function confermaOspite_(r) {
  var righe = [
    "Gentile " + r.nome + ",",
    "",
    "grazie per averci scritto. Abbiamo ricevuto la sua richiesta di disponibilità numero " + r.id + " e le risponderemo al più presto con un preventivo personalizzato.",
    "",
    "Riepilogo della richiesta:",
    "• Arrivo: " + dataIt_(r.checkin),
    "• Partenza: " + dataIt_(r.checkout) + " (" + r.notti + (r.notti === 1 ? " notte" : " notti") + ")",
    "• Ospiti: " + r.adulti + (r.adulti === 1 ? " adulto" : " adulti") + (r.bambini ? ", " + r.bambini + (r.bambini === 1 ? " bambino" : " bambini") : ""),
    "• Camera: " + (r.camera || "Nessuna preferenza"),
    "",
    "Questa email conferma solo la ricezione della richiesta: la prenotazione sarà confermata dopo la nostra risposta.",
    "",
    "A presto,",
    IMPOSTAZIONI.NOME_HOTEL,
  ];
  MailApp.sendEmail({
    to: r.email,
    subject: "Abbiamo ricevuto la sua richiesta " + r.id + " · " + IMPOSTAZIONI.NOME_HOTEL,
    body: righe.join("\n"),
    name: IMPOSTAZIONI.NOME_HOTEL,
    replyTo: IMPOSTAZIONI.EMAIL_AVVISI || undefined,
  });
}

/* ------------------------------------------------------------------ Foglio */

/** Restituisce la scheda delle richieste, creandola con le intestazioni se manca. */
function foglio_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(IMPOSTAZIONI.FOGLIO);
  if (!sheet) sheet = ss.insertSheet(IMPOSTAZIONI.FOGLIO);
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, COLONNE.length).setValues([COLONNE]).setFontWeight("bold");
    sheet.setFrozenRows(1);
    sheet.getRange("B:B").setNumberFormat("dd/mm/yyyy hh:mm");
    sheet.getRange("H:I").setNumberFormat("dd/mm/yyyy");
    sheet.setColumnWidth(14, 320);
  }
  return sheet;
}

/** Il prossimo numero: R-ANNO-0001, R-ANNO-0002… senza mai ripetere un numero
 *  anche se qualche riga è stata cancellata. */
function prossimoId_(sheet) {
  var anno = Utilities.formatDate(new Date(), IMPOSTAZIONI.FUSO_ORARIO, "yyyy");
  var massimo = 0;
  var ultima = sheet.getLastRow();
  if (ultima >= 2) {
    var ids = sheet.getRange(2, 1, ultima - 1, 1).getValues();
    var re = new RegExp("^R-" + anno + "-(\\d+)$");
    ids.forEach(function (r) {
      var m = re.exec(String(r[0]));
      if (m) massimo = Math.max(massimo, parseInt(m[1], 10));
    });
  }
  var n = String(massimo + 1);
  while (n.length < 4) n = "0" + n;
  return "R-" + anno + "-" + n;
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

/* ---------------------------------------------------------------- Utilità */

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function testo_(v) { return typeof v === "string" && v.trim().length > 0; }

function taglia_(v, max) {
  if (v === null || v === undefined) return "";
  var s = String(v).trim();
  return s.length > max ? s.slice(0, max) : s;
}

function intero_(v, min, max) {
  var n = parseInt(v, 10);
  if (isNaN(n)) n = min;
  return Math.min(max, Math.max(min, n));
}

function dataIso_(v) { return typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(new Date(v + "T12:00:00Z").getTime()); }

/** "2026-12-20" → una data del foglio (a mezzogiorno, così il fuso orario non la sposta di giorno). */
function dataLocale_(iso) {
  var p = iso.split("-");
  return new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10), 12, 0, 0);
}

function notti_(a, b) {
  var n = Math.round((new Date(b + "T12:00:00Z") - new Date(a + "T12:00:00Z")) / 86400000);
  return n > 0 ? n : 0;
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

/* ------------------------------------------------------------------- Prove */

/** Da eseguire una volta dall'editor (menu Esegui) per creare la scheda e
 *  controllare che tutto funzioni: aggiunge una richiesta di prova. */
function provaInserimento() {
  var esito = creaRichiesta_({
    nome: "Mario", cognome: "Rossi", email: "mario.rossi@example.com", telefono: "+39 333 0000000",
    checkin: "2030-06-10", checkout: "2030-06-13", adulti: 2, bambini: 1,
    camera: "Superior vista mare", messaggio: "Richiesta di prova creata dall'editor.",
    privacy: true, origine: "editor", lingua: "it",
  });
  Logger.log(JSON.stringify(esito));
}
