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
  /* Il perimetro del terreno. */
  sito: { x0: -24.5, x1: 24.5, z0: -16.5, z1: 17.6 },

  /* Il bordo dell'acqua: punti di una curva chiusa e morbida (a fagiolo). */
  vasca: [
    [-11.85, 1.5], [-11.0, -1.6], [-9.25, -3.6], [-6.5, -4.4], [-3.75, -4.05],
    [-1.5, -2.9], [0.75, -2.75], [3.0, -4.55], [6.0, -6.0], [9.25, -6.35],
    [11.75, -5.35], [12.5, -2.75], [12.35, 0.0], [11.15, 3.15], [8.75, 5.45],
    [4.75, 6.45], [-1.25, 6.7], [-6.25, 6.15], [-9.75, 4.75],
  ],
  /* Il solarium pavimentato in pietra attorno alla vasca. */
  solarium: [
    [-18.6, 0.6], [-17.9, -4.9], [-15.2, -8.6], [-10.4, -10.1], [-5.2, -9.8],
    [-1.6, -8.4], [1.9, -8.9], [6.0, -9.3], [11.0, -9.1], [14.9, -7.9],
    [16.6, -2.6], [15.3, 1.6], [13.9, 6.4], [13.7, 10.6], [11.3, 13.4],
    [7.0, 13.4], [4.9, 11.6], [-4.8, 11.6], [-9.6, 12.0], [-14.6, 10.4],
    [-17.6, 5.9],
  ],
  /* La pedana di legno all'ingresso (in basso) con il suo semicerchio. */
  ingresso: { x0: -8.3, x1: 9.3, z0: 11.6, z1: 17.6, arco: { x: 2.4, z: 11.6, r: 3.6 } },
  /* La pedana rialzata in legno vicino alla vasca (area VIP). */
  pedana: { x0: 14.4, x1: 19.8, z0: -8.0, z1: -2.2, h: 0.45 },
  /* Il bar e i servizi (bagni, docce, spogliatoi). */
  bar: { x0: 5.2, x1: 14.6, z0: -16.0, z1: -11.0 },
  bagni: { x0: 15.6, x1: 19.9, z0: -16.0, z1: -11.0 },
  /* L'area giochi per i bambini. */
  giochi: [
    [15.4, 2.6], [17.6, 1.4], [21.3, 1.6], [23.4, 3.9], [23.6, 8.6],
    [22.4, 11.4], [19.6, 12.4], [16.6, 11.2], [15.2, 7.6],
  ],
  /* Siepi basse: ogni siepe è una fila di punti. */
  siepi: [
    [[-19.6, 1.4], [-19.2, -4.8], [-16.4, -9.4], [-11.0, -11.2], [-6.4, -11.0]],
    [[-19.4, 8.0], [-17.0, 10.9], [-12.4, 12.6], [-6.6, 13.0], [-1.2, 12.5]],
    [[6.2, 14.4], [9.4, 15.0], [12.6, 13.6], [14.7, 10.4]],
    [[-2.2, -12.0], [1.6, -12.0]],
  ],
  /* Alberi: [x, z, raggio della chioma, tipo]. tipo: chioma, palma, cespuglio. */
  alberi: [],
  /* Vialetti a lastre quadrate: un rettangolo riempito di lastre. */
  vialetti: [
    { x0: 1.8, x1: 4.8, z0: -16.2, z1: -9.0 },
    { x0: 4.8, x1: 20.4, z0: -10.6, z1: -8.8 },
  ],
  /* Tavolini con quattro sedie sul prato (non prenotabili). */
  tavoli: [
    [-21.9, -0.2], [-21.9, 3.6], [-17.4, 13.6], [-13.4, 14.4],
  ],
  vasi: [[-0.6, -10.3], [-0.6, -9.0]],
  lampioni: [[0.2, 9.6], [4.6, 9.6], [-8.0, 11.8], [9.0, 11.8], [15.0, -9.0]],
  docce: [[13.2, -8.4], [-17.4, -6.4]],

  /* I punti di riferimento usati per le distanze mostrate ai clienti. */
  punti: {
    bar: [10.0, -11.2],
    bagni: [17.7, -11.0],
    ingresso: [2.4, 16.8],
    giochi: [19.4, 6.8],
  },
};

/* Alberi e cespugli, generati una volta sola in modo sempre uguale. */
(function popolaAlberi() {
  const a = MAPPA.alberi;
  /* Due file di cespugli tondi in alto a sinistra. */
  for (let x = -19.6; x <= -3.4; x += 1.55) {
    a.push([x, -15.1, 0.62, "cespuglio"]);
    a.push([x + 0.75, -13.55, 0.6, "cespuglio"]);
  }
  /* Una siepe di cespugli lungo il lato ovest. */
  for (let z = -15.4; z <= 16.8; z += 1.45) a.push([-23.6, z, 0.58, "cespuglio"]);
  /* Arbusti sparsi dietro la siepe in alto a sinistra. */
  [[-17.9, -11.1], [-15.2, -12.0], [-12.9, -12.4], [-8.6, -12.6], [-4.9, -12.6]]
    .forEach(([x, z]) => a.push([x, z, 0.75, "cespuglio"]));
  /* Grandi alberi da ombra. */
  a.push([-21.2, -11.2, 2.4, "chioma"]);
  a.push([21.9, -14.4, 1.6, "chioma"]);
  a.push([22.4, -1.6, 2.1, "chioma"]);
  a.push([22.6, 14.6, 2.0, "chioma"]);
  a.push([-1.0, -14.6, 1.4, "chioma"]);
  /* Alberi più chiari lungo il lato est. */
  [[22.6, -9.4], [22.8, -6.2], [20.2, 0.4], [17.0, 13.4], [14.4, 15.6]]
    .forEach(([x, z]) => a.push([x, z, 1.15, "chioma"]));
  /* Palme: una fila in basso a sinistra e qualcuna attorno alla vasca. */
  for (let i = 0; i < 5; i++) a.push([-21.0 + i * 2.7, 16.0, 1.6, "palma"]);
  [[-15.8, -9.8], [-0.4, 11.0], [5.2, 11.0], [13.4, -9.8], [15.0, 2.0], [-19.4, 6.2]]
    .forEach(([x, z]) => a.push([x, z, 1.5, "palma"]));
  /* Piccoli arbusti tra i vialetti e attorno all'area giochi. */
  [[14.0, 12.2], [12.6, 15.6], [10.4, 16.4], [-9.6, 13.6], [-2.6, 13.8], [7.6, -12.6], [0.4, -10.6]]
    .forEach(([x, z]) => a.push([x, z, 0.55, "cespuglio"]));
})();

/* --------------------------------------------------------------- Geometria */

/** Campiona una curva chiusa e morbida (Catmull-Rom) che passa per i punti. */
export function curvaChiusa(punti, perTratto = 10) {
  const n = punti.length;
  const out = [];
  for (let i = 0; i < n; i++) {
    const p0 = punti[(i - 1 + n) % n], p1 = punti[i], p2 = punti[(i + 1) % n], p3 = punti[(i + 2) % n];
    for (let s = 0; s < perTratto; s++) {
      const t = s / perTratto, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((k) => 0.5 * (
        2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 +
        (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3)));
    }
  }
  return out;
}

/** Campiona una curva aperta e morbida che passa per i punti (per le siepi). */
export function curvaAperta(punti, perTratto = 8) {
  const n = punti.length;
  if (n < 3) return punti.slice();
  const out = [];
  for (let i = 0; i < n - 1; i++) {
    const p0 = punti[Math.max(0, i - 1)], p1 = punti[i], p2 = punti[i + 1], p3 = punti[Math.min(n - 1, i + 2)];
    for (let s = 0; s < perTratto; s++) {
      const t = s / perTratto, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((k) => 0.5 * (
        2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 +
        (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3)));
    }
  }
  out.push(punti[n - 1].slice());
  return out;
}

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

/* Poligoni già campionati, calcolati una volta. */
export const VASCA = curvaChiusa(MAPPA.vasca, 12);
export const SOLARIUM = curvaChiusa(MAPPA.solarium, 10);
export const GIOCHI = curvaChiusa(MAPPA.giochi, 8);
export const CENTRO_VASCA = [-0.4, 0.6];

/* ------------------------------------------------------------- Tipi di posto */

export const TIPI = {
  ombrellone: {
    nome: "Ombrellone + 2 lettini", breve: "Ombrellone", persone: 2, prezzo: 25, raggio: 1.45,
    descrizione: "Un ombrellone con due lettini imbottiti e un tavolino.",
  },
  lettino: {
    nome: "Lettino singolo", breve: "Lettino", persone: 1, prezzo: 12, raggio: 0.95,
    descrizione: "Un lettino imbottito con schienale regolabile.",
  },
  daybed: {
    nome: "Daybed con tenda", breve: "Daybed", persone: 2, prezzo: 70, raggio: 1.45,
    descrizione: "Un letto da giorno per due con tende, cuscini e servizio al posto.",
  },
  gazebo: {
    nome: "Gazebo privato", breve: "Gazebo", persone: 4, prezzo: 100, raggio: 2.0,
    descrizione: "Un gazebo riservato con divano, due lettini e tende chiudibili.",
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

/** La disposizione iniziale dei posti, ricavata dalla forma della vasca. */
export function layoutPredefinito() {
  const posti = [];
  const lobo = [-6.4, 1.2]; // il centro della parte sinistra (più ampia) della vasca

  /* Posizione a una certa distanza dal bordo dell'acqua, lungo un raggio. */
  function suRaggio(gradi, distanza) {
    const a = (gradi * Math.PI) / 180;
    const dx = Math.cos(a), dz = Math.sin(a);
    const r = bordoLungoRaggio(lobo, dx, dz);
    return [lobo[0] + dx * (r + distanza), lobo[1] + dz * (r + distanza)];
  }
  function verso(x, z, tx, tz) { return Math.atan2(tx - x, tz - z); }
  function aggiungi(id, tipo, fila, x, z, rot, prezzo) {
    posti.push({ id, tipo, fila, x: arrotonda(x, 2), z: arrotonda(z, 2), rot: arrotonda(rot, 3), prezzo, attivo: true });
  }

  /* Fila A: ombrelloni in prima fila attorno alla parte sinistra della vasca. */
  [96, 120, 143, 166, 189, 212, 235, 258, 281].forEach((g, i) => {
    const [x, z] = suRaggio(g, 2.25);
    aggiungi("A" + (i + 1), "ombrellone", "A", x, z, verso(x, z, lobo[0], lobo[1]), 30);
  });
  /* Fila B: ombrelloni in seconda fila, sfalsati. */
  [131, 154, 177, 200, 223, 246].forEach((g, i) => {
    const [x, z] = suRaggio(g, 5.0);
    aggiungi("B" + (i + 1), "ombrellone", "B", x, z, verso(x, z, lobo[0], lobo[1]), 25);
  });
  /* Fila C: lettini singoli sul lato nord, rivolti verso l'acqua. */
  [2.6, 4.4, 6.2, 8.0, 9.8, 11.6].forEach((x, i) => {
    const z = -7.6 + Math.max(0, (x - 9.8) * 0.35);
    aggiungi("C" + (i + 1), "lettino", "C", x, z, 0.12 - i * 0.04, 12);
  });
  /* Fila D: ombrelloni nel giardino a sud-est. */
  [[6.6, 9.2], [9.6, 8.8], [12.0, 6.0], [10.6, 11.6]].forEach(([x, z], i) => {
    aggiungi("D" + (i + 1), "ombrellone", "D", x, z, verso(x, z, 6.0, 2.0), 25);
  });
  /* Pedana VIP: due daybed. */
  aggiungi("V1", "daybed", "V", 15.9, -6.4, verso(15.9, -6.4, 9, -1.5), 70);
  aggiungi("V2", "daybed", "V", 18.3, -3.8, verso(18.3, -3.8, 9, -1.5), 70);
  /* Gazebo privati sul prato. */
  aggiungi("G1", "gazebo", "G", -21.3, -5.0, Math.PI / 2, 100);
  aggiungi("G2", "gazebo", "G", -21.4, 10.6, verso(-21.4, 10.6, -6.4, 1.2), 100);
  return posti;
}

export const NOMI_FILE = {
  A: "Prima fila",
  B: "Seconda fila",
  C: "Lato nord",
  D: "Giardino",
  V: "Pedana VIP",
  G: "Gazebo",
};

/** La distanza dal punto (cx, cz) al bordo della vasca lungo la direzione (dx, dz). */
function bordoLungoRaggio(c, dx, dz) {
  let best = Infinity;
  const p = VASCA;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [ax, az] = p[j], [bx, bz] = p[i];
    const ex = bx - ax, ez = bz - az;
    const den = dx * ez - dz * ex;
    if (Math.abs(den) < 1e-9) continue;
    const t = ((ax - c[0]) * ez - (az - c[1]) * ex) / den;
    const u = ((ax - c[0]) * dz - (az - c[1]) * dx) / den;
    if (t > 0 && u >= 0 && u <= 1 && t < best) best = t;
  }
  return best === Infinity ? 0 : best;
}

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
  const acqua = Math.max(0, distanzaDalBordo(VASCA, posto.x, posto.z) - (dentro(VASCA, posto.x, posto.z) ? 0 : 0));
  const d = (p) => Math.round(Math.hypot(p[0] - posto.x, p[1] - posto.z));
  return {
    acqua: Math.max(1, Math.round(acqua)),
    bar: d(MAPPA.punti.bar),
    bagni: d(MAPPA.punti.bagni),
    ingresso: d(MAPPA.punti.ingresso),
    giochi: d(MAPPA.punti.giochi),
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
  if (posto.x < s.x0 + 0.5 || posto.x > s.x1 - 0.5 || posto.z < s.z0 + 0.5 || posto.z > s.z1 - 0.5) out.push("è fuori dal terreno");
  for (const b of [MAPPA.bar, MAPPA.bagni]) {
    if (posto.x > b.x0 - r * 0.6 && posto.x < b.x1 + r * 0.6 && posto.z > b.z0 - r * 0.6 && posto.z < b.z1 + r * 0.6) {
      out.push("è sopra un edificio");
      break;
    }
  }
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
