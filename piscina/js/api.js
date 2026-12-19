/* =============================================================================
   Piscina: il collegamento con l'archivio delle prenotazioni e degli ordini.
   - Con un indirizzo in config.js (endpoint) parla con lo script di Google
     (backend/Code.gs), che salva tutto in un foglio Google.
   - Senza indirizzo lavora in "modalità dimostrativa": tutto resta nel browser
     (localStorage), con qualche prenotazione di esempio per vedere la mappa viva.
   Le due strade rispondono allo stesso modo, così il resto del sito non cambia.
   ============================================================================= */
import {
  TIPI, FASCE, STATI_PRENOTAZIONE, STATI_ORDINE,
  layoutPredefinito, MENU_PREDEFINITO, IMPOSTAZIONI_PREDEFINITE,
  normalizzaLayout, normalizzaMenu, normalizzaImpostazioni,
  fasceInConflitto, fascePrenotabili, prezzoPosto, orariFascia,
  isoData, aggiungiGiorni, emailValida, minuti,
} from "./core.js";

const cfg = window.PISCINA_CONFIG || {};
export const DEMO = !cfg.endpoint;

export class ErroreApi extends Error {
  constructor(messaggio, codice) {
    super(messaggio);
    this.codice = codice || "errore";
  }
}

/** Chiama un'azione dell'archivio. Restituisce la risposta o lancia ErroreApi. */
export function chiama(azione, dati) {
  const payload = Object.assign({ action: azione }, dati || {});
  return DEMO ? demo(payload) : remoto(payload);
}

function remoto(payload) {
  if (!window.fetch) return Promise.reject(new ErroreApi("Browser non supportato.", "browser"));
  return fetch(cfg.endpoint, {
    method: "POST",
    /* text/plain evita la richiesta preliminare CORS, a cui Apps Script non risponde. */
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(payload),
    redirect: "follow",
  })
    .catch(() => { throw new ErroreApi("Connessione non riuscita. Controlla la rete e riprova.", "rete"); })
    .then((res) => {
      if (!res.ok) throw new ErroreApi("Il server ha risposto con un errore (" + res.status + ").", "http");
      return res.json().catch(() => { throw new ErroreApi("Risposta non leggibile dal server.", "json"); });
    })
    .then((r) => {
      if (!r || r.ok !== true) throw new ErroreApi((r && r.message) || "Errore del server.", (r && r.error) || "server");
      return r;
    });
}

/* =============================================================================
   Modalità dimostrativa: la stessa logica dello script di Google, nel browser.
   ============================================================================= */

const CHIAVE = "piscina-demo-v1";

function carica() {
  let db;
  try { db = JSON.parse(localStorage.getItem(CHIAVE) || "null"); } catch (e) { db = null; }
  if (!db || typeof db !== "object") db = {};
  db.prenotazioni = Array.isArray(db.prenotazioni) ? db.prenotazioni : [];
  db.ordini = Array.isArray(db.ordini) ? db.ordini : [];
  db.config = db.config && typeof db.config === "object" ? db.config : {};
  db.seminati = Array.isArray(db.seminati) ? db.seminati : [];
  db.seq = db.seq && typeof db.seq === "object" ? db.seq : {};
  return db;
}

function salva(db) {
  try { localStorage.setItem(CHIAVE, JSON.stringify(db)); } catch (e) { /* spazio pieno o bloccato */ }
}

export function azzeraDemo() {
  try { localStorage.removeItem(CHIAVE); } catch (e) { /* ignora */ }
}

function configurazione(db) {
  return {
    layout: normalizzaLayout(db.config.layout || layoutPredefinito()),
    menu: normalizzaMenu(db.config.menu || MENU_PREDEFINITO),
    impostazioni: normalizzaImpostazioni(db.config.impostazioni || IMPOSTAZIONI_PREDEFINITE),
  };
}

function prossimoId(db, prefisso) {
  const anno = String(new Date().getFullYear());
  const k = prefisso + anno;
  db.seq[k] = (db.seq[k] || 0) + 1;
  return prefisso + "-" + anno + "-" + String(db.seq[k]).padStart(4, "0");
}

/* Alcune prenotazioni e ordini di esempio per oggi e domani, così la mappa
   della dimostrazione mostra posti occupati. Si riconoscono dall'origine. */
const NOMI_ESEMPIO = [
  ["Giulia", "Esposito"], ["Marco", "Ricci"], ["Sara", "Colombo"], ["Luca", "Romano"],
  ["Elena", "Greco"], ["Paolo", "Bruno"], ["Chiara", "Gallo"], ["Davide", "Conti"],
  ["Francesca", "Costa"], ["Andrea", "Fontana"], ["Valentina", "Moretti"], ["Simone", "Barbieri"],
];

function semina(db) {
  const oggi = isoData(new Date());
  const giorni = [oggi, aggiungiGiorni(oggi, 1), aggiungiGiorni(oggi, 2)];
  const { layout, menu, impostazioni } = configurazione(db);
  let cambiato = false;
  giorni.forEach((giorno, gi) => {
    if (db.seminati.indexOf(giorno) >= 0) return;
    db.seminati.push(giorno);
    cambiato = true;
    let seme = 0;
    for (const c of giorno) seme = (seme * 31 + c.charCodeAt(0)) >>> 0;
    const caso = () => ((seme = (seme * 1103515245 + 12345) >>> 0) / 4294967296);
    const quanti = [11, 7, 4][gi];
    const scelti = layout.filter((p) => p.attivo).slice().sort(() => caso() - 0.5).slice(0, quanti);
    scelti.forEach((p, i) => {
      const r = caso();
      const fascia = r < 0.6 ? "giornata" : r < 0.8 ? "mattina" : "pomeriggio";
      const [nome, cognome] = NOMI_ESEMPIO[(i + gi * 3) % NOMI_ESEMPIO.length];
      const pren = {
        id: prossimoId(db, "P"),
        ricevuta: new Date(Date.now() - (i + 1) * 3600000 * (gi + 1)).toISOString(),
        stato: gi === 0 && i < 4 ? "Arrivato" : "Confermata",
        pagato: gi === 0 && i < 3,
        data: giorno, fascia, posto: p.id, tipo: p.tipo,
        prezzo: prezzoPosto(p, fascia, impostazioni),
        nome, cognome,
        email: nome.toLowerCase() + "." + cognome.toLowerCase() + "@example.com",
        telefono: "+39 333 " + String(1000000 + Math.floor(caso() * 8999999)),
        persone: Math.min(TIPI[p.tipo].persone, 1 + Math.floor(caso() * TIPI[p.tipo].persone)),
        note: "", origine: "esempio",
      };
      db.prenotazioni.push(pren);
      if (gi === 0 && i < 4) {
        const voci = menu.filter((m) => m.attivo).sort(() => caso() - 0.5).slice(0, 1 + (i % 3))
          .map((m) => ({ id: m.id, nome: m.nome, qta: 1 + (i % 2), prezzo: m.prezzo }));
        db.ordini.push({
          id: prossimoId(db, "O"),
          ricevuto: new Date(Date.now() - (i * 7 + 2) * 60000).toISOString(),
          stato: ["Nuovo", "Nuovo", "In preparazione", "Consegnato"][i],
          prenotazione: pren.id, posto: p.id, data: giorno,
          cliente: nome + " " + cognome, telefono: pren.telefono,
          articoli: voci, totale: voci.reduce((s, v) => s + v.qta * v.prezzo, 0),
          consegna: "Appena possibile", note: i === 1 ? "Senza ghiaccio, grazie" : "",
        });
      }
    });
  });
  if (cambiato) salva(db);
}

function attesa(ms) { return new Promise((r) => setTimeout(r, ms)); }

function errore(messaggio, codice) { return Promise.reject(new ErroreApi(messaggio, codice)); }

async function demo(d) {
  await attesa(180 + Math.random() * 220);
  const db = carica();
  semina(db);
  const conf = configurazione(db);
  const azione = d.action;

  if (azione === "config") return { ok: true, demo: true, ...conf };

  if (azione === "disponibilita") {
    const occupati = db.prenotazioni
      .filter((p) => p.data === d.data && p.stato !== "Annullata")
      .map((p) => ({ posto: p.posto, fascia: p.fascia }));
    return { ok: true, data: d.data, occupati };
  }

  if (azione === "prenota" || azione === "prenotaAdmin") {
    const admin = azione === "prenotaAdmin";
    if (d.sito_web) return { ok: true, id: "—" };
    const problema = validaPrenotazione(d, conf, admin);
    if (problema) return errore(problema, "invalid");
    const posto = conf.layout.find((p) => p.id === d.posto);
    const conflitto = db.prenotazioni.some((p) => p.data === d.data && p.posto === d.posto && p.stato !== "Annullata" && fasceInConflitto(p.fascia, d.fascia));
    if (conflitto) return errore("Il posto " + d.posto + " è appena stato prenotato da qualcun altro per questa fascia. Scegline un altro.", "occupato");
    const pren = {
      id: prossimoId(db, "P"),
      ricevuta: new Date().toISOString(),
      stato: "Confermata",
      pagato: false,
      data: d.data, fascia: d.fascia, posto: posto.id, tipo: posto.tipo,
      prezzo: prezzoPosto(posto, d.fascia, conf.impostazioni),
      nome: String(d.nome || "").trim(), cognome: String(d.cognome || "").trim(),
      email: String(d.email || "").trim(), telefono: String(d.telefono || "").trim(),
      persone: Math.max(1, Math.min(TIPI[posto.tipo].persone + 2, parseInt(d.persone, 10) || 1)),
      note: String(d.note || "").trim().slice(0, 500),
      origine: admin ? "cassa" : String(d.origine || "").slice(0, 300),
    };
    db.prenotazioni.push(pren);
    salva(db);
    return { ok: true, id: pren.id, prenotazione: pren, demo: true };
  }

  if (azione === "cerca") {
    const pren = trovaPrenotazione(db, d.id, d.email);
    if (!pren) return errore("Non troviamo una prenotazione con questo codice ed email. Controlla di averli scritti come nella conferma.", "not_found");
    return { ok: true, prenotazione: pren, ordini: db.ordini.filter((o) => o.prenotazione === pren.id) };
  }

  if (azione === "annulla") {
    const pren = trovaPrenotazione(db, d.id, d.email);
    if (!pren) return errore("Prenotazione non trovata.", "not_found");
    if (pren.stato === "Annullata") return { ok: true, prenotazione: pren };
    const motivo = nonAnnullabile(pren, conf.impostazioni);
    if (motivo) return errore(motivo, "troppo_tardi");
    pren.stato = "Annullata";
    salva(db);
    return { ok: true, prenotazione: pren };
  }

  if (azione === "ordina") {
    if (!conf.impostazioni.ordiniAttivi) return errore("Gli ordini dal sito sono sospesi in questo momento. Chiedi al personale.", "chiuso");
    const pren = trovaPrenotazione(db, d.prenotazione, d.email);
    if (!pren) return errore("Prenotazione non trovata: controlla codice ed email.", "not_found");
    if (pren.stato === "Annullata") return errore("Questa prenotazione è annullata.", "invalid");
    if (pren.data < isoData(new Date())) return errore("Si può ordinare solo per il giorno della prenotazione.", "invalid");
    const r = calcolaOrdine(d.articoli, conf.menu);
    if (r.errore) return errore(r.errore, "invalid");
    const consegna = /^\d{1,2}:\d{2}$/.test(String(d.consegna || "")) ? d.consegna : "Appena possibile";
    const ordine = {
      id: prossimoId(db, "O"),
      ricevuto: new Date().toISOString(),
      stato: "Nuovo",
      prenotazione: pren.id, posto: pren.posto, data: pren.data,
      cliente: pren.nome + " " + pren.cognome, telefono: pren.telefono,
      articoli: r.voci, totale: r.totale, consegna,
      note: String(d.note || "").trim().slice(0, 300),
    };
    db.ordini.push(ordine);
    salva(db);
    return { ok: true, id: ordine.id, ordine, demo: true };
  }

  /* ------------------------------------------------- Azioni dell'area riservata */
  if (azione === "elenco") {
    return { ok: true, prenotazioni: db.prenotazioni.slice(), ordini: db.ordini.slice(), ...conf, demo: true };
  }
  if (azione === "statoPrenotazione") {
    const p = db.prenotazioni.find((x) => x.id === d.id);
    if (!p) return errore("Prenotazione non trovata.", "not_found");
    if (d.stato !== undefined) {
      if (STATI_PRENOTAZIONE.indexOf(d.stato) < 0) return errore("Stato non valido.", "invalid");
      p.stato = d.stato;
    }
    if (d.pagato !== undefined) p.pagato = d.pagato === true;
    salva(db);
    return { ok: true, prenotazione: p };
  }
  if (azione === "statoOrdine") {
    const o = db.ordini.find((x) => x.id === d.id);
    if (!o) return errore("Ordine non trovato.", "not_found");
    if (STATI_ORDINE.indexOf(d.stato) < 0) return errore("Stato non valido.", "invalid");
    o.stato = d.stato;
    salva(db);
    return { ok: true, ordine: o };
  }
  if (azione === "salva") {
    if (d.chiave === "layout") db.config.layout = normalizzaLayout(d.valore);
    else if (d.chiave === "menu") db.config.menu = normalizzaMenu(d.valore);
    else if (d.chiave === "impostazioni") db.config.impostazioni = normalizzaImpostazioni(d.valore);
    else return errore("Cosa salvare?", "invalid");
    salva(db);
    return { ok: true, ...configurazione(db) };
  }
  return errore("Azione sconosciuta.", "unknown_action");
}

function trovaPrenotazione(db, id, email) {
  const i = String(id || "").trim().toUpperCase();
  const e = String(email || "").trim().toLowerCase();
  return db.prenotazioni.find((p) => p.id.toUpperCase() === i && String(p.email).toLowerCase() === e) || null;
}

/* ------------------------------------------- Regole uguali a quelle di Code.gs */

export function validaPrenotazione(d, conf, admin) {
  const oggi = isoData(new Date());
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(d.data || ""))) return "La data non è valida.";
  if (d.data < oggi) return "La data è già passata.";
  if (!admin && d.data > aggiungiGiorni(oggi, conf.impostazioni.giorniAnticipo)) {
    return "Si può prenotare al massimo " + conf.impostazioni.giorniAnticipo + " giorni prima.";
  }
  if (!FASCE[d.fascia]) return "Scegli giornata intera, mattina o pomeriggio.";
  if (!admin && fascePrenotabili(d.data, conf.impostazioni).indexOf(d.fascia) < 0) return "Questa fascia oraria è già terminata.";
  const posto = conf.layout.find((p) => p.id === d.posto);
  if (!posto || !posto.attivo) return "Il posto scelto non esiste o non è disponibile.";
  if (!String(d.nome || "").trim()) return "Manca il nome.";
  if (!admin) {
    if (!String(d.cognome || "").trim()) return "Manca il cognome.";
    if (!emailValida(d.email)) return "L'email non è valida.";
    if (String(d.telefono || "").replace(/\D/g, "").length < 6) return "Il telefono non è valido.";
    if (d.privacy !== true) return "Manca il consenso al trattamento dei dati.";
  }
  return "";
}

export function nonAnnullabile(pren, imp) {
  const inizio = orariFascia(pren.fascia, imp)[0];
  const limite = new Date(pren.data + "T00:00:00");
  limite.setMinutes(inizio - Math.round((Number(imp.annullaFinoA) || 0) * 60));
  if (new Date() > limite) {
    return "Non è più possibile annullare online (al più tardi " + (imp.annullaFinoA || 0) + " ore prima dell'inizio). Chiama la piscina.";
  }
  return "";
}

export function calcolaOrdine(articoli, menu) {
  if (!Array.isArray(articoli) || !articoli.length) return { errore: "Il carrello è vuoto." };
  const voci = [];
  for (const a of articoli) {
    const m = menu.find((x) => x.id === a.id);
    const qta = Math.max(0, Math.min(20, parseInt(a.qta, 10) || 0));
    if (!qta) continue;
    if (!m || !m.attivo) return { errore: "Un prodotto non è più disponibile: aggiorna il carrello." };
    voci.push({ id: m.id, nome: m.nome, qta, prezzo: m.prezzo });
  }
  if (!voci.length) return { errore: "Il carrello è vuoto." };
  const totale = Math.round(voci.reduce((s, v) => s + v.qta * v.prezzo, 0) * 100) / 100;
  return { voci, totale };
}

export { minuti };
