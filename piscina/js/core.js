/* =============================================================================
   Piscina: dati e regole condivise da sito, area riservata e modalità demo.
   - MAPPA: la pianta dell'area piscina in metri (x verso est, z verso sud,
     origine al centro della vasca). La scena 3D e la mini-mappa la disegnano.
   - TIPI di posto, FASCE orarie, menu e impostazioni predefinite.
   - Le regole: quando due prenotazioni si sovrappongono, quanto costa un posto,
     dove si trova il sole a una certa ora.
   Lo script di Google (backend/Code.gs) applica le stesse regole.
   ============================================================================= */

/* ------------------------------------------------------------------ Pianta */

export const MAPPA = {
  /* La terrazza: il perimetro pavimentato in pietra. */
  sito: { x0: -13.4, x1: 12.6, z0: -8.0, z1: 8.0 },

  /* L'acqua: un rettangolo, con i gradini per scendere al centro del lato sud. */
  vasca: { x0: -7.2, x1: 7.2, z0: -3.2, z1: 3.2 },
  gradini: { x0: -1.5, x1: 1.5 },

  /* Il bancone del bar, con gli sgabelli sul lato sud. */
  bar: { x0: 7.75, x1: 12.15, z0: 5.05, z1: 6.15 },

  /* Il muretto curvo nell'angolo nord-est: un quarto di cerchio attorno alla palma grande. */
  angolo: { r: 2.9 },

  /* Palme in vaso: x, z, vaso ("quadro" o "tondo"), scala. */
  palme: [
    { x: -8.35, z: -6.45, vaso: "quadro", s: 1.0 },
    { x: -1.55, z: -6.45, vaso: "quadro", s: 1.08 },
    { x: 5.05, z: -6.45, vaso: "quadro", s: 1.02 },
    { x: 11.15, z: -6.65, vaso: "tondo", s: 1.22 },
    { x: -8.45, z: 6.35, vaso: "quadro", s: 1.05 },
    { x: 6.6, z: 6.35, vaso: "quadro", s: 0.98 },
    { x: -0.9, z: 6.1, vaso: "tondo", s: 0.78 },
  ],
  /* Fioriere in pietra con arbusti fioriti. */
  fioriere: [
    { x0: 11.45, x1: 12.45, z0: -4.9, z1: 4.4 },
    { x0: -13.25, x1: -9.35, z0: 5.6, z1: 7.85 },
    { x0: -13.25, x1: -9.55, z0: -7.85, z1: -6.75 },
  ],
  /* Lanterne con la candela, appoggiate a terra. */
  lanterne: [[-7.9, -3.7], [7.75, -3.75], [-7.85, 3.75], [2.05, 3.95], [-2.05, 3.95], [7.75, 4.1]],

  /* I punti di riferimento usati per le distanze mostrate ai clienti. */
  punti: {
    bar: [9.95, 6.7],
    gradini: [0, 3.2],
  },
};

/* --------------------------------------------------------------- Geometria */

export function dentro(poligono, x, z) {
  let c = false;
  for (let i = 0, j = poligono.length - 1; i < poligono.length; j = i++) {
    const [xi, zi] = poligono[i], [xj, zj] = poligono[j];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
}

export function distanzaDalBordo(poligono, x, z) {
  let min = Infinity;
  for (let i = 0, j = poligono.length - 1; i < poligono.length; j = i++) {
    const [ax, az] = poligono[j], [bx, bz] = poligono[i];
    const dx = bx - ax, dz = bz - az;
    const l2 = dx * dx + dz * dz || 1;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2));
    const px = ax + t * dx - x, pz = az + t * dz - z;
    min = Math.min(min, Math.hypot(px, pz));
  }
  return min;
}

/** Il punto del bordo più vicino a (x, z). */
export function puntoPiuVicino(poligono, x, z) {
  let best = null, min = Infinity;
  for (let i = 0, j = poligono.length - 1; i < poligono.length; j = i++) {
    const [ax, az] = poligono[j], [bx, bz] = poligono[i];
    const dx = bx - ax, dz = bz - az;
    const l2 = dx * dx + dz * dz || 1;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2));
    const px = ax + t * dx, pz = az + t * dz;
    const d = Math.hypot(px - x, pz - z);
    if (d < min) { min = d; best = [px, pz]; }
  }
  return best;
}

/** I quattro angoli di un rettangolo { x0, x1, z0, z1 }. */
export function angoli(r) { return [[r.x0, r.z0], [r.x1, r.z0], [r.x1, r.z1], [r.x0, r.z1]]; }

export const VASCA = angoli(MAPPA.vasca);

/** L'angolo con cui un posto in (x, z) guarda dritto verso l'acqua. */
export function versoLaVasca(x, z) {
  const [px, pz] = dentro(VASCA, x, z) ? [0, 0] : puntoPiuVicino(VASCA, x, z);
  return Math.atan2(px - x, pz - z);
}

/* ------------------------------------------------------------- Tipi di posto */

/* "gazebo" è il nome interno delle cabane: resta così perché è scritto nelle prenotazioni già salvate. */
export const TIPI = {
  ombrellone: {
    nome: "Ombrellone + 2 lettini", breve: "Ombrellone", persone: 2, prezzo: 30, raggio: 1.3,
    descrizione: "Due lettini affiancati con i cuscini, l'ombrellone bordeaux e un tavolino in pietra.",
  },
  lettino: {
    nome: "Lettino singolo", breve: "Lettino", persone: 1, prezzo: 12, raggio: 0.95,
    descrizione: "Un lettino imbottito a bordo vasca, con il suo tavolino.",
  },
  daybed: {
    nome: "Daybed matrimoniale", breve: "Daybed", persone: 2, prezzo: 70, raggio: 1.45,
    descrizione: "Un grande letto da giorno per due, con i cuscini e la vista piena sulla vasca.",
  },
  salotto: {
    nome: "Salottino con 4 poltrone", breve: "Salottino", persone: 4, prezzo: 50, raggio: 1.85,
    descrizione: "Quattro poltrone attorno a un tavolo in pietra, per stare in compagnia.",
  },
  gazebo: {
    nome: "Cabana privata", breve: "Cabana", persone: 4, prezzo: 100, raggio: 2.1,
    descrizione: "Una cabana riservata con le tende in lino, un grande letto e i cuscini bordeaux.",
  },
};

export const FASCE = {
  giornata: { nome: "Giornata intera", breve: "Giornata" },
  mattina: { nome: "Mattina", breve: "Mattina" },
  pomeriggio: { nome: "Pomeriggio", breve: "Pomeriggio" },
};

export const STATI_PRENOTAZIONE = ["Confermata", "Arrivato", "Annullata"];
export const STATI_ORDINE = ["Nuovo", "In preparazione", "Consegnato", "Annullato"];

/* ------------------------------------------------------- Valori predefiniti */

export const IMPOSTAZIONI_PREDEFINITE = {
  apertura: "09:00",
  cambio: "13:30",          // fine della mattina e inizio del pomeriggio
  chiusura: "19:00",
  fattoreMezza: 0.6,        // mezza giornata = 60% del prezzo della giornata
  giorniAnticipo: 30,       // fino a quanti giorni prima si può prenotare
  ordiniAttivi: true,       // i clienti possono ordinare dal sito
  annullaFinoA: 2,          // ore prima dell'inizio entro cui il cliente può annullare
  nord: 0,                  // gradi: rotazione del nord rispetto all'alto della pianta
  latitudine: 41.9,
  longitudine: 12.5,
};

export const MENU_PREDEFINITO = [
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

/** La disposizione iniziale dei posti (la stessa di LAYOUT_PREDEFINITO in backend/Code.gs). */
export function layoutPredefinito() {
  const posti = [];
  const aggiungi = (id, tipo, x, z, rot, prezzo) => {
    posti.push({ id, tipo, fila: id.charAt(0), x, z, rot: arrotonda(rot, 3), prezzo: prezzo || TIPI[tipo].prezzo, attivo: true });
  };
  /* A: la zona lounge a nord. Due letti vicini si dividono l'ombrellone che sta in mezzo. */
  [-6.3, -3.4, 0.3, 3.2, 6.9].forEach((x, i) => aggiungi("A" + (i + 1), "ombrellone", x, -6.05, 0));
  /* B: i lettini singoli sul lato est, con la testa verso le fioriere. */
  [-3.7, -2.0, -0.3, 1.4, 3.1].forEach((z, i) => aggiungi("B" + (i + 1), "lettino", 9.7, z, -Math.PI / 2));
  /* C: la cabana, aperta verso l'acqua. */
  aggiungi("C1", "gazebo", -11.0, -3.15, Math.PI / 2);
  /* D: i daybed a sud, con un ombrellone a ciascun capo. */
  aggiungi("D1", "ombrellone", -6.6, 6.0, Math.PI);
  aggiungi("D2", "daybed", -3.35, 6.0, Math.PI);
  aggiungi("D3", "daybed", 1.55, 6.0, Math.PI);
  aggiungi("D4", "ombrellone", 4.8, 6.0, Math.PI);
  /* S: il salottino. */
  aggiungi("S1", "salotto", -10.95, 2.35, Math.PI / 2);
  return posti;
}

export const NOMI_FILE = {
  A: "Zona lounge",
  B: "Lettini a bordo vasca",
  C: "Cabana",
  D: "Terrazza dei daybed",
  S: "Salottino",
};

/* ------------------------------------------------------------------- Regole */

/** Due fasce si sovrappongono se una delle due è la giornata intera o se sono uguali. */
export function fasceInConflitto(a, b) {
  return a === "giornata" || b === "giornata" || a === b;
}

/** Il prezzo di un posto per una fascia. */
export function prezzoPosto(posto, fascia, imp) {
  const base = Number(posto && posto.prezzo) || (TIPI[posto && posto.tipo] || {}).prezzo || 0;
  if (fascia === "giornata") return base;
  const f = Number((imp || IMPOSTAZIONI_PREDEFINITE).fattoreMezza) || 0.6;
  return Math.round(base * f * 2) / 2; // arrotondato a 50 centesimi
}

/** Gli orari di una fascia, come minuti dalla mezzanotte. */
export function orariFascia(fascia, imp) {
  const i = imp || IMPOSTAZIONI_PREDEFINITE;
  const a = minuti(i.apertura), c = minuti(i.cambio), z = minuti(i.chiusura);
  if (fascia === "mattina") return [a, c];
  if (fascia === "pomeriggio") return [c, z];
  return [a, z];
}

export function etichettaFascia(fascia, imp) {
  const [a, b] = orariFascia(fascia, imp);
  return FASCE[fascia].nome + " · " + ora(a) + "–" + ora(b);
}

/** Le fasce ancora prenotabili per quella data (oggi esclude quelle già finite). */
export function fascePrenotabili(dataIso, imp, adesso = new Date()) {
  const oggi = isoData(adesso);
  if (dataIso < oggi) return [];
  if (dataIso > oggi) return ["giornata", "mattina", "pomeriggio"];
  const m = adesso.getHours() * 60 + adesso.getMinutes();
  return ["giornata", "mattina", "pomeriggio"].filter((f) => orariFascia(f, imp)[1] - 30 > m);
}

/** Le distanze a piedi (in linea d'aria) dai punti di interesse. */
export function distanze(posto) {
  const acqua = distanzaDalBordo(VASCA, posto.x, posto.z);
  const d = (p) => Math.round(Math.hypot(p[0] - posto.x, p[1] - posto.z));
  return {
    acqua: Math.max(1, Math.round(acqua)),
    gradini: d(MAPPA.punti.gradini),
    bar: d(MAPPA.punti.bar),
  };
}

/** Problemi di posizione di un posto (per l'editor della disposizione). */
export function problemiPosto(posto, tutti) {
  const out = [];
  const r = (TIPI[posto.tipo] || TIPI.ombrellone).raggio;
  if (dentro(VASCA, posto.x, posto.z) || distanzaDalBordo(VASCA, posto.x, posto.z) < r * 0.75) {
    if (dentro(VASCA, posto.x, posto.z)) out.push("è dentro la vasca");
    else out.push("è troppo vicino al bordo della vasca");
  }
  const s = MAPPA.sito;
  if (posto.x < s.x0 + 0.5 || posto.x > s.x1 - 0.5 || posto.z < s.z0 + 0.5 || posto.z > s.z1 - 0.5) out.push("è fuori dalla terrazza");
  const sopra = (b) => posto.x > b.x0 - r * 0.6 && posto.x < b.x1 + r * 0.6 && posto.z > b.z0 - r * 0.6 && posto.z < b.z1 + r * 0.6;
  if (sopra(MAPPA.bar)) out.push("è sopra il bancone del bar");
  if (MAPPA.fioriere.some(sopra)) out.push("è sopra una fioriera");
  if (MAPPA.palme.some((p) => Math.hypot(p.x - posto.x, p.z - posto.z) < r * 0.6 + 0.4)) out.push("è sopra una palma");
  for (const altro of tutti || []) {
    if (altro === posto || altro.id === posto.id || altro.attivo === false) continue;
    const r2 = (TIPI[altro.tipo] || TIPI.ombrellone).raggio;
    if (Math.hypot(altro.x - posto.x, altro.z - posto.z) < (r + r2) * 0.82) {
      out.push("si sovrappone a " + altro.id);
    }
  }
  return out;
}

/* ---------------------------------------------------------------------- Sole */

/**
 * La posizione del sole: altezza sull'orizzonte e azimut (da nord, in senso
 * orario), in radianti. Una formula approssimata ma più che sufficiente per
 * capire dove batte il sole e dove fa ombra.
 */
export function posizioneSole(dataIso, oreDecimali, imp) {
  const i = imp || IMPOSTAZIONI_PREDEFINITE;
  const lat = ((Number(i.latitudine) || 41.9) * Math.PI) / 180;
  const lon = Number(i.longitudine) || 12.5;
  const d = new Date((dataIso || isoData(new Date())) + "T12:00:00");
  const inizio = new Date(d.getFullYear(), 0, 1, 12);
  const n = Math.round((d - inizio) / 86400000) + 1;
  const decl = ((23.44 * Math.PI) / 180) * Math.sin(((2 * Math.PI) / 365) * (284 + n));
  /* Ora legale in Italia: dall'ultima domenica di marzo all'ultima di ottobre. */
  const legale = oraLegale(d);
  const B = ((2 * Math.PI) / 365) * (n - 81);
  const eqTempo = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B); // minuti
  const solare = oreDecimali - (legale ? 1 : 0) + (lon - 15) / 15 + eqTempo / 60;
  const H = ((solare - 12) * 15 * Math.PI) / 180;
  const sinEl = Math.sin(lat) * Math.sin(decl) + Math.cos(lat) * Math.cos(decl) * Math.cos(H);
  const el = Math.asin(Math.max(-1, Math.min(1, sinEl)));
  const az = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(lat) - Math.tan(decl) * Math.cos(lat)) + Math.PI;
  return { altezza: el, azimut: az };
}

/** L'ora del pomeriggio in cui la luce è più bella: il sole basso, prima del tramonto. */
export function oraDorata(dataIso, imp) {
  for (let h = 20.5; h > 12; h -= 0.25) if (posizioneSole(dataIso, h, imp).altezza > 0.215) return h;
  return 12;
}

/** La direzione verso il sole nel sistema della mappa (x est, y su, z sud). */
export function direzioneSole(dataIso, oreDecimali, imp) {
  const i = imp || IMPOSTAZIONI_PREDEFINITE;
  const { altezza, azimut } = posizioneSole(dataIso, oreDecimali, i);
  const az = azimut - ((Number(i.nord) || 0) * Math.PI) / 180;
  const c = Math.cos(altezza);
  return { x: Math.sin(az) * c, y: Math.sin(altezza), z: -Math.cos(az) * c, altezza };
}

function oraLegale(d) {
  const y = d.getFullYear();
  const ultimaDomenica = (mese) => {
    const t = new Date(y, mese + 1, 0);
    t.setDate(t.getDate() - t.getDay());
    return t;
  };
  return d >= ultimaDomenica(2) && d < ultimaDomenica(9);
}

/* ------------------------------------------------------------------- Utilità */

export function minuti(hhmm) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm || ""));
  return m ? parseInt(m[1], 10) * 60 + parseInt(m[2], 10) : 0;
}

export function ora(min) {
  const h = Math.floor(min / 60), m = Math.round(min % 60);
  return String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0");
}

export function isoData(d) {
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}

export function aggiungiGiorni(iso, n) {
  const d = new Date(iso + "T12:00:00");
  d.setDate(d.getDate() + n);
  return isoData(d);
}

export function dataLunga(iso) {
  if (!iso) return "";
  const d = new Date(iso + "T12:00:00");
  try {
    return d.toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "long" });
  } catch (e) { return iso; }
}

export function dataBreve(iso) {
  if (!iso) return "";
  const d = new Date(iso + "T12:00:00");
  try {
    return d.toLocaleDateString("it-IT", { weekday: "short", day: "numeric", month: "short" });
  } catch (e) { return iso; }
}

const formatoEuro = (() => {
  try { return new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR" }); } catch (e) { return null; }
})();

export function euro(n) {
  const v = Number(n) || 0;
  if (formatoEuro) return formatoEuro.format(v).replace(",00", "");
  return "€ " + v.toFixed(2).replace(".", ",").replace(",00", "");
}

export function arrotonda(n, cifre) {
  const f = Math.pow(10, cifre);
  return Math.round(n * f) / f;
}

export function emailValida(s) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(s || "").trim());
}

/** Normalizza una disposizione arrivata dall'esterno (foglio, archivio locale). */
export function normalizzaLayout(lista) {
  if (!Array.isArray(lista)) return layoutPredefinito();
  const visti = new Set();
  return lista
    .filter((p) => p && typeof p.id === "string" && p.id.trim() && TIPI[p.tipo])
    .map((p) => ({
      id: p.id.trim().slice(0, 12),
      tipo: p.tipo,
      fila: String(p.fila || "").slice(0, 2).toUpperCase() || p.id.trim().charAt(0).toUpperCase(),
      x: arrotonda(Number(p.x) || 0, 2),
      z: arrotonda(Number(p.z) || 0, 2),
      rot: arrotonda(Number(p.rot) || 0, 3),
      prezzo: Math.max(0, Number(p.prezzo) || TIPI[p.tipo].prezzo),
      attivo: p.attivo !== false,
      note: p.note ? String(p.note).slice(0, 140) : "",
    }))
    .filter((p) => (visti.has(p.id) ? false : (visti.add(p.id), true)));
}

export function normalizzaMenu(lista) {
  if (!Array.isArray(lista)) return MENU_PREDEFINITO.map((m) => Object.assign({}, m));
  return lista
    .filter((m) => m && m.id && m.nome)
    .map((m) => ({
      id: String(m.id).slice(0, 40),
      cat: String(m.cat || "Altro").slice(0, 40),
      nome: String(m.nome).slice(0, 80),
      desc: String(m.desc || "").slice(0, 160),
      prezzo: Math.max(0, Math.round((Number(m.prezzo) || 0) * 100) / 100),
      icona: String(m.icona || "").slice(0, 4),
      attivo: m.attivo !== false,
    }));
}

export function normalizzaImpostazioni(o) {
  const i = Object.assign({}, IMPOSTAZIONI_PREDEFINITE, o && typeof o === "object" ? o : {});
  ["apertura", "cambio", "chiusura"].forEach((k) => {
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
