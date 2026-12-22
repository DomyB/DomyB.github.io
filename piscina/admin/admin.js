/* =============================================================================
   Area riservata della piscina.
   - Giornata: la mappa 3D con i posti occupati, gli arrivi e le prenotazioni
     prese alla cassa.
   - Prenotazioni: l'archivio, con stato, pagato, ricerca ed esportazione CSV.
   - Ordini: la bacheca del bar in tempo reale (con avviso sonoro).
   - Disposizione: l'editor 3D dei posti.
   - Menu e Impostazioni.
   Parla con lo script di Google tramite js/api.js (o con la demo nel browser).
   ============================================================================= */
import * as C from "../js/core.js";
import { chiama, DEMO, azzeraDemo } from "../js/api.js";
import { ancoreInterne } from "../js/ancore.js";

ancoreInterne();

const cfg = window.PISCINA_CONFIG || {};
const $ = (id) => document.getElementById(id);
const $$ = (sel, radice = document) => Array.from(radice.querySelectorAll(sel));
const SCHEDE = ["oggi", "prenotazioni", "ordini", "disposizione", "menu", "impostazioni"];
const K_CHIAVE = "piscina-admin-chiave";
const K_MESSAGGIO = "piscina-admin-messaggio";
const K_SUONO = "piscina-admin-suono";
const ORDINE_FASCE = { giornata: 0, mattina: 1, pomeriggio: 2 };
const oggiIso = () => C.isoData(new Date());

const S = {
  chiave: "",
  dati: null,
  firma: "",
  scheda: "oggi",
  oggi: { data: oggiIso(), sel: null, cerca: "", fascia: null },
  pr: { periodo: "future", data: oggiIso(), stato: "", q: "", tutte: false },
  or: { data: oggiIso(), suono: true, appena: new Set() },
  ed: { bozza: [], salvato: "[]", storia: [], sel: null, unione: null, t: 0, pianta: false },
  menu: { bozza: [], salvato: "[]" },
  imp: { salvato: "" },
  scena: null,
  scenaStato: "no",
  scenaPronta: false,
  inserendo: null,
  visti: null,
  timer: 0,
  occupato: false,
  ultimo: null,
};

/* ================================================================ Utilità */

function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}
const clona = (x) => JSON.parse(JSON.stringify(x));
const norm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const nomeCompleto = (p) => [p.nome, p.cognome].filter(Boolean).join(" ") || "Senza nome";
const telefonoLink = (t) => String(t || "").replace(/[^\d+]/g, "");
const confrontaCodici = (a, b) => String(a).localeCompare(String(b), "it", { numeric: true });
const maiuscola = (s) => s.charAt(0).toUpperCase() + s.slice(1);

function cercabile(p) {
  return norm([p.id, p.posto, p.nome, p.cognome, p.email, p.telefono, p.note].join(" "));
}

function oraDi(iso) {
  const d = new Date(iso);
  if (isNaN(d)) return "";
  return d.toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" });
}

function daQuanto(iso) {
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (!isFinite(m)) return "";
  if (m < 1) return "adesso";
  if (m < 60) return "da " + m + " min";
  const h = Math.floor(m / 60);
  if (h < 24) return "da " + h + " h" + (m % 60 ? " " + (m % 60) + " min" : "");
  return "";
}

function etichettaGiorno(d) {
  const o = oggiIso();
  const base = maiuscola(C.dataLunga(d));
  if (d === o) return "Oggi · " + base;
  if (d === C.aggiungiGiorni(o, 1)) return "Domani · " + base;
  if (d === C.aggiungiGiorni(o, -1)) return "Ieri · " + base;
  return base;
}

function orariTesto(fascia) {
  const [a, b] = C.orariFascia(fascia, S.dati.impostazioni);
  return C.ora(a) + "–" + C.ora(b);
}

function plurale(n, uno, tanti) { return n + " " + (n === 1 ? uno : tanti); }

let tNotifica = 0;
function notifica(testo, tipo = "") {
  const n = $("notifica");
  n.textContent = testo;
  n.dataset.tipo = tipo;
  n.hidden = false;
  n.style.animation = "none";
  void n.offsetHeight;
  n.style.animation = "";
  clearTimeout(tNotifica);
  tNotifica = setTimeout(() => { n.hidden = true; }, tipo === "errore" ? 7000 : 3800);
}

/* ============================================================ Archivio */

async function api(azione, dati = {}) {
  try {
    return await chiama(azione, Object.assign({ token: S.chiave }, dati));
  } catch (e) {
    if (e.codice === "unauthorized" && !DEMO) esci(e.message);
    throw e;
  }
}

function normPren(p) {
  return Object.assign({}, p, {
    stato: C.STATI_PRENOTAZIONE.indexOf(p.stato) >= 0 ? p.stato : "Confermata",
    pagato: p.pagato === true || p.pagato === "Sì",
    fascia: C.FASCE[p.fascia] ? p.fascia : "giornata",
    persone: Number(p.persone) || 1,
    prezzo: Number(p.prezzo) || 0,
    nome: p.nome || "", cognome: p.cognome || "", email: p.email || "",
    telefono: p.telefono || "", note: p.note || "", origine: p.origine || "",
  });
}

function normOrd(o) {
  return Object.assign({}, o, {
    stato: C.STATI_ORDINE.indexOf(o.stato) >= 0 ? o.stato : "Nuovo",
    articoli: Array.isArray(o.articoli) ? o.articoli : [],
    totale: Number(o.totale) || 0,
    consegna: o.consegna || "Appena possibile",
    note: o.note || "", cliente: o.cliente || "",
  });
}

function applica(r, primo = false) {
  S.ultimo = new Date();
  scriviAggiornato();
  const firma = JSON.stringify([r.prenotazioni, r.ordini, r.layout, r.menu, r.impostazioni]);
  if (!primo && firma === S.firma) return;
  S.firma = firma;
  const layoutPrima = S.dati ? JSON.stringify(S.dati.layout) : "";
  S.dati = {
    prenotazioni: (r.prenotazioni || []).map(normPren),
    ordini: (r.ordini || []).map(normOrd),
    layout: C.normalizzaLayout(r.layout),
    menu: C.normalizzaMenu(r.menu),
    impostazioni: C.normalizzaImpostazioni(r.impostazioni),
  };

  /* Ordini arrivati dall'ultimo aggiornamento. */
  if (S.visti) {
    const nuovi = S.dati.ordini.filter((o) => !S.visti.has(o.id) && o.stato === "Nuovo");
    if (nuovi.length) {
      nuovi.forEach((o) => S.or.appena.add(o.id));
      suona();
      notifica(nuovi.length === 1 ? "Nuovo ordine dal posto " + nuovi[0].posto + " · " + nuovi[0].cliente : nuovi.length + " nuovi ordini", "ordine");
    }
  }
  S.visti = new Set(S.dati.ordini.map((o) => o.id));

  if (primo || !edModificato()) caricaBozzaLayout();
  if (primo || !menuModificato()) caricaBozzaMenu();
  if (primo || !impModificate()) riempiImpostazioni(S.dati.impostazioni);
  if (S.scena) S.scena.setImpostazioni(S.dati.impostazioni);
  aggiornaBadge();
  aggiornaPuntini();
  if (primo) return;
  disegnaScheda();
  if (S.scheda === "disposizione" && layoutPrima !== JSON.stringify(S.dati.layout) && !edModificato()) sincronizzaScena();
}

function applicaConfig(r) {
  if (r.layout) S.dati.layout = C.normalizzaLayout(r.layout);
  if (r.menu) S.dati.menu = C.normalizzaMenu(r.menu);
  if (r.impostazioni) S.dati.impostazioni = C.normalizzaImpostazioni(r.impostazioni);
  if (S.scena) S.scena.setImpostazioni(S.dati.impostazioni);
}

async function aggiorna({ silenzioso = false } = {}) {
  if (S.occupato || !S.dati) return;
  S.occupato = true;
  $("aggiorna").classList.add("is-gira");
  try {
    applica(await api("elenco"));
    $("aggiornato").classList.remove("is-errore");
  } catch (e) {
    if (!silenzioso) notifica(e.message, "errore");
    $("aggiornato").textContent = "Non aggiornato · " + e.message;
    $("aggiornato").classList.add("is-errore");
  } finally {
    S.occupato = false;
    $("aggiorna").classList.remove("is-gira");
  }
}

function scriviAggiornato() {
  if (!S.ultimo) return;
  $("aggiornato").textContent = "Aggiornato alle " + S.ultimo.toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" });
}

function pianificaAggiornamento() {
  clearTimeout(S.timer);
  const ms = S.scheda === "ordini" || S.scheda === "oggi" ? 15000 : 30000;
  S.timer = setTimeout(async () => {
    if (!document.hidden) await aggiorna({ silenzioso: true });
    pianificaAggiornamento();
  }, ms);
}

/* =============================================================== Accesso */

function leggiChiave() {
  try { return sessionStorage.getItem(K_CHIAVE) || localStorage.getItem(K_CHIAVE) || ""; } catch (e) { return ""; }
}

function salvaChiave(k, ricorda) {
  try {
    sessionStorage.setItem(K_CHIAVE, k);
    if (ricorda) localStorage.setItem(K_CHIAVE, k); else localStorage.removeItem(K_CHIAVE);
  } catch (e) { /* archivio del browser non disponibile */ }
}

function esci(messaggio) {
  try {
    sessionStorage.removeItem(K_CHIAVE);
    localStorage.removeItem(K_CHIAVE);
    if (messaggio) sessionStorage.setItem(K_MESSAGGIO, messaggio);
  } catch (e) { /* ignora */ }
  S.dati = null;
  location.replace(location.pathname);
}

function mostraAccesso(messaggio) {
  $("accesso").hidden = false;
  $("caricamento").hidden = true;
  const err = $("accesso-errore");
  err.textContent = messaggio || "";
  err.hidden = !messaggio;
  setTimeout(() => $("chiave").focus(), 50);
}

$("form-accesso").addEventListener("submit", async (e) => {
  e.preventDefault();
  const k = $("chiave").value.trim();
  const err = $("accesso-errore");
  if (!k) { err.textContent = "Scrivi la chiave di accesso."; err.hidden = false; return; }
  err.hidden = true;
  $("entra").disabled = true;
  $("entra").textContent = "Controllo…";
  try {
    const r = await chiama("elenco", { token: k });
    S.chiave = k;
    salvaChiave(k, $("ricorda").checked);
    $("chiave").value = "";
    $("accesso").hidden = true;
    applica(r, true);
    mostraApp();
  } catch (x) {
    err.textContent = x.codice === "unauthorized"
      ? x.message
      : "Non riesco a contattare lo script di Google: " + x.message + " Controlla l'indirizzo in config.js e che l'app web sia pubblicata.";
    err.hidden = false;
  } finally {
    $("entra").disabled = false;
    $("entra").textContent = "Entra";
  }
});

async function entra() {
  $("caricamento").hidden = false;
  try {
    const r = await api("elenco");
    $("caricamento").hidden = true;
    applica(r, true);
    mostraApp();
  } catch (e) {
    if (e.codice === "unauthorized" && !DEMO) return;
    $("caricamento").hidden = true;
    if (DEMO) { notifica(e.message, "errore"); return; }
    mostraAccesso("Non riesco a contattare lo script di Google: " + e.message);
  }
}

function mostraApp() {
  $("a-schede").hidden = false;
  $("a-azioni").hidden = false;
  $("esci").hidden = DEMO;
  const h = location.hash.replace("#", "");
  apriScheda(SCHEDE.indexOf(h) >= 0 ? h : "oggi");
  setInterval(aggiornaTempi, 30000);
  // Un link a un'altra scheda (#ordini, #menu…) aperto mentre la pagina è già aperta.
  window.addEventListener("hashchange", () => {
    const nome = location.hash.replace("#", "");
    if (SCHEDE.indexOf(nome) >= 0 && nome !== S.scheda) apriScheda(nome);
  });
}

$("esci").addEventListener("click", () => {
  if (qualcosaModificato() && !confirm("Ci sono modifiche non salvate. Uscire lo stesso?")) return;
  S.ed.salvato = JSON.stringify(S.ed.bozza);
  esci();
});
$("aggiorna").addEventListener("click", () => aggiorna());
$("azzera").addEventListener("click", () => {
  if (!confirm("Cancellare tutte le prenotazioni, gli ordini e le modifiche fatte in questo browser e ripartire dai dati di esempio?")) return;
  azzeraDemo();
  location.reload();
});

/* ================================================================= Schede */

function apriScheda(nome) {
  if (SCHEDE.indexOf(nome) < 0) nome = "oggi";
  if (S.scheda === "disposizione" && nome !== "disposizione" && S.scena) {
    S.scena.annullaInserimento();
    mostraInserimento(null);
  }
  S.scheda = nome;
  for (const b of $$("[data-scheda]")) {
    const on = b.dataset.scheda === nome;
    b.setAttribute("aria-selected", on ? "true" : "false");
    b.tabIndex = on ? 0 : -1;
  }
  for (const s of SCHEDE) $("p-" + s).hidden = s !== nome;
  document.body.dataset.scheda = nome;
  history.replaceState(null, "", location.pathname + location.search + "#" + nome);
  nascondiFumetto();
  disegnaScheda();
  montaScena();
  pianificaAggiornamento();
}

$("a-schede").addEventListener("click", (e) => {
  const b = e.target.closest("[data-scheda]");
  if (b) apriScheda(b.dataset.scheda);
});
$("a-schede").addEventListener("keydown", (e) => {
  if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
  const i = SCHEDE.indexOf(S.scheda) + (e.key === "ArrowRight" ? 1 : -1);
  const nome = SCHEDE[(i + SCHEDE.length) % SCHEDE.length];
  apriScheda(nome);
  $("t-" + nome).focus();
});

function disegnaScheda() {
  if (!S.dati) return;
  if (S.scheda === "oggi") disegnaOggi();
  else if (S.scheda === "prenotazioni") disegnaPrenotazioni();
  else if (S.scheda === "ordini") disegnaOrdini();
  else if (S.scheda === "disposizione") disegnaEditor();
  else if (S.scheda === "menu") disegnaMenu();
  else if (S.scheda === "impostazioni") anteprimaImpostazioni();
}

function aggiornaBadge() {
  const n = S.dati.ordini.filter((o) => o.data === oggiIso() && o.stato === "Nuovo").length;
  const b = $("badge-ordini");
  b.textContent = n;
  b.hidden = !n;
  document.title = (n ? "(" + n + ") " : "") + "Area riservata · " + nomeBreve();
}

function nomeBreve() {
  const nome = String(cfg.nome || "Piscina");
  return nome.split("·")[0].trim() || nome;
}

function aggiornaPuntini() {
  $("punto-disposizione").hidden = !edModificato();
  $("punto-menu").hidden = !menuModificato();
  $("punto-impostazioni").hidden = !impModificate();
}

function qualcosaModificato() {
  return !!S.dati && (edModificato() || menuModificato() || impModificate());
}

window.addEventListener("beforeunload", (e) => {
  if (qualcosaModificato()) { e.preventDefault(); e.returnValue = ""; }
});

/* Aggiorna le scritte "da 5 min" senza ridisegnare. */
function aggiornaTempi() {
  for (const el of $$("[data-da]")) el.textContent = daQuanto(el.dataset.da);
}

/* ================================================================== Suono */

let audio = null;
function sbloccaAudio() {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === "suspended") audio.resume();
  } catch (e) { audio = null; }
}
document.addEventListener("pointerdown", sbloccaAudio, { once: true });
document.addEventListener("keydown", sbloccaAudio, { once: true });

function suona() {
  if (!S.or.suono) return;
  sbloccaAudio();
  if (!audio) return;
  const t = audio.currentTime + 0.02;
  [[0, 880], [0.16, 1175], [0.32, 1568]].forEach(([d, f]) => {
    const o = audio.createOscillator();
    const g = audio.createGain();
    o.type = "sine";
    o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t + d);
    g.gain.exponentialRampToValueAtTime(0.22, t + d + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.35);
    o.connect(g).connect(audio.destination);
    o.start(t + d);
    o.stop(t + d + 0.4);
  });
}

/* ================================================================ Scena 3D */

/* Nell'area riservata la piscina si guarda sempre in pieno giorno. */
function oraScena() { return 11.5; }

function montaScena() {
  const slot = S.scheda === "oggi" ? $("slot-oggi") : S.scheda === "disposizione" ? $("slot-editor") : null;
  if (!slot) return;
  const el = $("scena");
  if (el.parentElement !== slot) slot.prepend(el);
  if (S.scenaStato === "no") { preparaScena(); return; }
  if (S.scenaStato === "ok") sincronizzaScena();
}

async function preparaScena() {
  S.scenaStato = "carica";
  try {
    const { ScenaPiscina } = await import("../js/scene.js");
    const s = new ScenaPiscina($("scena"), {
      modalita: S.scheda === "disposizione" ? "editor" : "admin",
      impostazioni: S.dati.impostazioni,
    });
    S.scena = s;
    S.scenaStato = "ok";
    s.setOra(oraScena(S.oggi.data), S.oggi.data);
    s.on("visibile", () => $("attesa").classList.add("is-via"));
    s.on("pronta", () => {
      S.scenaPronta = true;
      if (S.scheda === "disposizione" && !S.ed.pianta) { S.ed.pianta = true; s.vista("pianta"); }
    });
    setTimeout(() => $("attesa").classList.add("is-via"), 6000);
    s.on("seleziona", ({ id }) => (S.scheda === "disposizione" ? edSeleziona(id) : oggiSeleziona(id, false)));
    s.on("clicVuoto", () => (S.scheda === "disposizione" ? edSeleziona(null) : oggiSeleziona(null, false)));
    s.on("sopra", mostraFumetto);
    s.on("vista", ({ modo }) => {
      for (const b of $$("[data-viste] button")) b.classList.toggle("is-on", b.dataset.vista === modo);
    });
    s.on("trascina", edCoordinate);
    s.on("modifica", ({ id, x, z, rot }) => edCambia(() => {
      const p = edTrova(id);
      if (p) { p.x = x; p.z = z; p.rot = rot; }
    }, null, { scena: false }));
    s.on("inserisci", edInserisci);
    s.on("inserimentoAnnullato", () => mostraInserimento(null));
    sincronizzaScena();
  } catch (err) {
    console.error(err);
    S.scenaStato = "errore";
    $("attesa").hidden = true;
    for (const slot of [$("slot-oggi"), $("slot-editor")]) {
      $$(".hud", slot).forEach((h) => { h.hidden = true; });
      if (!slot.querySelector(".a-senza3d:not([hidden])")) {
        const m = $$(".a-senza3d")[0].cloneNode(true);
        m.hidden = false;
        slot.appendChild(m);
      }
    }
    $$("[data-aggiungi]").forEach((b) => { b.disabled = true; });
  }
}

function sincronizzaScena() {
  const s = S.scena;
  if (!s || !S.dati) return;
  if (S.scheda === "disposizione") {
    s.setModalita("editor");
    s.setLayout(S.ed.bozza);
    s.setStati({});
    s.seleziona(S.ed.sel);
    if (S.scenaPronta && !S.ed.pianta) { S.ed.pianta = true; s.vista("pianta"); }
  } else if (S.scheda === "oggi") {
    s.setModalita("admin");
    s.setLayout(S.dati.layout);
    s.setStati(statiGiorno(S.oggi.data));
    s.seleziona(S.oggi.sel);
    s.setOra(oraScena(S.oggi.data), S.oggi.data);
  }
}

for (const gruppo of $$("[data-viste]")) {
  gruppo.addEventListener("click", (e) => {
    const b = e.target.closest("[data-vista]");
    if (b && S.scena) S.scena.vista(b.dataset.vista);
  });
}

function mostraFumetto({ id, x, y }) {
  const f = $("fumetto");
  if (!id || !S.dati || (S.scheda !== "oggi" && S.scheda !== "disposizione")) { f.hidden = true; return; }
  let html = "";
  if (S.scheda === "disposizione") {
    const p = edTrova(id);
    if (!p) { f.hidden = true; return; }
    const pr = C.problemiPosto(p, S.ed.bozza);
    html = "<strong>" + esc(p.id) + "</strong> · " + esc(C.TIPI[p.tipo].breve) + " · " + C.euro(p.prezzo)
      + (p.attivo ? "" : "<br><span class=\"f-muto\">Non prenotabile dal sito</span>")
      + (pr.length ? "<br><span class=\"f-avviso\">⚠ " + esc(maiuscola(pr.join(", "))) + "</span>" : "");
  } else {
    const p = S.dati.layout.find((q) => q.id === id);
    if (!p) { f.hidden = true; return; }
    const pren = prenotazioniDel(S.oggi.data).filter((q) => q.posto === id)
      .sort((a, b) => ORDINE_FASCE[a.fascia] - ORDINE_FASCE[b.fascia]);
    html = "<strong>" + esc(id) + "</strong> · " + esc(C.TIPI[p.tipo].breve)
      + (pren.length
        ? pren.map((q) => "<br><span class=\"f-fascia\">" + esc(C.FASCE[q.fascia].breve) + "</span> " + esc(nomeCompleto(q))
          + " · " + q.persone + " pers." + (q.stato === "Arrivato" ? " · ✓" : "")).join("")
        : "<br><span class=\"f-muto\">" + (p.attivo ? "Libero tutto il giorno" : "Non prenotabile dal sito") + "</span>");
  }
  f.innerHTML = html;
  f.hidden = false;
  if (!x && !y) {
    const pin = document.querySelector('.scena-pin[data-id="' + CSS.escape(id) + '"]');
    if (!pin) { f.hidden = true; return; }
    const r = pin.getBoundingClientRect();
    x = r.left; y = r.top;
  }
  const w = f.offsetWidth, h = f.offsetHeight;
  f.style.left = Math.min(window.innerWidth - w - 10, x + 16) + "px";
  f.style.top = Math.min(window.innerHeight - h - 10, y + 16) + "px";
}

function nascondiFumetto() { $("fumetto").hidden = true; }

/* ============================================================== Giornata */

function prenotazioniDel(data) {
  return S.dati.prenotazioni.filter((p) => p.data === data && p.stato !== "Annullata");
}

function statiGiorno(data) {
  const per = {};
  for (const p of prenotazioniDel(data)) (per[p.posto] = per[p.posto] || new Set()).add(p.fascia);
  const st = {};
  for (const id of Object.keys(per)) {
    const f = per[id];
    st[id] = f.has("giornata") || (f.has("mattina") && f.has("pomeriggio")) ? "occupato" : "parziale";
  }
  return st;
}

function disegnaOggi() {
  const d = S.oggi.data;
  $("o-data").value = d;
  $("o-data-txt").textContent = etichettaGiorno(d);
  $("o-oggi").hidden = d === oggiIso();
  disegnaKpi();
  disegnaArrivi();
  disegnaPostoOggi();
  if (S.scena && S.scheda === "oggi") {
    S.scena.setLayout(S.dati.layout);
    S.scena.setStati(statiGiorno(d));
    S.scena.seleziona(S.oggi.sel);
  }
}

function kpi(titolo, valore, nota, extra = "") {
  return "<div class=\"a-kpi__voce\"" + extra + "><span>" + titolo + "</span><strong>" + valore + "</strong><small>" + nota + "</small></div>";
}

function disegnaKpi() {
  const d = S.oggi.data;
  const pren = prenotazioniDel(d);
  const attivi = S.dati.layout.filter((p) => p.attivo).length;
  const occupati = new Set(pren.map((p) => p.posto)).size;
  const persone = pren.reduce((s, p) => s + p.persone, 0);
  const arrivati = pren.filter((p) => p.stato === "Arrivato").reduce((s, p) => s + p.persone, 0);
  const incasso = pren.reduce((s, p) => s + p.prezzo, 0);
  const daIncassare = pren.filter((p) => !p.pagato).reduce((s, p) => s + p.prezzo, 0);
  const ordini = S.dati.ordini.filter((o) => o.data === d && o.stato !== "Annullato");
  const daFare = ordini.filter((o) => o.stato === "Nuovo" || o.stato === "In preparazione").length;
  const bar = ordini.reduce((s, o) => s + o.totale, 0);
  const perc = attivi ? Math.round((occupati / attivi) * 100) : 0;
  $("kpi").innerHTML = [
    kpi("Posti prenotati", occupati + "<em>/" + attivi + "</em>", "<i class=\"a-barretta\"><b style=\"width:" + perc + "%\"></b></i>" + perc + "% della piscina"),
    kpi("Persone attese", persone, arrivati ? arrivati + " già arrivate" : "nessuno è ancora arrivato"),
    kpi("Incasso posti", C.euro(incasso), daIncassare ? C.euro(daIncassare) + " da incassare" : "tutto incassato"),
    "<button type=\"button\" class=\"a-kpi__voce a-kpi__voce--link\" id=\"kpi-bar\"><span>Bar</span><strong>" + C.euro(bar) + "</strong><small>"
      + plurale(ordini.length, "ordine", "ordini") + (daFare ? " · <b>" + daFare + " da preparare</b>" : "") + "</small></button>",
  ].join("");
  $("kpi-bar").addEventListener("click", () => { S.or.data = d; apriScheda("ordini"); });
}

function disegnaArrivi() {
  const d = S.oggi.data;
  const q = norm(S.oggi.cerca);
  const tutte = S.dati.prenotazioni.filter((p) => p.data === d);
  const vive = tutte.filter((p) => p.stato !== "Annullata");
  const annullate = tutte.length - vive.length;
  const persone = vive.reduce((s, p) => s + p.persone, 0);
  const lista = vive.filter((p) => !q || cercabile(p).indexOf(q) >= 0).sort((a, b) =>
    (a.stato === "Arrivato") - (b.stato === "Arrivato") || confrontaCodici(a.posto, b.posto) || ORDINE_FASCE[a.fascia] - ORDINE_FASCE[b.fascia]);
  $("o-arrivi-txt").textContent = vive.length
    ? plurale(vive.length, "prenotazione", "prenotazioni") + " · " + plurale(persone, "persona", "persone") + (annullate ? " · " + plurale(annullate, "annullata", "annullate") : "")
    : "Nessuna prenotazione per questo giorno.";
  $("o-elenco").innerHTML = lista.map(rigaArrivo).join("") || (q ? "<p class=\"a-vuoto\">Nessun risultato.</p>" : "");
}

function rigaArrivo(p) {
  const arr = p.stato === "Arrivato";
  return "<article class=\"a-arrivo" + (arr ? " is-arrivato" : "") + "\" data-pren=\"" + esc(p.id) + "\">"
    + "<button class=\"a-sigla a-sigla--piccola\" type=\"button\" data-vai-posto=\"" + esc(p.posto) + "\" title=\"Mostra sulla mappa\">" + esc(p.posto) + "</button>"
    + "<div class=\"a-arrivo__testo\"><strong>" + esc(nomeCompleto(p)) + "</strong>"
    + "<span>" + esc(C.FASCE[p.fascia].breve) + " · " + p.persone + " pers. · " + C.euro(p.prezzo) + (p.origine === "cassa" ? " · cassa" : "") + "</span>"
    + (p.telefono ? "<a href=\"tel:" + esc(telefonoLink(p.telefono)) + "\">" + esc(p.telefono) + "</a>" : "")
    + (p.note ? "<em>“" + esc(p.note) + "”</em>" : "")
    + "</div>"
    + bottoniPren(p)
    + "</article>";
}

function bottoniPren(p) {
  const arr = p.stato === "Arrivato";
  return "<div class=\"a-spunte\">"
    + "<button type=\"button\" class=\"a-spunta" + (arr ? " is-on" : "") + "\" data-azione=\"arrivato\" aria-pressed=\"" + arr + "\" title=\"" + (arr ? "Segna come non arrivato" : "Segna come arrivato") + "\">"
    + "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M5 12.5l4.5 4.5L19 7.5\"/></svg><span>Arrivato</span></button>"
    + "<button type=\"button\" class=\"a-spunta a-spunta--euro" + (p.pagato ? " is-on" : "") + "\" data-azione=\"pagato\" aria-pressed=\"" + p.pagato + "\" title=\"" + (p.pagato ? "Segna come da pagare" : "Segna come pagato") + "\">"
    + "<b aria-hidden=\"true\">€</b><span>" + (p.pagato ? "Pagato" : "Da pagare") + "</span></button>"
    + "</div>";
}

function oggiSeleziona(id, vola = true) {
  if (id !== S.oggi.sel) {
    S.oggi.fascia = null;
    $("o-form").reset();
    $("o-f-errore").hidden = true;
  }
  S.oggi.sel = id && S.dati.layout.some((p) => p.id === id) ? id : null;
  if (S.scena && S.scheda === "oggi") S.scena.seleziona(S.oggi.sel, { vola });
  disegnaPostoOggi();
  if (S.oggi.sel && window.matchMedia("(max-width: 1000px)").matches) {
    $("o-lato").scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function disegnaPostoOggi() {
  const id = S.oggi.sel;
  const p = id && S.dati.layout.find((x) => x.id === id);
  $("o-posto").hidden = !p;
  $("o-arrivi").hidden = !!p;
  if (!p) return;
  const d = S.oggi.data;
  const imp = S.dati.impostazioni;
  $("o-sigla").textContent = p.id;
  $("o-sigla").dataset.fila = p.fila;
  $("o-titolo").textContent = C.TIPI[p.tipo].nome;
  $("o-sottotitolo").textContent = [C.NOMI_FILE[p.fila] || "Fila " + p.fila, C.euro(p.prezzo) + " la giornata", p.attivo ? "" : "non prenotabile"].filter(Boolean).join(" · ");

  const pren = prenotazioniDel(d).filter((x) => x.posto === id);
  const g = pren.find((x) => x.fascia === "giornata");
  let html = "";
  if (g) html = cartaPren(g);
  else {
    for (const f of ["mattina", "pomeriggio"]) {
      const b = pren.find((x) => x.fascia === f);
      html += b ? cartaPren(b) : "<div class=\"a-libera\"><span>" + C.FASCE[f].nome + " <small>" + orariTesto(f) + "</small></span><b>Libera</b></div>";
    }
  }
  $("o-fasce").innerHTML = html;

  const libere = ["giornata", "mattina", "pomeriggio"].filter((f) => !pren.some((x) => C.fasceInConflitto(x.fascia, f)));
  const prenotabile = libere.length && d >= oggiIso() && p.attivo;
  $("o-form").hidden = !prenotabile;
  if (prenotabile) {
    if (libere.indexOf(S.oggi.fascia) < 0) S.oggi.fascia = libere[0];
    $("o-f-fasce").innerHTML = libere.map((f) => "<button type=\"button\" role=\"radio\" aria-checked=\"" + (f === S.oggi.fascia) + "\" data-fascia=\"" + f + "\">"
      + C.FASCE[f].breve + "<small>" + C.euro(C.prezzoPosto(p, f, imp)) + "</small></button>").join("");
    const max = C.TIPI[p.tipo].persone + 2;
    $("o-f-persone").max = max;
    if (Number($("o-f-persone").value) > max) $("o-f-persone").value = C.TIPI[p.tipo].persone;
    $("o-f-invia").textContent = "Prenota " + p.id + " · " + C.euro(C.prezzoPosto(p, S.oggi.fascia, imp));
  }

  const ord = S.dati.ordini.filter((o) => o.posto === id && o.data === d);
  $("o-ordini-posto").innerHTML = ord.length
    ? "<h3>Ordini al posto</h3>" + ord.map((o) => "<div class=\"a-mini-ordine\"><span><b>" + oraDi(o.ricevuto) + "</b> " + esc(riassuntoArticoli(o)) + "</span>"
      + "<span class=\"etichetta-stato\" data-s=\"" + esc(o.stato) + "\">" + esc(o.stato) + "</span></div>").join("")
    : "";
}

function cartaPren(b) {
  return "<article class=\"a-pren\" data-pren=\"" + esc(b.id) + "\">"
    + "<div class=\"a-pren__testa\"><span>" + C.FASCE[b.fascia].nome + " <small>" + orariTesto(b.fascia) + "</small></span>"
    + "<code>" + esc(b.id) + "</code></div>"
    + "<strong class=\"a-pren__nome\">" + esc(nomeCompleto(b)) + "</strong>"
    + "<p class=\"a-pren__info\">" + plurale(b.persone, "persona", "persone") + " · " + C.euro(b.prezzo) + (b.origine === "cassa" ? " · presa alla cassa" : " · dal sito") + "</p>"
    + "<p class=\"a-contatti\">"
    + (b.telefono ? "<a href=\"tel:" + esc(telefonoLink(b.telefono)) + "\">" + esc(b.telefono) + "</a>" : "")
    + (b.email ? "<a href=\"mailto:" + esc(b.email) + "\">" + esc(b.email) + "</a>" : "")
    + "</p>"
    + (b.note ? "<p class=\"a-nota\">“" + esc(b.note) + "”</p>" : "")
    + "<div class=\"a-pren__azioni\">" + bottoniPren(b)
    + "<button type=\"button\" class=\"btn btn--testo btn--small a-annulla\" data-azione=\"annulla\">Annulla prenotazione</button></div>"
    + "</article>";
}

function riassuntoArticoli(o) {
  return o.articoli.map((a) => a.qta + "× " + a.nome).join(", ");
}

/* Bottoni "Arrivato", "Pagato", "Annulla" e i selettori di stato, ovunque siano. */
document.addEventListener("click", (e) => {
  const vai = e.target.closest("[data-vai-posto]");
  if (vai) { oggiSeleziona(vai.dataset.vaiPosto, true); return; }
  const b = e.target.closest("[data-azione]");
  if (!b || b.tagName === "SELECT") return;
  const riga = b.closest("[data-pren]");
  if (!riga) return;
  if (b.dataset.azione === "annulla") azionePren(riga.dataset.pren, "stato", "Annullata");
  else azionePren(riga.dataset.pren, b.dataset.azione);
});
document.addEventListener("change", (e) => {
  const sel = e.target.closest("select[data-azione=\"stato\"]");
  if (!sel) return;
  azionePren(sel.closest("[data-pren]").dataset.pren, "stato", sel.value);
});

async function azionePren(id, azione, valore) {
  const p = S.dati.prenotazioni.find((x) => x.id === id);
  if (!p) return;
  const prima = { stato: p.stato, pagato: p.pagato };
  const dati = { id };
  if (azione === "arrivato") {
    p.stato = p.stato === "Arrivato" ? "Confermata" : "Arrivato";
    dati.stato = p.stato;
  } else if (azione === "pagato") {
    p.pagato = !p.pagato;
    dati.pagato = p.pagato;
  } else if (azione === "stato") {
    if (valore === p.stato) return;
    if (valore === "Annullata" && !confirm("Annullare la prenotazione " + p.id + " di " + nomeCompleto(p) + " (" + p.posto + ", " + C.dataBreve(p.data) + ")? Il posto torna libero.")) {
      disegnaScheda();
      return;
    }
    if (prima.stato === "Annullata" && valore !== "Annullata") {
      const conflitto = S.dati.prenotazioni.some((x) => x !== p && x.data === p.data && x.posto === p.posto && x.stato !== "Annullata" && C.fasceInConflitto(x.fascia, p.fascia));
      if (conflitto) { notifica("Il posto " + p.posto + " è già stato prenotato da qualcun altro per quella fascia.", "errore"); disegnaScheda(); return; }
    }
    p.stato = valore;
    dati.stato = valore;
  } else return;
  disegnaScheda();
  try {
    const r = await api("statoPrenotazione", dati);
    if (r.prenotazione) Object.assign(p, normPren(r.prenotazione));
    if (azione === "stato" && valore === "Annullata") notifica("Prenotazione " + p.id + " annullata: il posto " + p.posto + " è di nuovo libero.");
  } catch (e) {
    Object.assign(p, prima);
    notifica(e.message, "errore");
  }
  disegnaScheda();
}

/* Barra del giorno. */
function cambiaGiornoOggi(d) {
  if (!d) return;
  S.oggi.data = d;
  S.oggi.fascia = null;
  if (S.scena && S.scheda === "oggi") S.scena.setOra(oraScena(d), d);
  disegnaOggi();
}
$$("[data-sposta]").forEach((b) => b.addEventListener("click", () => cambiaGiornoOggi(C.aggiungiGiorni(S.oggi.data, Number(b.dataset.sposta)))));
$("o-data").addEventListener("change", (e) => cambiaGiornoOggi(e.target.value));
$("o-oggi").addEventListener("click", () => cambiaGiornoOggi(oggiIso()));
$("o-cerca").addEventListener("input", (e) => { S.oggi.cerca = e.target.value; disegnaArrivi(); });
$("o-chiudi").addEventListener("click", () => oggiSeleziona(null, false));
$("o-f-fasce").addEventListener("click", (e) => {
  const b = e.target.closest("[data-fascia]");
  if (!b) return;
  S.oggi.fascia = b.dataset.fascia;
  disegnaPostoOggi();
});

$("o-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const p = S.dati.layout.find((x) => x.id === S.oggi.sel);
  if (!p) return;
  const err = $("o-f-errore");
  const mostra = (t, campo) => { err.textContent = t; err.hidden = false; if (campo) $(campo).focus(); };
  err.hidden = true;
  const nome = $("o-f-nome").value.trim();
  const email = $("o-f-email").value.trim();
  if (!nome) return mostra("Scrivi almeno il nome del cliente.", "o-f-nome");
  if (email && !C.emailValida(email)) return mostra("L'email non sembra giusta (puoi anche lasciarla vuota).", "o-f-email");
  const invia = $("o-f-invia");
  invia.disabled = true;
  invia.textContent = "Prenoto…";
  try {
    const r = await api("prenotaAdmin", {
      data: S.oggi.data, fascia: S.oggi.fascia, posto: p.id,
      nome, cognome: $("o-f-cognome").value.trim(), telefono: $("o-f-telefono").value.trim(), email,
      persone: Number($("o-f-persone").value) || 1, note: $("o-f-note").value.trim(),
    });
    let pren = r.prenotazione ? normPren(r.prenotazione) : null;
    if ($("o-f-pagato").checked && r.id) {
      try {
        const r2 = await api("statoPrenotazione", { id: r.id, pagato: true });
        if (r2.prenotazione) pren = normPren(r2.prenotazione);
      } catch (x) { notifica("Prenotato, ma non sono riuscito a segnarlo come pagato: " + x.message, "errore"); }
    }
    if (pren) S.dati.prenotazioni.push(pren);
    $("o-form").reset();
    S.oggi.fascia = null;
    notifica(p.id + " prenotato per " + nome + " · codice " + r.id, "ok");
    disegnaOggi();
    aggiorna({ silenzioso: true });
  } catch (x) {
    mostra(x.message);
    if (x.codice === "occupato") aggiorna({ silenzioso: true });
  } finally {
    invia.disabled = false;
    disegnaPostoOggi();
  }
});

/* ========================================================== Prenotazioni */

function filtraPrenotazioni() {
  const o = oggiIso();
  const { periodo, data, stato, q } = S.pr;
  let l = S.dati.prenotazioni.slice();
  if (periodo === "future") l = l.filter((p) => p.data >= o);
  else if (periodo === "oggi") l = l.filter((p) => p.data === o);
  else if (periodo === "domani") l = l.filter((p) => p.data === C.aggiungiGiorni(o, 1));
  else if (periodo === "data") l = l.filter((p) => p.data === data);
  else if (periodo === "passate") l = l.filter((p) => p.data < o);
  if (stato === "") l = l.filter((p) => p.stato !== "Annullata");
  else if (stato === "dapagare") l = l.filter((p) => p.stato !== "Annullata" && !p.pagato);
  else if (stato !== "*") l = l.filter((p) => p.stato === stato);
  if (q) { const n = norm(q); l = l.filter((p) => cercabile(p).indexOf(n) >= 0); }
  const verso = periodo === "passate" ? -1 : 1;
  l.sort((a, b) => verso * a.data.localeCompare(b.data) || confrontaCodici(a.posto, b.posto) || ORDINE_FASCE[a.fascia] - ORDINE_FASCE[b.fascia]);
  return l;
}

function disegnaPrenotazioni() {
  $("pr-data-campo").hidden = S.pr.periodo !== "data";
  $("pr-data").value = S.pr.data;
  const l = filtraPrenotazioni();
  const vive = l.filter((p) => p.stato !== "Annullata");
  const persone = vive.reduce((s, p) => s + p.persone, 0);
  const totale = vive.reduce((s, p) => s + p.prezzo, 0);
  const daPagare = vive.filter((p) => !p.pagato).reduce((s, p) => s + p.prezzo, 0);
  $("pr-sommario").innerHTML = l.length
    ? "<b>" + plurale(l.length, "prenotazione", "prenotazioni") + "</b> · " + plurale(persone, "persona", "persone") + " · " + C.euro(totale)
      + (daPagare ? " · <span class=\"a-rosso\">" + C.euro(daPagare) + " da incassare</span>" : "")
    : "";
  const MAX = 300;
  const mostra = S.pr.tutte ? l : l.slice(0, MAX);
  $("pr-righe").innerHTML = mostra.map(rigaPrenotazione).join("")
    + (l.length > mostra.length ? "<tr><td colspan=\"8\" class=\"a-altre\"><button class=\"btn btn--ghost btn--small\" type=\"button\" id=\"pr-tutte\">Mostra tutte (" + l.length + ")</button></td></tr>" : "");
  $("pr-vuoto").hidden = l.length > 0;
  $("pr-tabella").hidden = !l.length;
  const t = $("pr-tutte");
  if (t) t.addEventListener("click", () => { S.pr.tutte = true; disegnaPrenotazioni(); });
}

function rigaPrenotazione(p) {
  const annullata = p.stato === "Annullata";
  const stati = C.STATI_PRENOTAZIONE.map((s) => "<option" + (s === p.stato ? " selected" : "") + ">" + s + "</option>").join("");
  return "<tr data-pren=\"" + esc(p.id) + "\" class=\"" + (annullata ? "is-annullata" : "") + "\">"
    + "<td data-etichetta=\"Data\"><strong>" + esc(maiuscola(C.dataBreve(p.data))) + "</strong><small>" + esc(C.FASCE[p.fascia].breve) + "</small></td>"
    + "<td data-etichetta=\"Posto\"><button class=\"a-sigla a-sigla--piccola\" type=\"button\" data-apri=\"" + esc(p.data) + "|" + esc(p.posto) + "\" title=\"Mostra sulla mappa\">" + esc(p.posto) + "</button></td>"
    + "<td data-etichetta=\"Cliente\" class=\"a-cliente\"><strong>" + esc(nomeCompleto(p)) + "</strong><small>"
    + [p.telefono ? "<a href=\"tel:" + esc(telefonoLink(p.telefono)) + "\">" + esc(p.telefono) + "</a>" : "", p.email ? "<a href=\"mailto:" + esc(p.email) + "\">" + esc(p.email) + "</a>" : ""].filter(Boolean).join(" · ")
    + "</small>" + (p.note ? "<em>“" + esc(p.note) + "”</em>" : "") + "</td>"
    + "<td data-etichetta=\"Persone\" class=\"num\">" + p.persone + "</td>"
    + "<td data-etichetta=\"Prezzo\" class=\"num\">" + C.euro(p.prezzo) + "</td>"
    + "<td data-etichetta=\"Pagato\"><button type=\"button\" class=\"a-spunta a-spunta--euro a-spunta--sola" + (p.pagato ? " is-on" : "") + "\" data-azione=\"pagato\" aria-pressed=\"" + p.pagato + "\" title=\"" + (p.pagato ? "Pagato" : "Da pagare") + "\"><b aria-hidden=\"true\">€</b><span>" + (p.pagato ? "Pagato" : "Da pagare") + "</span></button></td>"
    + "<td data-etichetta=\"Stato\"><select class=\"a-stato-sel\" data-azione=\"stato\" data-s=\"" + esc(p.stato) + "\" aria-label=\"Stato della prenotazione " + esc(p.id) + "\">" + stati + "</select></td>"
    + "<td data-etichetta=\"Codice\"><code>" + esc(p.id) + "</code><small>" + (p.origine === "cassa" ? "cassa" : p.origine === "esempio" ? "esempio" : "sito") + (p.ricevuta ? " · " + esc(new Date(p.ricevuta).toLocaleDateString("it-IT", { day: "numeric", month: "short" })) + " " + oraDi(p.ricevuta) : "") + "</small></td>"
    + "</tr>";
}

$("pr-righe").addEventListener("click", (e) => {
  const b = e.target.closest("[data-apri]");
  if (!b) return;
  const [d, posto] = b.dataset.apri.split("|");
  S.oggi.data = d;
  S.oggi.sel = posto;
  apriScheda("oggi");
  if (S.scena) S.scena.seleziona(posto, { vola: true });
});
$("pr-cerca").addEventListener("input", (e) => { S.pr.q = e.target.value.trim(); S.pr.tutte = false; disegnaPrenotazioni(); });
$("pr-periodo").addEventListener("change", (e) => { S.pr.periodo = e.target.value; S.pr.tutte = false; disegnaPrenotazioni(); });
$("pr-data").addEventListener("change", (e) => { S.pr.data = e.target.value; disegnaPrenotazioni(); });
$("pr-stato").addEventListener("change", (e) => { S.pr.stato = e.target.value; S.pr.tutte = false; disegnaPrenotazioni(); });

$("pr-csv").addEventListener("click", () => {
  const l = filtraPrenotazioni();
  if (!l.length) { notifica("Nessuna prenotazione da esportare con questi filtri."); return; }
  const colonne = [
    ["Codice", "id"], ["Ricevuta", "ricevuta"], ["Stato", "stato"], ["Pagato", (p) => (p.pagato ? "Sì" : "No")],
    ["Data", "data"], ["Fascia", (p) => C.FASCE[p.fascia].nome], ["Posto", "posto"], ["Tipo", (p) => C.TIPI[p.tipo] ? C.TIPI[p.tipo].breve : p.tipo],
    ["Prezzo", (p) => String(p.prezzo).replace(".", ",")], ["Nome", "nome"], ["Cognome", "cognome"], ["Email", "email"],
    ["Telefono", "telefono"], ["Persone", "persone"], ["Note", "note"], ["Origine", "origine"],
  ];
  const cella = (v) => {
    let s = String(v == null ? "" : v);
    if (/^[=+\-@]/.test(s)) s = "'" + s;
    return /[";\n\r]/.test(s) ? "\"" + s.replace(/"/g, "\"\"") + "\"" : s;
  };
  const righe = [colonne.map((c) => c[0]).join(";")].concat(l.map((p) => colonne.map(([, k]) => cella(typeof k === "function" ? k(p) : p[k])).join(";")));
  const blob = new Blob(["\ufeff" + righe.join("\r\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "prenotazioni-piscina-" + oggiIso() + ".csv";
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
});

/* ================================================================= Ordini */

const AZIONI_ORDINE = {
  "Nuovo": [["In preparazione", "Prepara", "primario"], ["Consegnato", "Consegnato", ""], ["Annullato", "Annulla", "testo"]],
  "In preparazione": [["Consegnato", "Consegnato", "primario"], ["Nuovo", "↶", "testo", "Rimetti tra i nuovi"], ["Annullato", "Annulla", "testo"]],
  "Consegnato": [["In preparazione", "↶ Riapri", "testo", "Rimetti in preparazione"]],
  "Annullato": [["Nuovo", "Ripristina", "testo"]],
};

function disegnaOrdini() {
  const d = S.or.data;
  $("or-data").value = d;
  $("or-data-txt").textContent = etichettaGiorno(d);
  $("or-attivi").checked = S.dati.impostazioni.ordiniAttivi;
  const ord = S.dati.ordini.filter((o) => o.data === d);
  const col = { "Nuovo": [], "In preparazione": [], "Consegnato": [] };
  for (const o of ord) (col[o.stato] || col.Consegnato).push(o);
  const t = (o) => new Date(o.ricevuto).getTime() || 0;
  col.Nuovo.sort((a, b) => t(a) - t(b));
  col["In preparazione"].sort((a, b) => t(a) - t(b));
  col.Consegnato.sort((a, b) => (a.stato === "Annullato") - (b.stato === "Annullato") || t(b) - t(a));
  for (const sez of $$("[data-colonna]")) {
    const lista = col[sez.dataset.colonna];
    const vivi = lista.filter((o) => o.stato !== "Annullato").length;
    sez.querySelector(".a-conta").textContent = vivi || "";
    sez.querySelector(".a-colonna__lista").innerHTML = lista.map(cartaOrdine).join("")
      || "<p class=\"a-colonna__vuota\">" + (sez.dataset.colonna === "Nuovo" ? "Nessun ordine in attesa." : "—") + "</p>";
  }
  const vivi = ord.filter((o) => o.stato !== "Annullato");
  const annullati = ord.length - vivi.length;
  $("or-sommario").innerHTML = (ord.length
    ? "<b>" + plurale(vivi.length, "ordine", "ordini") + "</b> · " + C.euro(vivi.reduce((s, o) => s + o.totale, 0)) + (annullati ? " · " + plurale(annullati, "annullato", "annullati") : "")
    : "Nessun ordine per questo giorno.")
    + (S.dati.impostazioni.ordiniAttivi ? "" : " <span class=\"a-rosso\">· Gli ordini dal sito sono sospesi.</span>");
  S.or.appena.clear();
}

function cartaOrdine(o) {
  const azioni = (AZIONI_ORDINE[o.stato] || []).map(([s, testo, tipo, titolo]) =>
    "<button type=\"button\" class=\"btn btn--small " + (tipo === "primario" ? "btn--primary" : tipo === "testo" ? "btn--testo" : "btn--ghost") + "\" data-ordine-stato=\"" + esc(s) + "\""
    + (titolo ? " title=\"" + esc(titolo) + "\" aria-label=\"" + esc(titolo) + "\"" : "") + ">" + testo + "</button>").join("");
  const subito = o.consegna === "Appena possibile";
  const p = S.dati.layout.find((x) => x.id === o.posto);
  return "<article class=\"a-ordine" + (S.or.appena.has(o.id) ? " is-appena" : "") + "\" data-ordine=\"" + esc(o.id) + "\" data-s=\"" + esc(o.stato) + "\">"
    + "<header><span class=\"a-sigla\"" + (p ? " data-fila=\"" + esc(p.fila) + "\"" : "") + ">" + esc(o.posto) + "</span>"
    + "<div><strong>" + esc(o.cliente) + "</strong><small>" + oraDi(o.ricevuto) + " · <span data-da=\"" + esc(o.ricevuto) + "\">" + daQuanto(o.ricevuto) + "</span></small></div>"
    + (o.stato === "Annullato" ? "<span class=\"etichetta-stato\" data-s=\"Annullato\">Annullato</span>" : "")
    + "</header>"
    + "<ul>" + o.articoli.map((a) => "<li><b>" + a.qta + "×</b> " + esc(a.nome) + "</li>").join("") + "</ul>"
    + "<p class=\"a-consegna" + (subito ? " is-subito" : "") + "\">" + (subito ? "Appena possibile" : "Alle " + esc(o.consegna)) + "</p>"
    + (o.note ? "<p class=\"a-nota\">“" + esc(o.note) + "”</p>" : "")
    + "<footer><span class=\"a-totale\">" + C.euro(o.totale) + "<small>" + esc(o.id) + "</small></span><div class=\"a-ordine__azioni\">" + azioni + "</div></footer>"
    + "</article>";
}

$("or-bacheca").addEventListener("click", async (e) => {
  const b = e.target.closest("[data-ordine-stato]");
  if (!b) return;
  const id = b.closest("[data-ordine]").dataset.ordine;
  const o = S.dati.ordini.find((x) => x.id === id);
  if (!o) return;
  const nuovo = b.dataset.ordineStato;
  if (nuovo === "Annullato" && !confirm("Annullare l'ordine " + o.id + " del posto " + o.posto + "?")) return;
  const prima = o.stato;
  o.stato = nuovo;
  disegnaOrdini();
  aggiornaBadge();
  try {
    const r = await api("statoOrdine", { id, stato: nuovo });
    if (r.ordine) Object.assign(o, normOrd(r.ordine));
  } catch (x) {
    o.stato = prima;
    notifica(x.message, "errore");
    disegnaOrdini();
    aggiornaBadge();
  }
});

$$("[data-sposta-ordini]").forEach((b) => b.addEventListener("click", () => {
  S.or.data = C.aggiungiGiorni(S.or.data, Number(b.dataset.spostaOrdini));
  disegnaOrdini();
}));
$("or-data").addEventListener("change", (e) => { if (e.target.value) { S.or.data = e.target.value; disegnaOrdini(); } });
$("or-suono").addEventListener("change", (e) => {
  S.or.suono = e.target.checked;
  try { localStorage.setItem(K_SUONO, S.or.suono ? "si" : "no"); } catch (x) { /* ignora */ }
  if (S.or.suono) suona();
});
$("or-attivi").addEventListener("change", async (e) => {
  const si = e.target.checked;
  e.target.disabled = true;
  try {
    const r = await api("salva", { chiave: "impostazioni", valore: Object.assign({}, S.dati.impostazioni, { ordiniAttivi: si }) });
    const eraModificata = impModificate();
    applicaConfig(r);
    $("i-ordini").checked = S.dati.impostazioni.ordiniAttivi;
    if (!eraModificata) riempiImpostazioni(S.dati.impostazioni);
    notifica(si ? "Ordini dal sito riattivati." : "Ordini dal sito sospesi: i clienti vedono il menu ma non possono ordinare.", "ok");
  } catch (x) {
    e.target.checked = !si;
    notifica(x.message, "errore");
  } finally {
    e.target.disabled = false;
    disegnaOrdini();
  }
});

/* ============================================================ Disposizione */

const firmaLayout = (l) => JSON.stringify(C.normalizzaLayout(l));
function edTrova(id) { return S.ed.bozza.find((p) => p.id === id); }
function edModificato() { return firmaLayout(S.ed.bozza) !== S.ed.salvato; }

function caricaBozzaLayout() {
  S.ed.bozza = clona(S.dati.layout);
  S.ed.salvato = firmaLayout(S.ed.bozza);
  S.ed.storia = [];
  if (S.ed.sel && !edTrova(S.ed.sel)) S.ed.sel = null;
}

/** Applica una modifica alla bozza, ricordando lo stato precedente per "Annulla". */
function edCambia(fn, unione = null, { scena = true } = {}) {
  const prima = JSON.stringify(S.ed.bozza);
  fn();
  if (JSON.stringify(S.ed.bozza) === prima) { disegnaEditor(); return; }
  const t = Date.now();
  if (!(unione && S.ed.unione === unione && t - S.ed.t < 1500)) {
    S.ed.storia.push(prima);
    if (S.ed.storia.length > 120) S.ed.storia.shift();
  }
  S.ed.unione = unione;
  S.ed.t = t;
  if (scena && S.scena && S.scheda === "disposizione") {
    S.scena.setLayout(S.ed.bozza);
    S.scena.seleziona(S.ed.sel);
  }
  disegnaEditor();
  aggiornaPuntini();
}

function edAnnulla() {
  if (!S.ed.storia.length) return;
  S.ed.bozza = JSON.parse(S.ed.storia.pop());
  S.ed.unione = null;
  if (S.ed.sel && !edTrova(S.ed.sel)) S.ed.sel = null;
  if (S.scena && S.scheda === "disposizione") { S.scena.setLayout(S.ed.bozza); S.scena.seleziona(S.ed.sel); }
  disegnaEditor();
  aggiornaPuntini();
}

function edSeleziona(id) {
  S.ed.sel = id && edTrova(id) ? id : null;
  if (S.scena && S.scheda === "disposizione") S.scena.seleziona(S.ed.sel);
  $("e-id-errore").textContent = "";
  disegnaEditor();
}

function futurePerPosto() {
  const o = oggiIso();
  const m = new Map();
  for (const p of S.dati.prenotazioni) {
    if (p.data < o || p.stato === "Annullata") continue;
    if (!m.has(p.posto)) m.set(p.posto, []);
    m.get(p.posto).push(p);
  }
  for (const l of m.values()) l.sort((a, b) => a.data.localeCompare(b.data));
  return m;
}

function gradiDi(rot) { return ((Math.round(((rot || 0) * 180) / Math.PI) % 360) + 360) % 360; }

function versoLaVasca(p) { return C.versoLaVasca(p.x, p.z); }

function scriviOrientamento(p) {
  const g = gradiDi(p.rot);
  const diff = Math.abs(((((p.rot || 0) - versoLaVasca(p)) % (2 * Math.PI)) + 3 * Math.PI) % (2 * Math.PI) - Math.PI);
  $("e-gradi").innerHTML = "<i style=\"transform: rotate(" + -g + "deg)\">↓</i> " + g + "°" + (diff < 0.35 ? " <small>verso la vasca</small>" : "");
}

function edCoordinate({ id, x, z, rot }) {
  if (id !== S.ed.sel) return;
  $("e-coordinate").textContent = "x " + x.toFixed(2).replace(".", ",") + " m · z " + z.toFixed(2).replace(".", ",") + " m";
  scriviOrientamento({ x, z, rot });
  const prob = C.problemiPosto(Object.assign({}, edTrova(id), { x, z }), S.ed.bozza);
  $("e-problemi").innerHTML = avvisiProblemi(prob);
}

function avvisiProblemi(prob) {
  return prob.length ? "<p class=\"alert alert--errore a-avviso\">⚠ Questo posto " + esc(prob.join(", ")) + ".</p>" : "";
}

function disegnaEditor() {
  const mod = edModificato();
  $("e-stato").textContent = mod ? "Modifiche non salvate" : "Tutto salvato";
  $("e-stato").classList.toggle("is-modificato", mod);
  $("e-salva").disabled = !mod;
  $("e-annulla").disabled = !S.ed.storia.length;
  const p = S.ed.sel && edTrova(S.ed.sel);
  $("e-nessuno").hidden = !!p;
  $("e-form").hidden = !p;
  if (!p) { disegnaRiassuntoEditor(); return; }

  const attivo = document.activeElement;
  const metti = (id, v, prop = "value") => { const el = $(id); if (el !== attivo) el[prop] = v; };
  $("e-sigla").textContent = p.id;
  $("e-sigla").dataset.fila = p.fila;
  $("e-titolo").textContent = C.TIPI[p.tipo].nome;
  $("e-coordinate").textContent = "x " + p.x.toFixed(2).replace(".", ",") + " m · z " + p.z.toFixed(2).replace(".", ",") + " m";
  metti("e-id", p.id);
  metti("e-fila", p.fila);
  metti("e-tipo", p.tipo);
  metti("e-prezzo", p.prezzo);
  metti("e-note", p.note || "");
  metti("e-attivo", p.attivo !== false, "checked");
  $("e-mezza").textContent = "Mattina o pomeriggio: " + C.euro(C.prezzoPosto(p, "mattina", S.dati.impostazioni)) + " · fino a " + plurale(C.TIPI[p.tipo].persone, "persona", "persone");
  scriviOrientamento(p);
  $("e-problemi").innerHTML = avvisiProblemi(C.problemiPosto(p, S.ed.bozza));
  $("e-file").innerHTML = Object.keys(C.NOMI_FILE).map((f) => "<option value=\"" + f + "\">" + esc(C.NOMI_FILE[f]) + "</option>").join("");

  const fut = futurePerPosto().get(p.id) || [];
  const salvato = S.dati.layout.some((x) => x.id === p.id);
  $("e-futuro").innerHTML = fut.length && salvato
    ? "<p class=\"alert alert--info a-avviso\"><b>" + plurale(fut.length, "prenotazione futura", "prenotazioni future") + "</b> su questo posto (la prima " + esc(C.dataBreve(fut[0].data)) + "). "
      + "Se cambi il codice o lo elimini, restano legate al codice " + esc(p.id) + ".</p>"
    : "";
}

function disegnaRiassuntoEditor() {
  const l = S.ed.bozza;
  const conta = {};
  for (const p of l) conta[p.tipo] = (conta[p.tipo] || 0) + 1;
  const spenti = l.filter((p) => p.attivo === false).length;
  const nomi = { ombrellone: ["ombrellone", "ombrelloni"], lettino: ["lettino", "lettini"], daybed: ["daybed", "daybed"], salotto: ["salottino", "salottini"], gazebo: ["cabana", "cabane"] };
  $("e-riassunto").textContent = plurale(l.length, "posto", "posti") + ": "
    + Object.keys(nomi).filter((t) => conta[t]).map((t) => plurale(conta[t], nomi[t][0], nomi[t][1])).join(", ")
    + (spenti ? " · " + plurale(spenti, "non prenotabile", "non prenotabili") : "")
    + ". Clicca un posto sulla mappa o nell'elenco per modificarlo.";
  const conProblemi = l.filter((p) => p.attivo !== false && C.problemiPosto(p, l).length);
  $("e-avvisi").innerHTML = conProblemi.length
    ? "<div class=\"alert alert--errore a-avviso\"><b>Da sistemare:</b> " + conProblemi.map((p) => "<button type=\"button\" class=\"a-link\" data-ed-sel=\"" + esc(p.id) + "\">" + esc(p.id) + "</button> " + esc(C.problemiPosto(p, l)[0])).join(" · ") + "</div>"
    : "";
  const file = {};
  for (const p of l) (file[p.fila] = file[p.fila] || []).push(p);
  $("e-elenco").innerHTML = Object.keys(file).sort().map((f) => "<section class=\"elenco__gruppo\"><h3>" + esc(C.NOMI_FILE[f] || "Fila " + f) + " <span>" + file[f].length + "</span></h3><div class=\"posti\">"
    + file[f].sort((a, b) => confrontaCodici(a.id, b.id)).map((p) => "<button type=\"button\" class=\"posto-btn" + (p.attivo === false ? " is-spento" : "") + "\" data-ed-sel=\"" + esc(p.id) + "\"><strong>" + esc(p.id) + "</strong></button>").join("")
    + "</div></section>").join("");
}

$("p-disposizione").addEventListener("click", (e) => {
  const b = e.target.closest("[data-ed-sel]");
  if (b) edSeleziona(b.dataset.edSel);
});

function nuovoId(fila) {
  const usati = new Set(S.ed.bozza.map((p) => p.id));
  const numeri = S.ed.bozza.filter((p) => p.id.indexOf(fila) === 0).map((p) => parseInt(p.id.slice(fila.length), 10)).filter((n) => isFinite(n));
  let n = numeri.length ? Math.max.apply(null, numeri) + 1 : 1;
  while (usati.has(fila + n)) n++;
  return fila + n;
}

function vicino(tipo, x, z, max) {
  let best = null, bd = max;
  for (const p of S.ed.bozza) {
    if (tipo && p.tipo !== tipo) continue;
    const d = Math.hypot(p.x - x, p.z - z);
    if (d < bd) { bd = d; best = p; }
  }
  return best;
}

function edInserisci({ tipo, x, z, rot }) {
  mostraInserimento(null);
  const simile = vicino(tipo, x, z, 9);
  const fila = simile ? simile.fila : { ombrellone: "A", lettino: "B", daybed: "D", salotto: "S", gazebo: "C" }[tipo];
  const id = nuovoId(fila);
  const nuovo = {
    id, tipo, fila,
    x: C.arrotonda(x, 2), z: C.arrotonda(z, 2), rot: C.arrotonda(rot, 3),
    prezzo: simile ? simile.prezzo : C.TIPI[tipo].prezzo, attivo: true, note: "",
  };
  edCambia(() => { S.ed.bozza.push(nuovo); S.ed.sel = id; });
  notifica("Aggiunto " + id + ": trascinalo per sistemarlo, poi salva la disposizione.");
}

function mostraInserimento(tipo) {
  S.inserendo = tipo;
  $("e-inserimento").hidden = !tipo;
  if (tipo) {
    const art = { ombrellone: "il nuovo ombrellone", lettino: "il nuovo lettino", daybed: "il nuovo daybed", salotto: "il nuovo salottino", gazebo: "la nuova cabana" }[tipo];
    $("e-inserimento-txt").textContent = "Clicca sulla mappa dove mettere " + art + ".";
  }
  for (const b of $$("[data-aggiungi]")) b.classList.toggle("is-on", b.dataset.aggiungi === tipo);
}

$$("[data-aggiungi]").forEach((b) => b.addEventListener("click", () => {
  if (!S.scena) return;
  const tipo = b.dataset.aggiungi;
  if (S.inserendo === tipo) { S.scena.annullaInserimento(); mostraInserimento(null); return; }
  S.scena.iniziaInserimento(tipo);
  mostraInserimento(tipo);
}));
$("e-inserimento-no").addEventListener("click", () => { if (S.scena) S.scena.annullaInserimento(); mostraInserimento(null); });

function edRuota(gradi) {
  const p = edTrova(S.ed.sel);
  if (!p) return;
  edCambia(() => {
    let r = (p.rot || 0) + (gradi * Math.PI) / 180;
    r = Math.atan2(Math.sin(r), Math.cos(r));
    p.rot = C.arrotonda(r, 3);
  }, "ruota:" + p.id);
}

function edSposta(dx, dz) {
  const p = edTrova(S.ed.sel);
  if (!p) return;
  edCambia(() => { p.x = C.arrotonda(p.x + dx, 2); p.z = C.arrotonda(p.z + dz, 2); }, "sposta:" + p.id);
}

function edDuplica() {
  const p = edTrova(S.ed.sel);
  if (!p) return;
  const r = C.TIPI[p.tipo].raggio * 2.1;
  const fx = Math.sin(p.rot || 0), fz = Math.cos(p.rot || 0);
  const cand = [];
  for (const k of [1, -1, 2, -2]) cand.push([p.x + fz * r * k, p.z - fx * r * k]);
  for (const k of [-1, 1]) cand.push([p.x + fx * r * k, p.z + fz * r * k]);
  const libero = ([x, z]) => !C.problemiPosto(Object.assign({}, p, { id: "_nuovo", x, z }), S.ed.bozza).length;
  let [x, z] = cand.find(libero) || cand[0];
  x = Math.round(x * 4) / 4;
  z = Math.round(z * 4) / 4;
  const id = nuovoId(p.fila);
  edCambia(() => { S.ed.bozza.push(Object.assign({}, p, { id, x, z })); S.ed.sel = id; });
  notifica("Creato " + id + " accanto a " + p.id + ".");
}

function edElimina() {
  const p = edTrova(S.ed.sel);
  if (!p) return;
  const fut = futurePerPosto().get(p.id) || [];
  if (fut.length && !confirm(p.id + " ha " + plurale(fut.length, "prenotazione futura", "prenotazioni future") + ". Se lo elimini restano nel foglio, ma il posto non compare più sulla mappa. Eliminarlo lo stesso?")) return;
  edCambia(() => { S.ed.bozza = S.ed.bozza.filter((x) => x !== p); S.ed.sel = null; });
  notifica(p.id + " eliminato. Ctrl/⌘ + Z per annullare.");
}

$("e-chiudi").addEventListener("click", () => edSeleziona(null));
$("e-annulla").addEventListener("click", edAnnulla);
$("e-duplica").addEventListener("click", edDuplica);
$("e-elimina").addEventListener("click", edElimina);
$$("[data-ruota]").forEach((b) => b.addEventListener("click", () => edRuota(Number(b.dataset.ruota))));
$("e-verso-vasca").addEventListener("click", () => {
  const p = edTrova(S.ed.sel);
  if (p) edCambia(() => { p.rot = C.arrotonda(versoLaVasca(p), 3); });
});
$("e-ripristina").addEventListener("click", () => {
  if (!confirm("Tornare alla disposizione iniziale dei posti? Le modifiche diventano effettive solo quando salvi (e puoi annullare con Ctrl/⌘ + Z).")) return;
  edCambia(() => { S.ed.bozza = C.normalizzaLayout(C.layoutPredefinito()); S.ed.sel = null; });
});

$("e-id").addEventListener("change", (e) => {
  const p = edTrova(S.ed.sel);
  if (!p) return;
  const v = e.target.value.trim().toUpperCase().replace(/\s+/g, "");
  const err = $("e-id-errore");
  err.textContent = "";
  if (v === p.id) { e.target.value = v; return; }
  if (!/^[A-Z0-9][A-Z0-9-]{0,11}$/.test(v)) { err.textContent = "Il codice usa solo lettere, numeri e trattini (es. A12)."; e.target.value = p.id; return; }
  if (edTrova(v)) { err.textContent = "Esiste già un posto " + v + "."; e.target.value = p.id; return; }
  edCambia(() => { p.id = v; S.ed.sel = v; });
});
$("e-fila").addEventListener("change", (e) => {
  const p = edTrova(S.ed.sel);
  const v = e.target.value.trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 2);
  if (!p || !v) { if (p) e.target.value = p.fila; return; }
  edCambia(() => { p.fila = v; });
});
$("e-tipo").addEventListener("change", (e) => {
  const p = edTrova(S.ed.sel);
  if (!p) return;
  const prima = p.tipo;
  edCambia(() => {
    if (p.prezzo === C.TIPI[prima].prezzo) p.prezzo = C.TIPI[e.target.value].prezzo;
    p.tipo = e.target.value;
  });
});
$("e-prezzo").addEventListener("input", (e) => {
  const p = edTrova(S.ed.sel);
  const v = Number(e.target.value);
  if (!p || !(v >= 0) || e.target.value === "") return;
  edCambia(() => { p.prezzo = Math.round(v * 100) / 100; }, "prezzo:" + p.id, { scena: false });
});
$("e-note").addEventListener("input", (e) => {
  const p = edTrova(S.ed.sel);
  if (p) edCambia(() => { p.note = e.target.value.slice(0, 140); }, "note:" + p.id, { scena: false });
});
$("e-attivo").addEventListener("change", (e) => {
  const p = edTrova(S.ed.sel);
  if (p) edCambia(() => { p.attivo = e.target.checked; });
});
$("e-form").addEventListener("submit", (e) => e.preventDefault());

$("e-salva").addEventListener("click", edSalva);

async function edSalva() {
  if (!edModificato()) return;
  const nuovo = C.normalizzaLayout(S.ed.bozza);
  if (nuovo.length !== S.ed.bozza.length) { notifica("Ci sono posti con un codice vuoto o doppio: correggili prima di salvare.", "errore"); return; }
  const fut = futurePerPosto();
  const ids = new Set(nuovo.map((p) => p.id));
  const persi = S.dati.layout.filter((p) => !ids.has(p.id) && fut.has(p.id)).map((p) => p.id);
  const spenti = nuovo.filter((p) => !p.attivo && fut.has(p.id)).map((p) => p.id);
  const conProblemi = nuovo.filter((p) => p.attivo && C.problemiPosto(p, nuovo).length).map((p) => p.id);
  const msg = [];
  if (persi.length) msg.push("Questi posti hanno prenotazioni future ma non sono più nella disposizione: " + persi.join(", ") + ". Le prenotazioni restano nel foglio con il codice vecchio.");
  if (spenti.length) msg.push("Questi posti hanno prenotazioni future e ora non sono prenotabili: " + spenti.join(", ") + ". Le prenotazioni già fatte restano valide.");
  if (conProblemi.length) msg.push("Alcuni posti hanno avvisi di posizione: " + conProblemi.join(", ") + ".");
  if (msg.length && !confirm(msg.join("\n\n") + "\n\nSalvare lo stesso?")) return;
  const b = $("e-salva");
  b.disabled = true;
  $("e-stato").textContent = "Salvo…";
  try {
    const r = await api("salva", { chiave: "layout", valore: nuovo });
    applicaConfig(r);
    S.ed.bozza = clona(S.dati.layout);
    S.ed.salvato = firmaLayout(S.ed.bozza);
    if (S.ed.sel && !edTrova(S.ed.sel)) S.ed.sel = null;
    notifica("Disposizione salvata: i clienti vedono già i posti nuovi.", "ok");
  } catch (x) {
    notifica(x.message, "errore");
  }
  disegnaEditor();
  aggiornaPuntini();
}

/* Tastiera dell'editor. */
document.addEventListener("keydown", (e) => {
  if (S.scheda !== "disposizione" || !S.dati) return;
  const k = e.key;
  const mod = e.ctrlKey || e.metaKey;
  if (mod && k.toLowerCase() === "s") { e.preventDefault(); edSalva(); return; }
  if (e.target.closest && e.target.closest("input, select, textarea, [contenteditable]")) return;
  if (mod && k.toLowerCase() === "z") { e.preventDefault(); edAnnulla(); return; }
  if (mod && k.toLowerCase() === "d") { e.preventDefault(); edDuplica(); return; }
  if (k === "Escape") {
    if (S.inserendo && S.scena) { S.scena.annullaInserimento(); mostraInserimento(null); } else edSeleziona(null);
    return;
  }
  if (!S.ed.sel || mod || e.altKey) return;
  const passo = e.shiftKey ? 0.05 : 0.25;
  const frecce = { ArrowLeft: [-passo, 0], ArrowRight: [passo, 0], ArrowUp: [0, -passo], ArrowDown: [0, passo] };
  if (frecce[k]) { e.preventDefault(); edSposta(frecce[k][0], frecce[k][1]); return; }
  if (k === "q" || k === "Q") { edRuota(15); return; }
  if (k === "e" || k === "E") { edRuota(-15); return; }
  if (k === "Delete" || k === "Backspace") { e.preventDefault(); edElimina(); }
});

/* ==================================================================== Menu */

function caricaBozzaMenu() {
  S.menu.bozza = clona(S.dati.menu);
  S.menu.salvato = JSON.stringify(C.normalizzaMenu(S.menu.bozza));
}
function menuModificato() { return JSON.stringify(C.normalizzaMenu(S.menu.bozza)) !== S.menu.salvato || S.menu.bozza.some((m) => !m.nome.trim()); }

function categorie() {
  const c = [];
  for (const m of S.menu.bozza) if (c.indexOf(m.cat) < 0) c.push(m.cat);
  return c;
}

function disegnaMenu() {
  const cats = categorie();
  $("m-lista").innerHTML = cats.map((c, ci) => {
    const voci = S.menu.bozza.filter((m) => m.cat === c);
    return "<section class=\"a-carta a-cat\" data-cat=\"" + esc(c) + "\">"
      + "<header class=\"a-cat__testa\">"
      + "<input class=\"a-cat__nome\" value=\"" + esc(c) + "\" data-cat-nome=\"" + esc(c) + "\" aria-label=\"Nome della categoria\" maxlength=\"40\">"
      + "<span class=\"a-cat__conta\">" + plurale(voci.length, "prodotto", "prodotti") + "</span>"
      + "<div class=\"a-sposta\"><button type=\"button\" data-cat-sposta=\"-1\"" + (ci === 0 ? " disabled" : "") + " aria-label=\"Sposta la categoria su\">↑</button>"
      + "<button type=\"button\" data-cat-sposta=\"1\"" + (ci === cats.length - 1 ? " disabled" : "") + " aria-label=\"Sposta la categoria giù\">↓</button></div>"
      + "</header>"
      + "<div class=\"a-prodotti\">" + voci.map((m, vi) => rigaMenu(m, vi, voci.length)).join("") + "</div>"
      + "<button type=\"button\" class=\"btn btn--testo btn--small a-aggiungi-prodotto\" data-aggiungi-a=\"" + esc(c) + "\">+ Aggiungi un prodotto</button>"
      + "</section>";
  }).join("") || "<p class=\"a-vuoto\">Il menu è vuoto. Aggiungi una categoria per cominciare.</p>";
  aggiornaStatoMenu();
}

function rigaMenu(m, vi, n) {
  const i = S.menu.bozza.indexOf(m);
  return "<div class=\"a-prodotto" + (m.attivo ? "" : " is-spento") + "\" data-i=\"" + i + "\">"
    + "<input class=\"a-prodotto__ico\" value=\"" + esc(m.icona) + "\" data-campo=\"icona\" maxlength=\"4\" aria-label=\"Icona (emoji)\" placeholder=\"☆\">"
    + "<div class=\"a-prodotto__testi\">"
    + "<input class=\"a-prodotto__nome\" value=\"" + esc(m.nome) + "\" data-campo=\"nome\" placeholder=\"Nome del prodotto\" aria-label=\"Nome\" maxlength=\"80\">"
    + "<input class=\"a-prodotto__desc\" value=\"" + esc(m.desc) + "\" data-campo=\"desc\" placeholder=\"Descrizione (facoltativa)\" aria-label=\"Descrizione\" maxlength=\"160\">"
    + "</div>"
    + "<label class=\"a-prezzo\"><input type=\"number\" min=\"0\" step=\"0.5\" value=\"" + m.prezzo + "\" data-campo=\"prezzo\" aria-label=\"Prezzo in euro\" inputmode=\"decimal\"><span>€</span></label>"
    + "<label class=\"a-interruttore\" title=\"Disponibile\"><input type=\"checkbox\" data-campo=\"attivo\"" + (m.attivo ? " checked" : "") + "><span></span><em>Disponibile</em></label>"
    + "<div class=\"a-sposta\">"
    + "<button type=\"button\" data-sposta-voce=\"-1\"" + (vi === 0 ? " disabled" : "") + " aria-label=\"Sposta su\">↑</button>"
    + "<button type=\"button\" data-sposta-voce=\"1\"" + (vi === n - 1 ? " disabled" : "") + " aria-label=\"Sposta giù\">↓</button>"
    + "<button type=\"button\" class=\"a-cestino\" data-elimina-voce aria-label=\"Elimina " + esc(m.nome) + "\">✕</button>"
    + "</div></div>";
}

function aggiornaStatoMenu() {
  const mod = menuModificato();
  $("m-stato").textContent = mod ? "Modifiche non salvate" : "Tutto salvato";
  $("m-stato").classList.toggle("is-modificato", mod);
  $("m-salva").disabled = !mod;
  aggiornaPuntini();
}

function nuovaVoce(cat) {
  return { id: "p" + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36), cat, nome: "", desc: "", prezzo: 0, icona: "", attivo: true };
}

$("m-lista").addEventListener("input", (e) => {
  const el = e.target;
  const riga = el.closest("[data-i]");
  if (!riga || !el.dataset.campo) return;
  const m = S.menu.bozza[Number(riga.dataset.i)];
  if (!m) return;
  const c = el.dataset.campo;
  if (c === "attivo") { m.attivo = el.checked; riga.classList.toggle("is-spento", !m.attivo); }
  else if (c === "prezzo") m.prezzo = Math.max(0, Math.round((Number(el.value) || 0) * 100) / 100);
  else m[c] = el.value;
  aggiornaStatoMenu();
});
$("m-lista").addEventListener("change", (e) => {
  const el = e.target;
  if (!el.dataset.catNome) return;
  const vecchio = el.dataset.catNome;
  const nuovo = el.value.trim().slice(0, 40);
  if (!nuovo) { el.value = vecchio; return; }
  S.menu.bozza.forEach((m) => { if (m.cat === vecchio) m.cat = nuovo; });
  disegnaMenu();
});
$("m-lista").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  const riga = b.closest("[data-i]");
  if (b.dataset.spostaVoce && riga) {
    const i = Number(riga.dataset.i);
    const m = S.menu.bozza[i];
    const verso = Number(b.dataset.spostaVoce);
    let j = i + verso;
    while (j >= 0 && j < S.menu.bozza.length && S.menu.bozza[j].cat !== m.cat) j += verso;
    if (j < 0 || j >= S.menu.bozza.length) return;
    S.menu.bozza[i] = S.menu.bozza[j];
    S.menu.bozza[j] = m;
    disegnaMenu();
    const dopo = $("m-lista").querySelector("[data-i=\"" + j + "\"] [data-sposta-voce=\"" + verso + "\"]");
    if (dopo && !dopo.disabled) dopo.focus();
    return;
  }
  if (b.hasAttribute("data-elimina-voce") && riga) {
    const m = S.menu.bozza[Number(riga.dataset.i)];
    if (m.nome.trim() && !confirm("Eliminare “" + m.nome + "” dal menu?")) return;
    S.menu.bozza.splice(Number(riga.dataset.i), 1);
    disegnaMenu();
    return;
  }
  if (b.dataset.catSposta) {
    const cats = categorie();
    const c = b.closest("[data-cat]").dataset.cat;
    const i = cats.indexOf(c), j = i + Number(b.dataset.catSposta);
    if (j < 0 || j >= cats.length) return;
    cats[i] = cats[j];
    cats[j] = c;
    S.menu.bozza = cats.reduce((acc, cat) => acc.concat(S.menu.bozza.filter((m) => m.cat === cat)), []);
    disegnaMenu();
    return;
  }
  if (b.dataset.aggiungiA) {
    const cat = b.dataset.aggiungiA;
    let ultimo = -1;
    S.menu.bozza.forEach((m, i) => { if (m.cat === cat) ultimo = i; });
    S.menu.bozza.splice(ultimo + 1, 0, nuovaVoce(cat));
    disegnaMenu();
    const n = $("m-lista").querySelector("[data-i=\"" + (ultimo + 1) + "\"] .a-prodotto__nome");
    if (n) n.focus();
  }
});
$("m-categoria").addEventListener("click", () => {
  const cats = categorie();
  let nome = "Nuova categoria", k = 2;
  while (cats.indexOf(nome) >= 0) nome = "Nuova categoria " + k++;
  S.menu.bozza.push(nuovaVoce(nome));
  disegnaMenu();
  const inp = $("m-lista").querySelector("[data-cat-nome=\"" + CSS.escape(nome) + "\"]");
  if (inp) { inp.focus(); inp.select(); inp.scrollIntoView({ behavior: "smooth", block: "center" }); }
});
$("m-salva").addEventListener("click", async () => {
  const vuoti = S.menu.bozza.filter((m) => !m.nome.trim());
  if (vuoti.length && !confirm(plurale(vuoti.length, "prodotto non ha", "prodotti non hanno") + " un nome e non verrà salvato. Continuare?")) return;
  S.menu.bozza = S.menu.bozza.filter((m) => m.nome.trim());
  const b = $("m-salva");
  b.disabled = true;
  $("m-stato").textContent = "Salvo…";
  try {
    const r = await api("salva", { chiave: "menu", valore: C.normalizzaMenu(S.menu.bozza) });
    applicaConfig(r);
    caricaBozzaMenu();
    notifica("Menu salvato: i clienti ordinano già dal menu nuovo.", "ok");
  } catch (x) {
    notifica(x.message, "errore");
  }
  disegnaMenu();
});

/* ============================================================ Impostazioni */

function leggiImpostazioni() {
  return C.normalizzaImpostazioni({
    apertura: $("i-apertura").value,
    cambio: $("i-cambio").value,
    chiusura: $("i-chiusura").value,
    fattoreMezza: Number($("i-mezza").value) / 100,
    giorniAnticipo: $("i-anticipo").value,
    ordiniAttivi: $("i-ordini").checked,
    annullaFinoA: $("i-annulla").value,
    nord: $("i-nord").value,
    latitudine: $("i-lat").value,
    longitudine: $("i-lon").value,
  });
}

function riempiImpostazioni(imp) {
  $("i-apertura").value = imp.apertura.padStart(5, "0");
  $("i-cambio").value = imp.cambio.padStart(5, "0");
  $("i-chiusura").value = imp.chiusura.padStart(5, "0");
  $("i-mezza").value = Math.round(imp.fattoreMezza * 100);
  $("i-anticipo").value = imp.giorniAnticipo;
  $("i-ordini").checked = imp.ordiniAttivi;
  $("i-annulla").value = imp.annullaFinoA;
  $("i-nord").value = imp.nord;
  $("i-lat").value = imp.latitudine;
  $("i-lon").value = imp.longitudine;
  S.imp.salvato = JSON.stringify(leggiImpostazioni());
  anteprimaImpostazioni();
}

function impModificate() { return !!S.imp.salvato && JSON.stringify(leggiImpostazioni()) !== S.imp.salvato; }

function anteprimaImpostazioni() {
  if (!S.dati) return;
  const imp = leggiImpostazioni();
  const [a, c, z] = [imp.apertura, imp.cambio, imp.chiusura].map(C.minuti);
  $("i-fasce").textContent = a < c && c < z
    ? "Giornata intera " + C.ora(a) + "–" + C.ora(z) + " · mattina " + C.ora(a) + "–" + C.ora(c) + " · pomeriggio " + C.ora(c) + "–" + C.ora(z) + "."
    : "L'apertura deve venire prima del cambio, e il cambio prima della chiusura.";
  const ombrellone = S.dati.layout.find((p) => p.tipo === "ombrellone") || { tipo: "ombrellone", prezzo: C.TIPI.ombrellone.prezzo };
  const limite = C.aggiungiGiorni(oggiIso(), imp.giorniAnticipo);
  $("i-esempio").textContent = "Esempio: un ombrellone da " + C.euro(ombrellone.prezzo) + " costa " + C.euro(C.prezzoPosto(ombrellone, "mattina", imp))
    + " la mattina o il pomeriggio. Oggi si può prenotare fino a " + C.dataLunga(limite) + "; i clienti annullano online fino a "
    + (imp.annullaFinoA ? plurale(imp.annullaFinoA, "ora", "ore") + " prima dell'inizio" : "l'inizio della fascia") + ".";
  $("i-ago").setAttribute("transform", "rotate(" + -imp.nord + " 50 50)");
  const ep = String(cfg.endpoint || "");
  $("i-collegamento").innerHTML = DEMO
    ? "<b>Modalità dimostrativa.</b> Il sito non è ancora collegato a un foglio Google: tutto resta in questo browser. Per collegarlo incolla l'indirizzo dello script in <code>config.js</code> (vedi il README)."
    : "Collegato allo script di Google <code>" + esc(ep.replace(/^https:\/\/script\.google\.com\/macros\/s\//, "…/").slice(0, 42)) + "…</code>. Prenotazioni e ordini si vedono e si modificano anche direttamente nel foglio.";
  aggiornaPuntini();
  const mod = impModificate();
  $("i-stato").textContent = mod ? "Modifiche non salvate" : "Tutto salvato";
  $("i-stato").classList.toggle("is-modificato", mod);
  $("i-salva").disabled = !mod;
}

$("form-imp").addEventListener("input", anteprimaImpostazioni);
$("form-imp").addEventListener("change", anteprimaImpostazioni);
$("form-imp").addEventListener("submit", async (e) => {
  e.preventDefault();
  const err = $("i-errore");
  err.hidden = true;
  const imp = leggiImpostazioni();
  const [a, c, z] = [$("i-apertura").value, $("i-cambio").value, $("i-chiusura").value].map(C.minuti);
  const problema = !(a < c && c < z) ? "Controlla gli orari: apertura, cambio e chiusura devono essere in quest'ordine."
    : !($("i-mezza").value >= 10 && $("i-mezza").value <= 100) ? "La mezza giornata va da 10% a 100% della giornata intera."
    : Math.abs(Number($("i-lat").value)) > 90 || Math.abs(Number($("i-lon").value)) > 180 ? "Latitudine o longitudine non valide."
    : "";
  if (problema) { err.textContent = problema; err.hidden = false; return; }
  $("i-salva").disabled = true;
  $("i-stato").textContent = "Salvo…";
  try {
    const r = await api("salva", { chiave: "impostazioni", valore: imp });
    applicaConfig(r);
    riempiImpostazioni(S.dati.impostazioni);
    notifica("Impostazioni salvate.", "ok");
  } catch (x) {
    err.textContent = x.message;
    err.hidden = false;
    anteprimaImpostazioni();
  }
});

/* ================================================================== Avvio */

document.addEventListener("visibilitychange", () => { if (!document.hidden && S.dati) aggiorna({ silenzioso: true }); });
window.addEventListener("storage", (e) => { if (DEMO && e.key === "piscina-demo-v1" && S.dati) aggiorna({ silenzioso: true }); });

(function avvia() {
  $("brand-nome").textContent = nomeBreve();
  document.title = "Area riservata · " + nomeBreve();
  try { S.or.suono = localStorage.getItem(K_SUONO) !== "no"; } catch (e) { /* ignora */ }
  $("or-suono").checked = S.or.suono;
  let messaggio = "";
  try { messaggio = sessionStorage.getItem(K_MESSAGGIO) || ""; sessionStorage.removeItem(K_MESSAGGIO); } catch (e) { /* ignora */ }
  if (DEMO) {
    $("a-demo").hidden = false;
    entra();
    return;
  }
  S.chiave = leggiChiave();
  if (S.chiave) entra();
  else mostraAccesso(messaggio);
})();
