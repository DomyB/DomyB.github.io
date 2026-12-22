/* =============================================================================
   Sito della piscina: tutto quello che fa il cliente.
   - la mappa 3D (js/scene.js): scegliere giorno, fascia e ora del sole, girare
     attorno, toccare un posto e trovarsi seduti lì, con la sua vista;
   - il pannello del posto: prezzi, disponibilità, sole e ombra, distanze;
   - la prenotazione, e poi "Le mie prenotazioni": ordini al posto, stato degli
     ordini, annullamento, calendario.
   ============================================================================= */
import * as C from "./core.js";
import { chiama, DEMO, nonAnnullabile } from "./api.js";
import { ancoreInterne } from "./ancore.js";
import { CARTA, CORSIVO, disegnaBase, disegnaOmbrellone, disegnaPosto } from "./pianta.js";

ancoreInterne();

const cfg = window.PISCINA_CONFIG || {};
const $ = (id) => document.getElementById(id);
const CHIAVE_MIE = "piscina-mie-prenotazioni";
const CHIAVE_CLIENTE = "piscina-cliente";
const ORDINE_FILE = ["A", "B", "D", "C", "S"];

const stato = {
  conf: null,
  data: C.isoData(new Date()),
  fascia: "giornata",
  filtro: "tutti",
  occupati: [],
  selezionato: null,
  vp: "intro",
  scena: null,
  ora: 11,
  attiva: null,
  carrello: new Map(),
  timerOrdini: null,
};

/* =================================================================== Avvio */

compilaRecapiti();
aggiornaBadge();
avvia();

async function avvia() {
  try {
    stato.conf = await chiama("config");
  } catch (err) {
    $("attesa").innerHTML = "<p><strong>Non riusciamo a caricare la piscina.</strong></p><p>" + esc(err.message) + "</p><p><button class='btn btn--primary' onclick='location.reload()'>Riprova</button></p>";
    return;
  }
  stato.conf.layout = C.normalizzaLayout(stato.conf.layout);
  stato.conf.menu = C.normalizzaMenu(stato.conf.menu);
  stato.conf.impostazioni = C.normalizzaImpostazioni(stato.conf.impostazioni);

  const par = new URLSearchParams(location.search);
  const dataUrl = par.get("data");
  if (dataUrl && /^\d{4}-\d{2}-\d{2}$/.test(dataUrl) && dataUrl >= oggi()) stato.data = dataUrl;
  else if (!C.fascePrenotabili(oggi(), imp()).length && imp().giorniAnticipo > 0) stato.data = C.aggiungiGiorni(oggi(), 1);
  scegliFasciaValida();
  /* Si comincia nell'ora d'oro: il cursore del sole permette di vedere tutte le altre. */
  stato.ora = C.oraDorata(stato.data, imp());
  $("ora").value = stato.ora;

  if (DEMO) {
    const n = document.createElement("p");
    n.className = "alert alert--info";
    n.innerHTML = "<strong>Modalità dimostrativa.</strong> Prenotazioni e ordini restano solo in questo browser; alcuni posti sono occupati da prenotazioni di esempio.";
    document.querySelector('[data-vp="intro"]').appendChild(n);
  }

  disegnaGiorni();
  disegnaFasce();
  disegnaFiltri();
  disegnaSezioni();
  aggiornaOra();
  await caricaDisponibilita();
  mostraVista("intro");
  avviaScena();
  collegaEventi();

  const posto = par.get("posto");
  if (posto && trovaPosto(posto.toUpperCase())) seleziona(posto.toUpperCase(), { vista: true });
  const codice = par.get("prenotazione");
  if (codice || location.hash === "#ordina") {
    const salvata = leggiMie().find((m) => m.id === (codice || "").toUpperCase());
    apriCliente({ id: codice ? codice.toUpperCase() : "", email: salvata ? salvata.email : "", scheda: "ordina" });
  }
  setInterval(() => { if (!document.hidden) caricaDisponibilita(true); }, 45000);
}

async function avviaScena() {
  try {
    const { ScenaPiscina } = await import("./scene.js");
    const s = new ScenaPiscina($("scena"), { modalita: "cliente", impostazioni: stato.conf.impostazioni, margini: marginiScena });
    stato.scena = s;
    s.setLayout(stato.conf.layout);
    s.setStati(statiScena());
    s.setOra(stato.ora, stato.data);
    if (stato.selezionato) s.seleziona(stato.selezionato);
    s.on("visibile", () => $("attesa").classList.add("is-via"));
    s.on("pronta", () => {
      stato.pronta = true;
      setTimeout(() => s.scalda(), 900);
      /* Arrivati con un link a un posto: finito il volo d'ingresso, ci si siede. */
      if (stato.selezionato && !s.inVistaPosto()) s.vistaPosto(stato.selezionato);
    });
    setTimeout(() => $("attesa").classList.add("is-via"), 6000);
    s.on("seleziona", ({ id }) => seleziona(id, { vista: true }));
    s.on("clicVuoto", () => { if (stato.vp === "posto") deseleziona(); });
    s.on("sopra", mostraFumetto);
    s.on("vista", ({ modo }) => {
      const pov = modo === "posto";
      document.querySelector(".esperienza").classList.toggle("is-pov", pov);
      document.querySelector(".esperienza").classList.toggle("is-pianta", modo === "pianta");
      $("pov").hidden = !pov;
      if (pov) {
        $("pov-id").textContent = stato.selezionato || "";
        altezzaPannello("basso");
      }
      document.querySelectorAll(".hud--viste [data-vista]").forEach((b) => b.classList.toggle("is-on", !pov && b.dataset.vista === modo));
      aggiornaBottoneVista();
    });
    let n = 0;
    s.on("frame", () => { if (++n % 3 === 0) disegnaMinimappa(); });
    if (stato.selezionato) mostraPosto();
  } catch (err) {
    console.error(err);
    $("attesa").hidden = true;
    $("senza3d").hidden = false;
    document.querySelectorAll(".hud, .minimappa").forEach((e) => { e.hidden = true; });
    altezzaPannello("alto");
  }
}

/* ============================================================== Disponibilità */

async function caricaDisponibilita(silenzioso) {
  try {
    const r = await chiama("disponibilita", { data: stato.data });
    if (r.data !== stato.data) return;
    const prima = new Set(stato.occupati.map((o) => o.posto + "|" + o.fascia));
    const nuovi = silenzioso ? r.occupati.filter((o) => !prima.has(o.posto + "|" + o.fascia)) : [];
    stato.occupati = r.occupati;
    aggiornaStati();
    if (nuovi.length) {
      const o = nuovi[0];
      avvisoLive("Il posto " + o.posto + " è appena stato prenotato" + (nuovi.length > 1 ? " (e altri " + (nuovi.length - 1) + ")" : ""));
    }
  } catch (err) {
    if (!silenzioso) notifica("Disponibilità non aggiornata: " + err.message);
  }
}

function prenotazioniDi(id) { return stato.occupati.filter((o) => o.posto === id); }

function fasciaLibera(id, fascia) {
  return !prenotazioniDi(id).some((o) => C.fasceInConflitto(o.fascia, fascia));
}

function statoPosto(id) {
  const prenotabili = C.fascePrenotabili(stato.data, imp());
  if (!prenotabili.length) return "chiuso";
  const libere = prenotabili.filter((f) => fasciaLibera(id, f));
  if (prenotabili.indexOf(stato.fascia) >= 0 && fasciaLibera(id, stato.fascia)) return "libero";
  return libere.length ? "parziale" : "occupato";
}

function statiScena() {
  const out = {};
  for (const p of stato.conf.layout) {
    let s = statoPosto(p.id);
    if (s === "chiuso" || (stato.filtro !== "tutti" && p.tipo !== stato.filtro)) s = "filtrato";
    out[p.id] = s;
  }
  return out;
}

function aggiornaStati() {
  if (stato.scena) stato.scena.setStati(statiScena());
  disegnaElenco();
  if (stato.vp === "posto") mostraPosto();
  aggiornaSbircia();
}

/* ============================================================ Giorni e fasce */

function disegnaGiorni() {
  const box = $("giorni");
  box.textContent = "";
  const max = Math.min(6, imp().giorniAnticipo);
  const giorni = [];
  for (let i = 0; i <= max; i++) giorni.push(C.aggiungiGiorni(oggi(), i));
  if (giorni.indexOf(stato.data) < 0) giorni.push(stato.data);
  giorni.forEach((g, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "giorno";
    b.setAttribute("aria-pressed", String(g === stato.data));
    const d = new Date(g + "T12:00:00");
    const sopra = g === oggi() ? "oggi" : g === C.aggiungiGiorni(oggi(), 1) ? "domani" : d.toLocaleDateString("it-IT", { weekday: "short" }).replace(".", "");
    b.innerHTML = `<span>${sopra}</span><strong>${d.getDate()}</strong>`;
    b.title = C.dataLunga(g);
    b.addEventListener("click", () => cambiaData(g));
    box.appendChild(b);
  });
  if (imp().giorniAnticipo > 6) {
    const altra = document.createElement("label");
    altra.className = "giorno giorno--altra";
    altra.title = "Scegli un'altra data";
    altra.innerHTML = `<span>altro</span><strong><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 6.5h15v13h-15zM4.5 10.5h15M8.5 4v4M15.5 4v4" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg></strong><input type="date" min="${oggi()}" max="${C.aggiungiGiorni(oggi(), imp().giorniAnticipo)}" aria-label="Scegli un'altra data">`;
    const input = altra.querySelector("input");
    input.value = stato.data;
    input.addEventListener("change", () => { if (input.value) cambiaData(input.value); });
    box.appendChild(altra);
  }
}

async function cambiaData(g) {
  if (g === stato.data) return;
  stato.data = g;
  scegliFasciaValida();
  disegnaGiorni();
  disegnaFasce();
  stato.occupati = [];
  if (stato.scena) stato.scena.setOra(stato.ora, stato.data);
  await caricaDisponibilita();
}

function scegliFasciaValida() {
  const ok = C.fascePrenotabili(stato.data, imp());
  if (ok.indexOf(stato.fascia) < 0) stato.fascia = ok.indexOf("giornata") >= 0 ? "giornata" : ok[0] || "giornata";
}

function disegnaFasce() {
  const ok = C.fascePrenotabili(stato.data, imp());
  document.querySelectorAll("#fasce [data-fascia]").forEach((b) => {
    const f = b.dataset.fascia;
    const [a, z] = C.orariFascia(f, imp());
    b.setAttribute("aria-checked", String(f === stato.fascia));
    b.disabled = ok.indexOf(f) < 0;
    b.title = b.disabled ? "Fascia già terminata oggi" : C.FASCE[f].nome + " " + C.ora(a) + "–" + C.ora(z);
    b.innerHTML = C.FASCE[f].breve + `<small>${C.ora(a)}–${C.ora(z)}</small>`;
  });
}

function cambiaFascia(f) {
  if (C.fascePrenotabili(stato.data, imp()).indexOf(f) < 0) return;
  stato.fascia = f;
  disegnaFasce();
  aggiornaStati();
}

/* ================================================================ Elenco posti */

function disegnaFiltri() {
  const box = $("filtri");
  const tipi = [...new Set(attivi().map((p) => p.tipo))];
  const voci = [["tutti", "Tutti"]].concat(tipi.map((t) => [t, plurale(t)]));
  box.textContent = "";
  voci.forEach(([v, testo]) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "chip";
    b.textContent = testo;
    b.setAttribute("aria-pressed", String(stato.filtro === v));
    b.addEventListener("click", () => {
      stato.filtro = v;
      box.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", String(c === b)));
      aggiornaStati();
    });
    box.appendChild(b);
  });
}

function plurale(tipo) {
  return { ombrellone: "Ombrelloni", lettino: "Lettini", daybed: "Daybed", salotto: "Salottino", gazebo: "Cabana" }[tipo] || C.TIPI[tipo].breve;
}

function disegnaElenco() {
  const box = $("elenco");
  box.textContent = "";
  const posti = ordinati().filter((p) => stato.filtro === "tutti" || p.tipo === stato.filtro);
  const file = [...new Set(posti.map((p) => p.fila))];
  let liberi = 0;
  file.forEach((fila) => {
    const qui = posti.filter((p) => p.fila === fila);
    const lib = qui.filter((p) => statoPosto(p.id) === "libero").length;
    liberi += lib;
    const g = document.createElement("div");
    g.className = "elenco__gruppo";
    g.innerHTML = `<h3>${esc(C.NOMI_FILE[fila] || "Fila " + fila)} <span>${lib} su ${qui.length} liberi</span></h3>`;
    const grid = document.createElement("div");
    grid.className = "posti";
    qui.forEach((p) => {
      const s = statoPosto(p.id);
      const b = document.createElement("button");
      b.type = "button";
      b.className = "posto-btn";
      b.dataset.stato = s;
      b.dataset.id = p.id;
      b.innerHTML = `<strong>${esc(p.id)}</strong>${esc(C.TIPI[p.tipo].breve)}<span>${C.euro(C.prezzoPosto(p, stato.fascia, imp()))}</span>`;
      b.setAttribute("aria-label", `${C.TIPI[p.tipo].breve} ${p.id}, ${etichettaStato(s)}, ${C.euro(C.prezzoPosto(p, stato.fascia, imp()))}`);
      b.addEventListener("click", () => seleziona(p.id, { vista: true }));
      b.addEventListener("pointerenter", () => { if (stato.scena) stato.scena.sopra = p.id; });
      b.addEventListener("pointerleave", () => { if (stato.scena && stato.scena.sopra === p.id) stato.scena.sopra = null; });
      grid.appendChild(b);
    });
    g.appendChild(grid);
    box.appendChild(g);
  });
  const totale = posti.length;
  $("contatore").innerHTML = C.fascePrenotabili(stato.data, imp()).length
    ? `<i class="pallino pallino--libero"></i> ${liberi} posti liberi su ${totale} · ${esc(C.dataBreve(stato.data))}, ${esc(C.FASCE[stato.fascia].nome.toLowerCase())}`
    : `<i class="pallino pallino--occupato"></i> Per oggi le prenotazioni sono chiuse: scegli un altro giorno.`;
}

function etichettaStato(s) {
  return { libero: "libero", parziale: "libero solo in parte della giornata", occupato: "occupato", chiuso: "prenotazioni chiuse", filtrato: "nascosto dal filtro" }[s] || s;
}

/* ================================================================ Posto scelto */

/** Sceglie un posto. Con `vista` ci si siede subito lì; con `vola` la mappa si avvicina e basta. */
function seleziona(id, { vola = false, vista = false } = {}) {
  if (!trovaPosto(id)) return;
  stato.selezionato = id;
  if (stato.scena) stato.scena.seleziona(id, { vola });
  /* Se la fascia scelta è occupata ma un'altra è libera, la proponiamo. */
  if (!fasciaLibera(id, stato.fascia)) {
    const libere = C.fascePrenotabili(stato.data, imp()).filter((f) => fasciaLibera(id, f));
    if (libere.length) { stato.fascia = libere[0]; disegnaFasce(); aggiornaStati(); }
  }
  mostraVista("posto");
  mostraPosto();
  if (vista && stato.scena && stato.pronta) stato.scena.vistaPosto(id);
  if ($("pov").hidden) altezzaPannello(isStretto() && stato.scena ? "basso" : "alto");
  const u = new URL(location.href);
  u.searchParams.set("posto", id);
  history.replaceState(null, "", u.pathname + u.search + u.hash);
}

function deseleziona() {
  stato.selezionato = null;
  if (stato.scena) { stato.scena.seleziona(null); if (stato.scena.inVistaPosto()) stato.scena.esciVistaPosto(); }
  mostraVista("intro");
  const u = new URL(location.href);
  u.searchParams.delete("posto");
  history.replaceState(null, "", u.pathname + u.search + u.hash);
}

function mostraPosto() {
  const p = trovaPosto(stato.selezionato);
  if (!p) return;
  const t = C.TIPI[p.tipo];
  $("p-fila").textContent = C.NOMI_FILE[p.fila] || "Fila " + p.fila;
  $("p-titolo").innerHTML = `${esc(t.breve)} <em>${esc(p.id)}</em>`;
  $("p-tipo").textContent = `${t.nome} · fino a ${t.persone} ${t.persone === 1 ? "persona" : "persone"}`;

  const prenotabili = C.fascePrenotabili(stato.data, imp());
  const box = $("p-fasce");
  box.textContent = "";
  ["giornata", "mattina", "pomeriggio"].forEach((f) => {
    const [a, z] = C.orariFascia(f, imp());
    const terminata = prenotabili.indexOf(f) < 0;
    const libera = !terminata && fasciaLibera(p.id, f);
    const b = document.createElement("button");
    b.type = "button";
    b.setAttribute("role", "radio");
    b.className = "p-fascia" + (libera ? "" : " is-occ");
    b.setAttribute("aria-checked", String(f === stato.fascia));
    b.disabled = !libera;
    b.innerHTML = `<small><b>${C.FASCE[f].breve}</b> ${oraBreve(a)}–${oraBreve(z)}</small><strong>${C.euro(C.prezzoPosto(p, f, imp()))}</strong><span class="disp">${terminata ? "Terminata" : libera ? "Libero" : "Occupato"}</span>`;
    b.addEventListener("click", () => cambiaFascia(f));
    box.appendChild(b);
  });

  const libero = prenotabili.indexOf(stato.fascia) >= 0 && fasciaLibera(p.id, stato.fascia);
  const st = $("p-stato");
  st.classList.toggle("is-occ", !libero);
  st.textContent = libero
    ? `Libero ${C.dataLunga(stato.data)}, ${C.FASCE[stato.fascia].nome.toLowerCase()}.`
    : `Occupato ${C.dataLunga(stato.data)}. Scegli un altro giorno o un altro posto.`;
  const pr = $("p-prenota");
  pr.disabled = !libero;
  pr.textContent = libero ? `Prenota · ${C.euro(C.prezzoPosto(p, stato.fascia, imp()))}` : "Non disponibile";
  aggiornaBottoneVista();

  const d = C.distanze(p);
  $("p-distanze").innerHTML = [
    ["M3 9c3-3 6 3 9 0s6 3 9 0M3 15c3-3 6 3 9 0s6 3 9 0", "Acqua", d.acqua],
    ["M8 20V6a2.5 2.5 0 0 1 5 0M16 20V6a2.5 2.5 0 0 1 5 0M8 10h8M8 15h8M3 20c2-1.5 3 1 5 0", "Gradini", d.gradini],
    ["M5 5h14l-7 8zM12 13v7M8.5 20h7M14 5l2.5-3", "Bar", d.bar],
  ].map(([i, n, m]) => `<div><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${i}" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg><dt>${n}</dt><dd>${m} m</dd></div>`).join("");
  $("p-descr").textContent = t.descrizione + (p.note ? " " + p.note : "");
  disegnaSole();
  aggiornaSbircia();
}

function aggiornaBottoneVista() {
  const pov = stato.scena && stato.scena.inVistaPosto();
  $("p-vista-txt").textContent = pov ? "Torna alla mappa" : "Siediti qui e guarda la vista";
  $("p-vista").disabled = !stato.scena;
}

function disegnaSole() {
  const box = $("p-sole");
  const p = trovaPosto(stato.selezionato);
  if (!stato.scena || !p) {
    box.closest(".sole-ombra").hidden = true;
    return;
  }
  box.closest(".sole-ombra").hidden = false;
  const da = C.minuti(imp().apertura) / 60, a = C.minuti(imp().chiusura) / 60;
  const linea = stato.scena.timelineSole(p.id, da, a - 0.5, 0.5);
  stato.lineaSole = linea;
  box.innerHTML = linea.map((c) => `<i class="${c.sole ? "" : "ombra"}" title="${C.ora(c.ora * 60)}: ${c.sole ? "sole" : "ombra"}"></i>`).join("");
  const ore = [];
  for (let h = Math.ceil(da); h <= a; h += 2) ore.push(`<span>${h}</span>`);
  $("p-sole-ore").innerHTML = ore.join("");
  $("p-sole-data").textContent = C.dataBreve(stato.data);
  /* Riassunto in parole: gli intervalli di sole diretto. */
  const tratti = [];
  linea.forEach((c) => {
    const ultimo = tratti[tratti.length - 1];
    if (ultimo && ultimo.sole === c.sole) ultimo.a = c.ora + 0.5;
    else tratti.push({ sole: c.sole, da: c.ora, a: c.ora + 0.5 });
  });
  const soli = tratti.filter((t) => t.sole);
  let testo;
  if (!soli.length) testo = "All'ombra delle palme o degli ombrelloni vicini per tutta la giornata.";
  else if (tratti.length === 1) testo = "Sole diretto tutto il giorno, senza ombre di palme o ombrelloni vicini.";
  else {
    const lista = soli.map((t) => "dalle " + oraBreve(t.da * 60) + " alle " + oraBreve(t.a * 60));
    testo = "Sole diretto " + (lista.length > 1 ? lista.slice(0, -1).join(", ") + " e " + lista[lista.length - 1] : lista[0]) + "; ombra nel resto della giornata.";
  }
  if (p.tipo === "ombrellone") testo += " L'ombrellone ti ripara quando vuoi.";
  if (p.tipo === "gazebo") testo += " Il telo della cabana fa ombra sul letto.";
  box.setAttribute("aria-label", testo);
  $("p-sole-txt").textContent = testo;
  segnaOraSole();
}

function segnaOraSole() {
  const celle = $("p-sole").children;
  const linea = stato.lineaSole || [];
  for (let i = 0; i < celle.length; i++) {
    const c = linea[i];
    celle[i].classList.toggle("adesso", !!c && stato.ora >= c.ora && stato.ora < c.ora + 0.5);
  }
}

function mostraFumetto({ id, x, y }) {
  const f = $("fumetto");
  const p = id && trovaPosto(id);
  if (!p || ("ontouchstart" in window && !matchMedia("(hover: hover)").matches)) { f.hidden = true; return; }
  const s = statoPosto(p.id);
  const r = $("scena").getBoundingClientRect();
  const colore = { libero: "var(--libero)", parziale: "var(--parziale)", occupato: "var(--occupato)" }[s];
  f.innerHTML = `<strong>${esc(p.id)}</strong> · ${esc(C.TIPI[p.tipo].nome)}<br>${esc(C.NOMI_FILE[p.fila] || "")} · ${C.euro(C.prezzoPosto(p, stato.fascia, imp()))}<br><span class="f-stato" style="color:${colore}">● ${s === "libero" ? "Libero" : s === "parziale" ? "Libero solo in parte" : "Occupato"}</span>`;
  f.hidden = false;
  const w = f.offsetWidth, h = f.offsetHeight;
  let fx = x - r.left + 16, fy = y - r.top + 16;
  if (fx + w > r.width - 8) fx = x - r.left - w - 16;
  if (fy + h > r.height - 8) fy = y - r.top - h - 16;
  f.style.transform = `translate(${fx}px, ${fy}px)`;
}

/* ================================================================ Vista dal posto */

function vicino(passo) {
  const lista = ordinati().filter((p) => stato.filtro === "tutti" || p.tipo === stato.filtro);
  const i = lista.findIndex((p) => p.id === stato.selezionato);
  const n = lista[(i + passo + lista.length) % lista.length];
  if (!n) return;
  seleziona(n.id, { vista: true });
}

/* ================================================================ Prenotazione */

function apriPrenotazione() {
  const p = trovaPosto(stato.selezionato);
  if (!p) return;
  if (stato.scena && stato.scena.inVistaPosto()) stato.scena.esciVistaPosto();
  const t = C.TIPI[p.tipo];
  $("f-riepilogo").innerHTML = `<span class="riepilogo__id">${esc(p.id)}</span><p><strong>${esc(t.nome)}</strong><br>${esc(C.dataLunga(stato.data))} · ${esc(C.etichettaFascia(stato.fascia, imp()))}</p>`;
  const sel = $("f-persone");
  sel.textContent = "";
  for (let i = 1; i <= t.persone; i++) {
    const o = document.createElement("option");
    o.value = i; o.textContent = i;
    sel.appendChild(o);
  }
  sel.value = String(t.persone);
  $("f-totale").textContent = C.euro(C.prezzoPosto(p, stato.fascia, imp()));
  const salvato = leggiJson(CHIAVE_CLIENTE, {});
  const f = $("form-prenota");
  ["nome", "cognome", "telefono", "email"].forEach((k) => { if (!f.elements[k].value && salvato[k]) f.elements[k].value = salvato[k]; });
  $("f-errore").hidden = true;
  mostraVista("prenota");
  altezzaPannello("alto");
  /* Sul telefono niente fuoco automatico: la tastiera coprirebbe il riepilogo. */
  if (matchMedia("(hover: hover)").matches) setTimeout(() => { const v = ["nome", "cognome", "telefono", "email"].find((k) => !f.elements[k].value); if (v) f.elements[v].focus({ preventScroll: true }); }, 50);
}

async function inviaPrenotazione(e) {
  e.preventDefault();
  const f = $("form-prenota");
  const p = trovaPosto(stato.selezionato);
  const d = {
    data: stato.data, fascia: stato.fascia, posto: p.id,
    nome: f.elements.nome.value.trim(), cognome: f.elements.cognome.value.trim(),
    telefono: f.elements.telefono.value.trim(), email: f.elements.email.value.trim(),
    persone: parseInt(f.elements.persone.value, 10) || 1, note: f.elements.note.value.trim(),
    privacy: f.elements.privacy.checked, sito_web: f.elements.sito_web.value,
    origine: location.href.split("#")[0], lingua: navigator.language || "",
  };
  const errori = {};
  if (!d.nome) errori.nome = "Scrivi il tuo nome.";
  if (!d.cognome) errori.cognome = "Scrivi il tuo cognome.";
  if (d.telefono.replace(/\D/g, "").length < 6) errori.telefono = "Serve un numero di telefono valido.";
  if (!C.emailValida(d.email)) errori.email = "L'email non sembra corretta.";
  if (!d.privacy) errori.privacy = "Per prenotare serve il consenso.";
  f.querySelectorAll("[data-err]").forEach((el) => { el.textContent = errori[el.dataset.err] || ""; });
  ["nome", "cognome", "telefono", "email"].forEach((k) => {
    if (errori[k]) f.elements[k].setAttribute("aria-invalid", "true"); else f.elements[k].removeAttribute("aria-invalid");
  });
  const primo = Object.keys(errori)[0];
  if (primo) { f.elements[primo].focus(); return; }

  const bott = $("f-invia");
  bott.disabled = true;
  bott.textContent = "Prenotazione in corso…";
  $("f-errore").hidden = true;
  try {
    const r = await chiama("prenota", d);
    const pren = r.prenotazione || Object.assign({ id: r.id }, d, { prezzo: C.prezzoPosto(p, d.fascia, imp()), tipo: p.tipo });
    salvaJson(CHIAVE_CLIENTE, { nome: d.nome, cognome: d.cognome, telefono: d.telefono, email: d.email });
    ricordaPrenotazione(pren, d.email);
    mostraFatto(pren, d.email, r.demo);
    caricaDisponibilita();
  } catch (err) {
    $("f-errore").textContent = err.message;
    $("f-errore").hidden = false;
    if (err.codice === "occupato") caricaDisponibilita();
  } finally {
    bott.disabled = false;
    bott.textContent = "Conferma la prenotazione";
  }
}

function mostraFatto(pren, email, demo) {
  stato.ultima = { pren, email };
  $("ok-posto").textContent = pren.posto;
  $("ok-codice").textContent = pren.id;
  $("ok-email").textContent = email;
  $("ok-demo").hidden = !demo;
  $("ok-riepilogo").innerHTML = [
    ["Posto", `${C.TIPI[pren.tipo] ? C.TIPI[pren.tipo].nome : ""} ${pren.posto}`],
    ["Giorno", C.dataLunga(pren.data)],
    ["Orario", C.etichettaFascia(pren.fascia, imp())],
    ["Persone", pren.persone],
    ["Totale", C.euro(pren.prezzo) + " alla cassa"],
  ].map(([k, v]) => `<dt>${k}</dt><dd>${esc(String(v))}</dd>`).join("");
  $("ok-ordina").hidden = !imp().ordiniAttivi;
  mostraVista("fatto");
  altezzaPannello("alto");
  $("pannello").scrollTop = 0;
  coriandoli();
}

/* ============================================================ Le mie prenotazioni */

function leggiMie() { return leggiJson(CHIAVE_MIE, []).filter((m) => m && m.id && m.email); }

function ricordaPrenotazione(pren, email) {
  const lista = leggiMie().filter((m) => m.id !== pren.id);
  lista.push({ id: pren.id, email, data: pren.data, fascia: pren.fascia, posto: pren.posto, tipo: pren.tipo, prezzo: pren.prezzo, stato: pren.stato || "Confermata" });
  salvaJson(CHIAVE_MIE, lista.slice(-30));
  aggiornaBadge();
}

function aggiornaBadge() {
  const n = leggiMie().filter((m) => m.data >= oggi() && m.stato !== "Annullata").length;
  $("mie-n").hidden = !n;
  $("mie-n").textContent = n;
}

function apriCliente({ id = "", email = "", scheda = "ordina" } = {}) {
  const d = $("cliente");
  if (!d.open) d.showModal();
  if (stato.scena) stato.scena.pausa = true;
  stato.schedaVoluta = scheda;
  if (id && email) { caricaPrenotazione(id, email); return; }
  paginaCliente("accesso");
  $("c-codice").value = id || "";
  disegnaSalvate();
  if (id) $("c-email").focus();
}

function paginaCliente(nome) {
  document.querySelectorAll("#cliente [data-pagina]").forEach((p) => { p.hidden = p.dataset.pagina !== nome; });
  $("c-titolo").textContent = nome === "accesso" ? "Le mie prenotazioni" : "La tua prenotazione";
}

function disegnaSalvate() {
  const box = $("c-salvate");
  const lista = leggiMie().sort((a, b) => (a.data < b.data ? 1 : -1));
  const future = lista.filter((m) => m.data >= oggi()).reverse(), passate = lista.filter((m) => m.data < oggi());
  if (!lista.length) {
    box.innerHTML = `<p class="aiuto">Le prenotazioni fatte da questo dispositivo compaiono qui. Per ordinare al posto apri la tua prenotazione${stato.conf ? "" : ""}.</p>`;
    return;
  }
  box.innerHTML = "";
  [...future, ...passate].forEach((m) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "salvata" + (m.data < oggi() || m.stato === "Annullata" ? " is-passata" : "");
    b.innerHTML = `<span class="salvata__id">${esc(m.posto)}</span><span class="salvata__testo"><strong>${esc(C.dataLunga(m.data))}</strong><br>${esc(C.FASCE[m.fascia] ? C.FASCE[m.fascia].nome : m.fascia)} · ${esc(m.id)}${m.stato === "Annullata" ? " · annullata" : ""}</span><span class="salvata__vai">Apri →</span>`;
    b.addEventListener("click", () => caricaPrenotazione(m.id, m.email));
    box.appendChild(b);
  });
}

async function caricaPrenotazione(id, email, silenzioso) {
  if (!silenzioso) {
    $("c-cerca").disabled = true;
    $("c-errore").hidden = true;
  }
  try {
    const r = await chiama("cerca", { id: id.trim().toUpperCase(), email: email.trim() });
    const primaVolta = !stato.attiva || stato.attiva.pren.id !== r.prenotazione.id;
    stato.attiva = { pren: r.prenotazione, ordini: r.ordini || [], email: email.trim() };
    ricordaPrenotazione(r.prenotazione, email.trim());
    if (primaVolta) stato.carrello = new Map();
    paginaCliente("prenotazione");
    disegnaCliente(primaVolta);
    if (primaVolta) scheda(stato.schedaVoluta || "ordina");
    avviaPollingOrdini();
  } catch (err) {
    if (silenzioso) return;
    paginaCliente("accesso");
    disegnaSalvate();
    $("c-codice").value = id;
    $("c-email").value = email;
    $("c-errore").textContent = err.message;
    $("c-errore").hidden = false;
  } finally {
    $("c-cerca").disabled = false;
  }
}

function disegnaCliente(primaVolta) {
  const { pren, ordini } = stato.attiva;
  const annullata = pren.stato === "Annullata";
  $("c-testa").innerHTML = `<span class="salvata__id">${esc(pren.posto)}</span><p><strong>${esc(C.TIPI[pren.tipo] ? C.TIPI[pren.tipo].nome : "Posto")} ${esc(pren.posto)}</strong><br>${esc(C.dataLunga(pren.data))} · ${esc(C.etichettaFascia(pren.fascia, imp()))}<br><small>Codice ${esc(pren.id)}</small> <span class="stato${annullata ? " is-annullata" : ""}">${esc(pren.stato)}</span></p>`;

  const attivi = ordini.filter((o) => o.stato !== "Consegnato" && o.stato !== "Annullato").length;
  $("c-n-ordini").hidden = !ordini.length;
  $("c-n-ordini").textContent = attivi || ordini.length;

  /* Ordina */
  const motivo = !imp().ordiniAttivi ? "Gli ordini dal sito sono sospesi in questo momento: chiedi al personale." :
    annullata ? "Questa prenotazione è annullata." :
    pren.data < oggi() ? "La prenotazione è conclusa: si può ordinare solo per il giorno prenotato." : "";
  $("c-no-ordini").hidden = !motivo;
  $("c-no-ordini").textContent = motivo;
  $("c-ordina").hidden = !!motivo;
  if (!motivo && primaVolta) disegnaMenuOrdine();
  if (!motivo) disegnaCarrello();

  /* Ordini */
  const lista = ordini.slice().sort((a, b) => (a.ricevuto < b.ricevuto ? 1 : -1));
  $("c-ordini").innerHTML = lista.length ? lista.map(htmlOrdine).join("") : `<p class="aiuto">Nessun ordine per ora.</p>`;

  /* Dettagli */
  $("c-dettagli").innerHTML = [
    ["Codice", pren.id], ["Posto", pren.posto], ["Giorno", C.dataLunga(pren.data)], ["Orario", C.etichettaFascia(pren.fascia, imp())],
    ["Persone", pren.persone], ["Prezzo", C.euro(pren.prezzo) + (pren.pagato ? " · pagato" : " · da pagare alla cassa")],
    ["Intestata a", (pren.nome || "") + " " + (pren.cognome || "")], ["Stato", pren.stato],
  ].concat(pren.note ? [["Note", pren.note]] : []).map(([k, v]) => `<dt>${k}</dt><dd>${esc(String(v))}</dd>`).join("");
  const motivoNo = annullata ? "gia" : nonAnnullabile(pren, imp());
  $("c-annulla").hidden = !!motivoNo;
  $("c-calendario").hidden = annullata;
  $("c-ann-errore").hidden = true;
}

function htmlOrdine(o) {
  const passi = ["Nuovo", "In preparazione", "Consegnato"];
  const i = passi.indexOf(o.stato);
  const barre = o.stato === "Annullato" ? "" : `<div class="passi" aria-hidden="true">${passi.map((p, k) => `<span class="${k < i || o.stato === "Consegnato" ? "is-fatto" : k === i ? "is-ora" : ""}"></span>`).join("")}</div>`;
  const ora = o.ricevuto ? new Date(o.ricevuto).toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" }) : "";
  return `<article class="ordine">
    <div class="ordine__testa"><div><strong>${esc(o.id)}</strong> <small>· ${esc(ora)} · consegna ${esc(o.consegna === "Appena possibile" ? "appena possibile" : "alle " + o.consegna)}</small></div><span class="etichetta-stato" data-s="${esc(o.stato)}">${esc(o.stato === "Nuovo" ? "Ricevuto" : o.stato)}</span></div>
    <ul>${(o.articoli || []).map((a) => `<li>${a.qta}× ${esc(a.nome)}</li>`).join("")}</ul>
    <strong>${C.euro(o.totale)}</strong>${o.note ? ` <small>· ${esc(o.note)}</small>` : ""}
    ${barre}
  </article>`;
}

function scheda(nome) {
  document.querySelectorAll("#cliente [data-scheda]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.scheda === nome)));
  document.querySelectorAll("#cliente [data-pannello]").forEach((p) => { p.hidden = p.dataset.pannello !== nome; });
}

function disegnaMenuOrdine() {
  const menu = stato.conf.menu.filter((m) => m.attivo);
  const cat = [...new Set(menu.map((m) => m.cat))];
  $("c-cat").innerHTML = cat.map((c, i) => `<button type="button" class="chip" data-cat="${i}">${esc(c)}</button>`).join("");
  $("c-menu").innerHTML = cat.map((c, i) => `<section id="cat-${i}"><h4>${esc(c)}</h4>${menu.filter((m) => m.cat === c).map((m) => `
    <div class="articolo" data-art="${esc(m.id)}">
      <span class="articolo__ico" aria-hidden="true">${esc(m.icona || "•")}</span>
      <span class="articolo__testo"><strong>${esc(m.nome)}</strong>${m.desc ? `<small>${esc(m.desc)}</small>` : ""}</span>
      <span class="articolo__prezzo">${C.euro(m.prezzo)}</span>
      <span class="qta"><button type="button" data-meno aria-label="Togli ${esc(m.nome)}">−</button><output>0</output><button type="button" data-piu aria-label="Aggiungi ${esc(m.nome)}">+</button></span>
    </div>`).join("")}</section>`).join("");
  $("c-cat").querySelectorAll("[data-cat]").forEach((b) => b.addEventListener("click", () => {
    $("cat-" + b.dataset.cat).scrollIntoView({ behavior: "smooth", block: "start" });
  }));
  /* Orari di consegna. */
  const pren = stato.attiva.pren;
  const sel = $("c-consegna");
  sel.textContent = "";
  const chiusura = C.minuti(imp().chiusura);
  let da = C.minuti(imp().apertura) + 30;
  if (pren.data === oggi()) {
    const o = document.createElement("option");
    o.value = ""; o.textContent = "Appena possibile";
    sel.appendChild(o);
    const ad = new Date();
    da = Math.max(da, Math.ceil((ad.getHours() * 60 + ad.getMinutes() + 30) / 15) * 15);
  }
  for (let m = da; m <= chiusura - 15; m += 15) {
    const o = document.createElement("option");
    o.value = C.ora(m);
    o.textContent = (pren.data === oggi() ? "Alle " : C.dataBreve(pren.data) + " alle ") + C.ora(m);
    sel.appendChild(o);
  }
  if (pren.data !== oggi()) {
    const pranzo = [...sel.options].find((o) => o.value === "13:00");
    if (pranzo) sel.value = "13:00";
  }
  riassumiConsegna();
}

/** Sul telefono orario e nota stanno piegati sotto una riga sola, che li riassume. */
function riassumiConsegna() {
  const scelta = $("c-consegna").selectedOptions[0], nota = $("c-note").value.trim();
  $("c-opzioni-txt").innerHTML = `Consegna: <strong>${esc(scelta ? scelta.textContent.toLowerCase() : "da scegliere")}</strong> · ${nota ? "«" + esc(nota) + "»" : "aggiungi una nota"}`;
}

function disegnaCarrello() {
  let pezzi = 0, totale = 0;
  document.querySelectorAll("#c-menu [data-art]").forEach((r) => {
    const q = stato.carrello.get(r.dataset.art) || 0;
    r.querySelector("output").textContent = q;
    r.querySelector("[data-meno]").disabled = !q;
    r.classList.toggle("is-scelto", q > 0);
  });
  for (const [id, q] of stato.carrello) {
    const m = stato.conf.menu.find((x) => x.id === id);
    if (m) { pezzi += q; totale += q * m.prezzo; }
  }
  $("c-tot-txt").textContent = pezzi ? `${pezzi} ${pezzi === 1 ? "articolo" : "articoli"}` : "Carrello vuoto";
  $("c-tot").textContent = pezzi ? C.euro(totale) : "";
  $("c-invia").disabled = !pezzi;
  $("c-invia").textContent = pezzi ? `Invia l'ordine · ${C.euro(totale)}` : "Scegli qualcosa dal menu";
}

async function inviaOrdine() {
  const { pren, email } = stato.attiva;
  const articoli = [...stato.carrello].filter(([, q]) => q > 0).map(([id, qta]) => ({ id, qta }));
  const b = $("c-invia");
  b.disabled = true;
  b.textContent = "Invio in corso…";
  $("c-ord-errore").hidden = true;
  try {
    const r = await chiama("ordina", { prenotazione: pren.id, email, articoli, consegna: $("c-consegna").value, note: $("c-note").value.trim() });
    stato.carrello = new Map();
    $("c-note").value = "";
    riassumiConsegna();
    notifica(`Ordine ${r.id} inviato! Te lo portiamo al posto ${pren.posto}.`);
    await caricaPrenotazione(pren.id, email, true);
    scheda("ordini");
  } catch (err) {
    $("c-ord-errore").textContent = err.message;
    $("c-ord-errore").hidden = false;
  } finally {
    disegnaCarrello();
  }
}

async function annullaPrenotazione() {
  const { pren, email } = stato.attiva;
  if (!confirm(`Vuoi davvero annullare la prenotazione del posto ${pren.posto} per ${C.dataLunga(pren.data)}?`)) return;
  const b = $("c-annulla");
  b.disabled = true;
  try {
    await chiama("annulla", { id: pren.id, email });
    notifica("Prenotazione annullata. Il posto torna libero.");
    await caricaPrenotazione(pren.id, email, true);
    if (pren.data === stato.data) caricaDisponibilita();
  } catch (err) {
    $("c-ann-errore").textContent = err.message;
    $("c-ann-errore").hidden = false;
  } finally {
    b.disabled = false;
  }
}

function avviaPollingOrdini() {
  clearInterval(stato.timerOrdini);
  stato.timerOrdini = setInterval(() => {
    if (!$("cliente").open || !stato.attiva || document.hidden) return;
    const { pren, email } = stato.attiva;
    caricaPrenotazione(pren.id, email, true);
  }, 20000);
}

/* ================================================================ Calendario */

function scaricaCalendario(pren) {
  const [a, z] = C.orariFascia(pren.fascia, imp());
  const giorno = pren.data.replace(/-/g, "");
  const hhmm = (m) => C.ora(m).replace(":", "") + "00";
  const adesso = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  const nome = cfg.nome || "Piscina";
  const testo = (s) => String(s).replace(/[\\;,]/g, (c) => "\\" + c).replace(/\n/g, "\\n");
  const ics = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Piscina//Prenotazioni//IT", "CALSCALE:GREGORIAN", "BEGIN:VEVENT",
    "UID:" + pren.id + "@piscina", "DTSTAMP:" + adesso,
    "DTSTART:" + giorno + "T" + hhmm(a), "DTEND:" + giorno + "T" + hhmm(z),
    "SUMMARY:" + testo(nome + " · posto " + pren.posto),
    "LOCATION:" + testo(cfg.indirizzo || ""),
    "DESCRIPTION:" + testo("Prenotazione " + pren.id + " · " + C.FASCE[pren.fascia].nome + " · " + C.euro(pren.prezzo) + " da pagare alla cassa"),
    "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
  const l = document.createElement("a");
  l.href = url;
  l.download = "piscina-" + pren.id + ".ics";
  document.body.appendChild(l);
  l.click();
  l.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/* ================================================================ Sezioni */

function disegnaSezioni() {
  const icone = {
    ombrellone: '<svg viewBox="0 0 54 54" class="tipo__ico" fill="none" stroke="#1a1815" stroke-width="1.2" stroke-linecap="round"><circle cx="27" cy="27" r="26" stroke="#d8cfc0"/><path d="M11 25a16 12 0 0 1 32 0z" fill="#7a1b29" stroke="none"/><path d="M21 25a6 12 0 0 1 12 0" fill="#f8f4ed" stroke="none"/><path d="M27 13v28M18 41h18"/></svg>',
    lettino: '<svg viewBox="0 0 54 54" class="tipo__ico" fill="none" stroke="#1a1815" stroke-width="1.2" stroke-linecap="round"><circle cx="27" cy="27" r="26" stroke="#d8cfc0"/><path d="M12 33h21l8-10"/><path d="M15 33v5M32 33v5"/><circle cx="39" cy="15" r="4" fill="#846634" stroke="none"/></svg>',
    daybed: '<svg viewBox="0 0 54 54" class="tipo__ico" fill="none" stroke="#1a1815" stroke-width="1.2" stroke-linecap="round"><circle cx="27" cy="27" r="26" stroke="#d8cfc0"/><rect x="15" y="13" width="24" height="28" fill="#efe9de"/><path d="M27 22v19M15 22h24"/><rect x="17.5" y="15" width="7.5" height="4.6" fill="#7a1b29" stroke="none"/><rect x="29" y="15" width="7.5" height="4.6" fill="#7a1b29" stroke="none"/></svg>',
    salotto: '<svg viewBox="0 0 54 54" class="tipo__ico" fill="none" stroke="#1a1815" stroke-width="1.2" stroke-linecap="round"><circle cx="27" cy="27" r="26" stroke="#d8cfc0"/><circle cx="27" cy="27" r="6"/><path d="M13 21a7 7 0 0 1 9-8l-1 5-3 3zM41 21a7 7 0 0 0-9-8l1 5 3 3zM13 33a7 7 0 0 0 9 8l-1-5-3-3zM41 33a7 7 0 0 1-9 8l1-5 3-3z" fill="#7a1b29" stroke="none"/></svg>',
    gazebo: '<svg viewBox="0 0 54 54" class="tipo__ico" fill="none" stroke="#1a1815" stroke-width="1.2" stroke-linecap="round"><circle cx="27" cy="27" r="26" stroke="#d8cfc0"/><path d="M12 15h30M14 15v24M40 15v24"/><path d="M14 16c5 8 4 14 0 21M40 16c-5 8-4 14 0 21" stroke="#846634"/><rect x="18.5" y="31" width="17" height="6" fill="#7a1b29" stroke="none"/></svg>',
  };
  const box = $("tipi");
  box.textContent = "";
  for (const tipo of Object.keys(C.TIPI)) {
    const posti = attivi().filter((p) => p.tipo === tipo);
    if (!posti.length) continue;
    const t = C.TIPI[tipo];
    const minG = Math.min(...posti.map((p) => C.prezzoPosto(p, "giornata", imp())));
    const minM = Math.min(...posti.map((p) => C.prezzoPosto(p, "mattina", imp())));
    const card = document.createElement("article");
    card.className = "tipo";
    card.innerHTML = `${icone[tipo]}<h3>${esc(t.nome)}</h3><p>${esc(t.descrizione)} Fino a ${t.persone} ${t.persone === 1 ? "persona" : "persone"} · ${posti.length} ${posti.length === 1 ? "posto" : "posti"}.</p>
      <div class="tipo__prezzi"><div>Giornata<strong>${posti.some((p) => C.prezzoPosto(p, "giornata", imp()) !== minG) ? "da " : ""}${C.euro(minG)}</strong></div><div>Mezza giornata<strong>${posti.some((p) => C.prezzoPosto(p, "mattina", imp()) !== minM) ? "da " : ""}${C.euro(minM)}</strong></div></div>
      <button type="button" class="btn btn--ghost btn--small">Vedili sulla mappa</button>`;
    card.querySelector("button").addEventListener("click", () => {
      stato.filtro = tipo;
      disegnaFiltri();
      aggiornaStati();
      deseleziona();
      $("mappa").scrollIntoView({ behavior: "smooth" });
    });
    box.appendChild(card);
  }

  const menu = stato.conf.menu.filter((m) => m.attivo);
  const cat = [...new Set(menu.map((m) => m.cat))];
  $("menu-vetrina").innerHTML = cat.map((c) => `<details open><summary><h3>${esc(c)}</h3></summary>${menu.filter((m) => m.cat === c).map((m) => `<div class="voce"><span>${esc(m.nome)}${m.desc ? `<small>${esc(m.desc)}</small>` : ""}</span><b>${C.euro(m.prezzo)}</b></div>`).join("")}</details>`).join("");
  piegaMenu();

  const i = imp();
  $("orari").innerHTML = [
    ["Apertura", `tutti i giorni, ${i.apertura}–${i.chiusura}`],
    ["Mattina", `${i.apertura}–${i.cambio}`],
    ["Pomeriggio", `${i.cambio}–${i.chiusura}`],
    ["Prenotazioni", i.giorniAnticipo ? `fino a ${i.giorniAnticipo} giorni prima` : "solo per oggi"],
    ["Mezza giornata", `${Math.round(i.fattoreMezza * 100)}% del prezzo della giornata`],
  ].map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("");
  $("regola-annulla").innerHTML = i.annullaFinoA
    ? `Puoi annullare online fino a ${i.annullaFinoA} ${i.annullaFinoA === 1 ? "ora" : "ore"} prima dell'inizio, da <em>Le mie prenotazioni</em>.`
    : "Puoi annullare online fino all'inizio della fascia, da <em>Le mie prenotazioni</em>.";
}

/** Sul telefono il menu è a fisarmonica, con la prima categoria aperta; altrove è tutto aperto. */
const TELEFONO = matchMedia("(max-width: 599px)");
function piegaMenu() {
  $("menu-vetrina").querySelectorAll("details").forEach((d, i) => { d.open = !TELEFONO.matches || i === 0; });
  $("c-opzioni").open = !TELEFONO.matches;
}
TELEFONO.addEventListener("change", piegaMenu);

function compilaRecapiti() {
  if (cfg.nome) {
    document.querySelectorAll("[data-nome]").forEach((e) => { e.textContent = cfg.nome; });
    document.title = "Piscina & Solarium · " + (cfg.nome.split("·")[0].trim() || cfg.nome);
  }
  document.querySelectorAll("[data-indirizzo]").forEach((e) => { e.textContent = cfg.indirizzo || ""; e.hidden = !cfg.indirizzo; });
  document.querySelectorAll("[data-mappa]").forEach((e) => {
    e.href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(cfg.indirizzo || "");
    e.closest("p").hidden = !cfg.indirizzo;
  });
  document.querySelectorAll("[data-telefono]").forEach((e) => { e.textContent = cfg.telefono || ""; e.href = "tel:" + String(cfg.telefono || "").replace(/[^\d+]/g, ""); e.hidden = !cfg.telefono; });
  document.querySelectorAll("[data-email]").forEach((e) => { e.textContent = cfg.email || ""; e.href = "mailto:" + (cfg.email || ""); e.hidden = !cfg.email; });
  document.querySelectorAll("[data-casa]").forEach((e) => { if (cfg.casa) e.href = cfg.casa; else e.hidden = true; });
  document.querySelectorAll("[data-dove]").forEach((e) => { e.hidden = !cfg.indirizzo; });
  $("anno").textContent = new Date().getFullYear();
}

/* ================================================================ Mini-mappa */

let sfondoMini = null;
if (document.fonts && document.fonts.load) document.fonts.load("13px 'Nothing You Could Do'").then(() => { sfondoMini = null; }, () => {});
/** I letti e gli ombrelloni a matita, sotto ai pallini di stato. */
function disegnaPostiMini(b, ox, oz, s) {
  const metti = (d, fn) => { b.save(); b.translate(ox + d.x * s, oz + d.z * s); b.scale(s, s); b.rotate(-(d.rot || 0)); fn(b); b.restore(); };
  for (const p of attivi()) metti(p, (c) => disegnaPosto(c, p.tipo, 1.9));
  for (const o of stato.scena.pianoOmbrelloni()) metti(o, (c) => { c.globalAlpha = 0.92; disegnaOmbrellone(c, 1.35, 1.9); });
}

function disegnaMinimappa() {
  const cv = $("minimappa");
  if (!stato.scena || cv.offsetParent === null) return;
  const W = 240, H = 170, dpr = Math.min(2, window.devicePixelRatio || 1);
  if (cv.width !== W * dpr) { cv.width = W * dpr; cv.height = H * dpr; sfondoMini = null; }
  const si = C.MAPPA.sito;
  const s = Math.min((W - 12) / (si.x1 - si.x0), (H - 30) / (si.z1 - si.z0 + 0.9));
  const ox = W / 2 - ((si.x0 + si.x1) / 2) * s, oz = H / 2 + 5 - ((si.z0 + si.z1 + 0.9) / 2) * s;
  const X = (x) => ox + x * s, Z = (z) => oz + z * s;
  const g = cv.getContext("2d");
  if (!sfondoMini) {
    /* Lo stesso disegno a mano della vista "Pianta", in piccolo. */
    sfondoMini = document.createElement("canvas");
    sfondoMini.width = W * dpr; sfondoMini.height = H * dpr;
    const b = sfondoMini.getContext("2d");
    b.scale(dpr, dpr);
    b.fillStyle = CARTA; b.fillRect(0, 0, W, H);
    b.save();
    b.translate(ox, oz); b.scale(s, s);
    disegnaBase(b, { spess: 1.9, fine: false });
    b.restore();
    b.fillStyle = "#26211e"; b.textAlign = "left";
    b.font = "13px " + CORSIVO; b.fillText("La piscina", 9, 15);
    b.font = "11px " + CORSIVO; b.textAlign = "right"; b.fillText("N ↑", W - 9, 14);
    disegnaPostiMini(b, ox, oz, s);
  }
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, cv.width, cv.height);
  g.drawImage(sfondoMini, 0, 0);
  g.scale(dpr, dpr);
  const colori = { libero: "#3f8f5f", parziale: "#c08a2b", occupato: "#a8323e", filtrato: "#b3aa9c" };
  const stati = statiScena();
  for (const p of attivi()) {
    const sel = p.id === stato.selezionato;
    g.beginPath();
    g.arc(X(p.x), Z(p.z + (p.tipo === "ombrellone" ? Math.cos(p.rot || 0) * 0.45 : 0)), sel ? 4.4 : 3.1, 0, Math.PI * 2);
    g.fillStyle = sel ? "#d9b25e" : colori[stati[p.id]] || colori.libero;
    g.fill();
    g.lineWidth = sel ? 1.6 : 0.8;
    g.strokeStyle = sel ? "#1a1815" : "rgba(248,244,237,0.9)";
    g.stroke();
  }
  const cam = stato.scena.statoCamera();
  if (cam.pov) {
    const x = X(cam.x), z = Z(cam.z);
    const half = Math.atan(Math.tan((cam.fov * Math.PI) / 360) * cam.aspect);
    const r = 46;
    const a0 = Math.PI / 2 - cam.yaw;
    g.beginPath();
    g.moveTo(x, z);
    g.arc(x, z, r, a0 - half, a0 + half);
    g.closePath();
    const gr = g.createRadialGradient(x, z, 2, x, z, r);
    gr.addColorStop(0, "rgba(201,160,80,0.7)");
    gr.addColorStop(1, "rgba(201,160,80,0)");
    g.fillStyle = gr;
    g.fill();
    g.beginPath(); g.arc(x, z, 3.5, 0, Math.PI * 2); g.fillStyle = "#1a1815"; g.fill();
  }
  stato.mini = { X, Z, s, ox, oz };
}

/* ================================================================ Pannello su telefono */

/* Le stesse condizioni di style.css: pannello a scomparsa, e telefono tenuto in orizzontale. */
function isStretto() { return matchMedia("(max-width: 900px) and (min-height: 501px), (max-width: 599px)").matches; }
function isSteso() { return matchMedia("(max-height: 500px) and (min-width: 600px)").matches; }

/** Quanti pixel della scena sono coperti dai comandi, sopra e sotto: la mappa si inquadra in mezzo. */
function marginiScena() {
  if (!isStretto() && !isSteso()) return null;
  const s = $("scena").getBoundingClientRect();
  return {
    /* Qualche pixel in più sopra: ci stanno i codici della fila più lontana. */
    su: document.querySelector(".hud--alto").getBoundingClientRect().bottom - s.top + 14,
    giu: s.bottom - document.querySelector(".hud--sole").getBoundingClientRect().top,
  };
}

function altezzaPannello(h) {
  $("pannello").dataset.altezza = h;
  if (h === "basso") $("pannello").scrollTop = 0;
}

/** Il pannello segue il dito, poi si ferma aperto o chiuso secondo il gesto. */
function trascinaPannello() {
  const p = $("pannello");
  let g = null;
  p.addEventListener("touchstart", (e) => {
    if (!isStretto() || e.touches.length > 1) return;
    const testa = !!e.target.closest("#maniglia, #sbircia");
    /* Dal contenuto si chiude solo tirando giù quando è già in cima. */
    if (!testa && (p.scrollTop > 0 || e.target.closest("input, select, textarea"))) return;
    const corsa = p.offsetHeight - $("maniglia").getBoundingClientRect().height - 60;
    g = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: performance.now(), testa, alto: p.dataset.altezza === "alto", corsa, dy: 0, mio: testa };
  }, { passive: true });
  p.addEventListener("touchmove", (e) => {
    if (!g) return;
    const dy = e.touches[0].clientY - g.y, dx = e.touches[0].clientX - g.x;
    if (!g.mio) {
      if (dy < 6 && Math.abs(dx) < 10) return;
      if (dy < 6 || Math.abs(dx) > dy || p.scrollTop > 0) { g = null; return; }
      g.mio = true;
    }
    if (e.cancelable) e.preventDefault();
    g.dy = dy;
    p.style.transition = "none";
    p.style.transform = g.alto ? `translateY(${Math.max(0, dy)}px)` : `translateY(calc(100% - var(--peek) + ${Math.max(-g.corsa, Math.min(12, dy))}px))`;
  }, { passive: false });
  const fine = () => {
    if (!g) return;
    const { dy, t, alto } = g, veloce = Math.abs(dy) / Math.max(1, performance.now() - t) > 0.5;
    g = null;
    p.style.transition = p.style.transform = "";
    if (Math.abs(dy) > (veloce ? 20 : 90)) altezzaPannello(dy < 0 ? "alto" : "basso");
    else altezzaPannello(alto ? "alto" : "basso");
  };
  p.addEventListener("touchend", fine);
  p.addEventListener("touchcancel", fine);
}

function aggiornaSbircia() {
  const box = $("sbircia");
  const p = trovaPosto(stato.selezionato);
  if (stato.vp === "posto" && p) {
    const libero = statoPosto(p.id) === "libero";
    box.innerHTML = `<span class="riepilogo__id">${esc(p.id)}</span><span class="sbircia__testo"><strong>${esc(C.TIPI[p.tipo].breve)} ${esc(p.id)} · ${C.euro(C.prezzoPosto(p, stato.fascia, imp()))}</strong>${libero ? "Libero" : "Occupato"} · ${esc(C.FASCE[stato.fascia].breve.toLowerCase())}</span>${libero ? '<button type="button" class="btn btn--primary btn--small" data-sb="prenota">Prenota</button>' : ""}`;
  } else {
    const liberi = attivi().filter((x) => statoPosto(x.id) === "libero").length;
    box.innerHTML = `<span class="sbircia__testo"><strong>Tocca un posto</strong>${liberi} liberi · ${esc(C.dataBreve(stato.data))}, ${esc(C.FASCE[stato.fascia].breve.toLowerCase())}</span><button type="button" class="btn btn--ghost btn--small" data-sb="elenco">Elenco</button>`;
  }
}

/* ================================================================ Eventi */

function collegaEventi() {
  document.querySelectorAll("#fasce [data-fascia]").forEach((b) => b.addEventListener("click", () => cambiaFascia(b.dataset.fascia)));
  document.querySelectorAll(".hud--viste [data-vista]").forEach((b) => b.addEventListener("click", () => {
    if (!stato.scena) return;
    stato.scena.vista(b.dataset.vista);
  }));
  $("schermo-intero").addEventListener("click", () => {
    const el = document.querySelector(".esperienza");
    if (document.fullscreenElement) document.exitFullscreen();
    else if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
  });

  const ora = $("ora");
  ora.addEventListener("input", () => { fermaGiornata(); stato.ora = parseFloat(ora.value); aggiornaOra(); });
  $("sole-play").addEventListener("click", () => (stato.animaSole ? fermaGiornata() : animaGiornata()));

  document.querySelectorAll("[data-vai]").forEach((b) => b.addEventListener("click", () => {
    const v = b.dataset.vai;
    if (v === "intro") deseleziona(); else mostraVista(v);
  }));
  $("p-prenota").addEventListener("click", apriPrenotazione);
  $("p-vista").addEventListener("click", () => {
    if (!stato.scena || !stato.selezionato) return;
    if (stato.scena.inVistaPosto()) stato.scena.esciVistaPosto();
    else stato.scena.vistaPosto(stato.selezionato);
  });
  $("pov-esci").addEventListener("click", () => stato.scena && stato.scena.esciVistaPosto());
  $("pov-prec").addEventListener("click", () => vicino(-1));
  $("pov-succ").addEventListener("click", () => vicino(1));
  $("form-prenota").addEventListener("submit", inviaPrenotazione);
  $("form-prenota").addEventListener("input", (e) => {
    const err = $("form-prenota").querySelector(`[data-err="${e.target.name}"]`);
    if (err) err.textContent = "";
    e.target.removeAttribute("aria-invalid");
  });
  $("ok-ordina").addEventListener("click", () => stato.ultima && apriCliente({ id: stato.ultima.pren.id, email: stato.ultima.email, scheda: "ordina" }));
  $("ok-calendario").addEventListener("click", () => stato.ultima && scaricaCalendario(stato.ultima.pren));

  /* Pannello a scomparsa sul telefono. */
  $("maniglia").addEventListener("click", () => altezzaPannello($("pannello").dataset.altezza === "alto" ? "basso" : "alto"));
  $("sbircia").addEventListener("click", (e) => {
    const b = e.target.closest("[data-sb]");
    if (b && b.dataset.sb === "prenota") { apriPrenotazione(); return; }
    altezzaPannello("alto");
  });
  trascinaPannello();
  $("scena").addEventListener("pointerdown", (e) => { if (e.target.closest("canvas") && isStretto() && stato.scena) altezzaPannello("basso"); });
  if (!document.fullscreenEnabled) $("schermo-intero").hidden = true;

  /* Il menu delle sezioni sul telefono. */
  const voci = (aperte) => { document.querySelector(".site-header").classList.toggle("is-aperta", aperte); $("apri-voci").setAttribute("aria-expanded", String(aperte)); };
  $("apri-voci").addEventListener("click", () => voci($("apri-voci").getAttribute("aria-expanded") !== "true"));
  document.addEventListener("click", (e) => { if (!e.target.closest("#apri-voci")) voci(false); });
  $("cliente").addEventListener("close", () => { if (stato.scena) stato.scena.pausa = false; });

  /* Mini-mappa: un clic sceglie il posto più vicino. */
  $("minimappa").addEventListener("click", (e) => {
    if (!stato.mini) return;
    const r = e.currentTarget.getBoundingClientRect();
    /* La mini-mappa è disegnata a 240×170 ma su schermi medi è mostrata più piccola. */
    const kx = 240 / r.width, kz = 170 / r.height;
    const x = ((e.clientX - r.left) * kx - stato.mini.ox) / stato.mini.s, z = ((e.clientY - r.top) * kz - stato.mini.oz) / stato.mini.s;
    let best = null, d = 2.6;
    for (const p of attivi()) {
      const dd = Math.hypot(p.x - x, p.z - z);
      if (dd < d) { d = dd; best = p; }
    }
    if (!best) return;
    seleziona(best.id, { vista: true });
  });

  /* Area cliente. */
  $("c-opzioni").addEventListener("change", riassumiConsegna);
  $("apri-mie").addEventListener("click", () => apriCliente({}));
  $("bar-ordina").addEventListener("click", () => {
    const oggiMie = leggiMie().filter((m) => m.data === oggi() && m.stato !== "Annullata");
    if (oggiMie.length === 1) apriCliente({ id: oggiMie[0].id, email: oggiMie[0].email, scheda: "ordina" });
    else {
      apriCliente({});
      if (!leggiMie().length) notifica("Per ordinare al posto serve una prenotazione: scegli un posto sulla mappa.");
    }
  });
  $("cliente").addEventListener("click", (e) => {
    if (e.target === $("cliente") || e.target.closest("[data-chiudi]")) $("cliente").close();
  });
  $("cliente").addEventListener("close", () => clearInterval(stato.timerOrdini));
  $("form-cerca").addEventListener("submit", (e) => {
    e.preventDefault();
    const id = $("c-codice").value.trim(), email = $("c-email").value.trim();
    if (!id || !C.emailValida(email)) {
      $("c-errore").textContent = "Scrivi il codice della prenotazione e l'email usata per prenotare.";
      $("c-errore").hidden = false;
      return;
    }
    caricaPrenotazione(id, email);
  });
  $("c-indietro").addEventListener("click", () => { paginaCliente("accesso"); disegnaSalvate(); });
  document.querySelectorAll("#cliente [data-scheda]").forEach((b) => b.addEventListener("click", () => scheda(b.dataset.scheda)));
  $("c-menu").addEventListener("click", (e) => {
    const riga = e.target.closest("[data-art]");
    if (!riga) return;
    const id = riga.dataset.art;
    const q = stato.carrello.get(id) || 0;
    if (e.target.closest("[data-piu]")) stato.carrello.set(id, Math.min(20, q + 1));
    else if (e.target.closest("[data-meno]")) stato.carrello.set(id, Math.max(0, q - 1));
    else return;
    disegnaCarrello();
  });
  $("c-invia").addEventListener("click", inviaOrdine);
  $("c-annulla").addEventListener("click", annullaPrenotazione);
  $("c-calendario").addEventListener("click", () => stato.attiva && scaricaCalendario(stato.attiva.pren));
  $("c-mappa").addEventListener("click", async () => {
    const p = stato.attiva && stato.attiva.pren;
    if (!p) return;
    $("cliente").close();
    $("mappa").scrollIntoView({ behavior: "smooth" });
    if (p.data !== stato.data && p.data >= oggi()) await cambiaData(p.data);
    if (trovaPosto(p.posto)) seleziona(p.posto, { vola: true });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && stato.scena && stato.scena.inVistaPosto() && !$("cliente").open) stato.scena.esciVistaPosto();
  });
  window.addEventListener("resize", () => { sfondoMini = null; });
}

function aggiornaOra() {
  const v = stato.ora;
  $("ora").value = v;
  $("ora-txt").textContent = C.ora(v * 60);
  const sole = C.posizioneSole(stato.data, v, imp()).altezza > 0;
  $("sole-icona").textContent = sole ? "☀" : "☾";
  if (stato.scena) stato.scena.setOra(v, stato.data);
  segnaOraSole();
}

function animaGiornata() {
  const fine = C.minuti(imp().chiusura) / 60 + 1.5;
  if (stato.ora >= fine - 0.25) stato.ora = C.minuti(imp().apertura) / 60 - 1;
  $("sole-play").classList.add("is-on");
  let t0 = null;
  const da = stato.ora, durata = (fine - da) * 1300;
  const passo = (t) => {
    if (!stato.animaSole) return;
    if (t0 === null) t0 = t;
    const k = Math.min(1, (t - t0) / durata);
    stato.ora = Math.round((da + (fine - da) * k) * 100) / 100;
    aggiornaOra();
    if (k < 1) requestAnimationFrame(passo); else fermaGiornata();
  };
  stato.animaSole = true;
  requestAnimationFrame(passo);
}

function fermaGiornata() {
  stato.animaSole = false;
  $("sole-play").classList.remove("is-on");
}

function mostraVista(v) {
  stato.vp = v;
  document.querySelectorAll("#pannello [data-vp]").forEach((el) => { el.hidden = el.dataset.vp !== v; });
  if (v === "intro") disegnaElenco();
  aggiornaSbircia();
  if (!isStretto()) $("pannello").scrollTop = 0;
}

/* ================================================================ Piccole utilità */

function oraBreve(m) { return m % 60 ? C.ora(m).replace(/^0/, "") : String(Math.floor(m / 60)); }

function imp() { return stato.conf ? stato.conf.impostazioni : C.IMPOSTAZIONI_PREDEFINITE; }
function oggi() { return C.isoData(new Date()); }
function attivi() { return stato.conf ? stato.conf.layout.filter((p) => p.attivo !== false) : []; }
function trovaPosto(id) { return attivi().find((p) => p.id === id) || null; }

function ordinati() {
  return attivi().slice().sort((a, b) => {
    const fa = ORDINE_FILE.indexOf(a.fila), fb = ORDINE_FILE.indexOf(b.fila);
    if (fa !== fb) return (fa < 0 ? 99 : fa) - (fb < 0 ? 99 : fb) || a.fila.localeCompare(b.fila);
    return a.id.localeCompare(b.id, "it", { numeric: true });
  });
}

function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function leggiJson(k, def) {
  try { const v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? def : v; } catch (e) { return def; }
}
function salvaJson(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* spazio pieno o bloccato */ } }

let timerNotifica = null;
function notifica(testo, ms = 4200) {
  const n = $("notifica");
  const ospite = $("cliente").open ? $("cliente") : document.body;
  if (n.parentNode !== ospite) ospite.appendChild(n);
  n.textContent = testo;
  n.hidden = false;
  clearTimeout(timerNotifica);
  timerNotifica = setTimeout(() => { n.hidden = true; }, ms);
}

let timerAvviso = null;
function avvisoLive(testo) {
  const n = $("avviso-live");
  n.textContent = testo;
  n.hidden = false;
  clearTimeout(timerAvviso);
  timerAvviso = setTimeout(() => { n.hidden = true; }, 4500);
}

/** Una pioggia di coriandoli quando la prenotazione va a buon fine. */
function coriandoli() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const c = document.createElement("canvas");
  c.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:90;width:100%;height:100%";
  document.body.appendChild(c);
  const g = c.getContext("2d");
  c.width = innerWidth; c.height = innerHeight;
  const colori = ["#7a1b29", "#846634", "#efe9de", "#1a1815", "#c9a27e"];
  const pezzi = Array.from({ length: 120 }, () => ({
    x: c.width * (0.3 + Math.random() * 0.4), y: c.height * 0.35, vx: (Math.random() - 0.5) * 12, vy: -Math.random() * 12 - 4,
    r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.3, w: 6 + Math.random() * 6, col: colori[Math.floor(Math.random() * colori.length)],
  }));
  let t = 0;
  const passo = () => {
    g.clearRect(0, 0, c.width, c.height);
    pezzi.forEach((p) => {
      p.vy += 0.35; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.col; g.fillRect(-p.w / 2, -p.w / 4, p.w, p.w / 2); g.restore();
    });
    if (++t < 140) requestAnimationFrame(passo); else c.remove();
  };
  requestAnimationFrame(passo);
}
