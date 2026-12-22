/* =============================================================================
   Piscina: la pianta disegnata a mano, su carta avorio, a china nera con il
   bordeaux come unico colore. La usano la vista "Pianta" della scena 3D e la
   mini-mappa. Si disegna su un canvas già scalato in metri (1 unità = 1 metro).
   ============================================================================= */
import { MAPPA } from "./core.js";
import { casuale } from "./texture.js";

export const CARTA = "#f3e9d8";
const CHINA = "38, 33, 30";
const BORDEAUX = "#74182a";
const FOGLIO = "#fbf6ec";
export const CORSIVO = "'Nothing You Could Do', 'Segoe Script', 'Bradley Hand', cursive";

/** La mano che disegna: ogni linea è ripassata, trema un poco e sborda agli angoli. */
export class Mano {
  constructor(g, seme = 1, spess = 1) { this.g = g; this.R = casuale(seme); this.k = spess; }
  j(a) { return (this.R() - 0.5) * 2 * a; }
  linea(x0, z0, x1, z1, { w = 0.034, a = 0.82, volte = 2, sbordo = 0.07, colore = CHINA } = {}) {
    const g = this.g, L = Math.hypot(x1 - x0, z1 - z0) || 1, ux = (x1 - x0) / L, uz = (z1 - z0) / L;
    const tr = Math.min(0.022, L * 0.03);
    for (let v = 0; v < volte; v++) {
      const s0 = this.R() * sbordo, s1 = this.R() * sbordo;
      g.strokeStyle = `rgba(${colore}, ${(a * (v ? 0.5 : 1)).toFixed(3)})`;
      g.lineWidth = w * this.k * (v ? 0.6 : 0.85 + this.R() * 0.35);
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(x0 - ux * s0 + this.j(tr), z0 - uz * s0 + this.j(tr));
      g.quadraticCurveTo((x0 + x1) / 2 + this.j(tr * 1.6), (z0 + z1) / 2 + this.j(tr * 1.6), x1 + ux * s1 + this.j(tr), z1 + uz * s1 + this.j(tr));
      g.stroke();
    }
  }
  via(punti) { const g = this.g; g.beginPath(); punti.forEach(([x, z], i) => (i ? g.lineTo(x, z) : g.moveTo(x, z))); g.closePath(); }
  forma(punti, { pieno, ...o } = {}) {
    if (pieno) { this.via(punti); this.g.fillStyle = pieno; this.g.fill(); }
    punti.forEach((p, i) => { const q = punti[(i + 1) % punti.length]; this.linea(p[0], p[1], q[0], q[1], o); });
  }
  rett(x0, z0, x1, z1, o) { this.forma([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], o); }
  cerchio(cx, cz, r, { pieno, w = 0.034, a = 0.82, volte = 2 } = {}) {
    const g = this.g;
    if (pieno) { g.beginPath(); g.arc(cx, cz, r, 0, 7); g.fillStyle = pieno; g.fill(); }
    for (let v = 0; v < volte; v++) {
      const f = this.R() * 6.28, d = 0.02 * r;
      g.strokeStyle = `rgba(${CHINA}, ${a * (v ? 0.55 : 1)})`;
      g.lineWidth = w * this.k * (v ? 0.6 : 1);
      g.beginPath();
      g.ellipse(cx + this.j(d), cz + this.j(d), r * (1 + this.j(0.025)), r * (1 + this.j(0.025)), 0, f, f + 6.5);
      g.stroke();
    }
  }
  /** Tratteggio dentro una forma. */
  ombra(punti, { ang = -0.85, passo = 0.09, a = 0.3, w = 0.022, colore = CHINA } = {}) {
    const g = this.g;
    const xs = punti.map((p) => p[0]), zs = punti.map((p) => p[1]);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cz = (Math.min(...zs) + Math.max(...zs)) / 2;
    const R = Math.hypot(Math.max(...xs) - cx, Math.max(...zs) - cz) + 0.05;
    g.save();
    this.via(punti); g.clip();
    const c = Math.cos(ang), s = Math.sin(ang);
    for (let d = -R; d < R; d += passo * (0.75 + this.R() * 0.5)) {
      const l = R * (0.86 + this.R() * 0.2);
      this.linea(cx + c * -l - s * d, cz + s * -l + c * d, cx + c * l - s * d, cz + s * l + c * d, { w, a: a * (0.6 + this.R() * 0.6), volte: 1, sbordo: 0, colore });
    }
    g.restore();
  }
  /** Il bordeaux: una campitura piena con i segni della matita sopra. */
  rosso(punti, o = {}) {
    this.via(punti); this.g.fillStyle = BORDEAUX; this.g.fill();
    this.ombra(punti, { ang: 0.5, passo: 0.075, a: 0.34, w: 0.03, colore: "70, 10, 24" });
    this.ombra(punti, { ang: 0.62, passo: 0.13, a: 0.24, w: 0.022, colore: "236, 190, 186" });
    this.forma(punti, Object.assign({ w: 0.036, a: 0.9 }, o));
  }
  cuscino(cx, cz, l, p, giro = 0) {
    const c = Math.cos(giro), s = Math.sin(giro), i = 0.86;
    const q = [[-1, -1], [0, -i], [1, -1], [i, 0], [1, 1], [0, i], [-1, 1], [-i, 0]].map(([x, z]) => [cx + (x * l * c) / 2 - (z * p * s) / 2, cz + (x * l * s) / 2 + (z * p * c) / 2]);
    this.rosso(q, { sbordo: 0.02, w: 0.026 });
  }
}

const rettangolo = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

/* ----------------------------------------------------------------- Verde */

function palma(m, cx, cz, r) {
  const g = m.g, n = 15;
  g.fillStyle = "rgba(70, 66, 58, 0.2)";
  g.beginPath(); g.arc(cx, cz, r * 0.62, 0, 7); g.fill();
  for (let k = 0; k < n; k++) {
    const a = (k / n) * 6.283 + m.j(0.16), L = r * (0.82 + m.R() * 0.3), piega = m.j(0.34);
    const p = (t) => { const b = a + piega * t * t; return [cx + Math.cos(b) * L * t, cz + Math.sin(b) * L * t]; };
    let q = p(0.05);
    for (let i = 1; i <= 9; i++) {
      const t = i / 9, w = p(t);
      m.linea(q[0], q[1], w[0], w[1], { w: 0.03, a: 0.85, volte: 1, sbordo: 0 });
      const b = Math.atan2(w[1] - q[1], w[0] - q[0]);
      const f = r * 0.3 * Math.sin(Math.PI * Math.min(1, 0.16 + t * 0.82));
      for (const s of [-1, 1]) {
        const e = b + s * (0.95 - t * 0.45);
        m.linea(w[0], w[1], w[0] + Math.cos(e) * f, w[1] + Math.sin(e) * f, { w: 0.03, a: 0.55 + m.R() * 0.35, volte: 1, sbordo: 0 });
      }
      q = w;
    }
  }
  g.fillStyle = `rgba(${CHINA}, 0.75)`;
  g.beginPath(); g.arc(cx, cz, r * 0.09, 0, 7); g.fill();
}

function arbusti(m, r) {
  const l = r.x1 - r.x0, p = r.z1 - r.z0, n = Math.round(l * p * 15), g = m.g;
  g.fillStyle = "rgba(72, 68, 60, 0.16)";
  g.fillRect(r.x0 + 0.05, r.z0 + 0.05, l - 0.1, p - 0.1);
  for (let i = 0; i < n; i++) {
    const x = r.x0 + 0.08 + m.R() * (l - 0.16), z = r.z0 + 0.08 + m.R() * (p - 0.16), a = m.R() * 6.283;
    for (let k = 0; k < 5; k++) {
      const b = a + (k - 2) * 0.62, L = 0.13 + m.R() * 0.13;
      const ex = x + Math.cos(b) * L, ez = z + Math.sin(b) * L, nx = -Math.sin(b) * L * 0.24, nz = Math.cos(b) * L * 0.24;
      g.strokeStyle = `rgba(${CHINA}, ${0.5 + m.R() * 0.4})`;
      g.lineWidth = 0.022 * m.k;
      g.beginPath();
      g.moveTo(x, z); g.quadraticCurveTo((x + ex) / 2 + nx, (z + ez) / 2 + nz, ex, ez); g.quadraticCurveTo((x + ex) / 2 - nx, (z + ez) / 2 - nz, x, z);
      if (m.R() > 0.6) { g.fillStyle = `rgba(${CHINA}, 0.4)`; g.fill(); }
      g.stroke();
    }
  }
}

/* ----------------------------------------------------------------- Acqua */

function acqua(m, v) {
  const g = m.g, l = v.x1 - v.x0, p = v.z1 - v.z0;
  g.save();
  m.via(rettangolo(v.x0, v.z0, v.x1, v.z1)); g.clip();
  g.fillStyle = "#a5a5a4"; g.fillRect(v.x0, v.z0, l, p);
  /* Le velature dell'acquerello grigio. */
  for (let i = 0; i < 70; i++) {
    const x = v.x0 + m.R() * l, z = v.z0 + m.R() * p, r = 0.5 + m.R() * 1.5;
    const gr = g.createRadialGradient(x, z, 0, x, z, r);
    const c = m.R() > 0.45 ? "126, 129, 131" : "202, 203, 202";
    gr.addColorStop(0, `rgba(${c}, 0.3)`); gr.addColorStop(1, `rgba(${c}, 0)`);
    g.fillStyle = gr; g.fillRect(x - r, z - r, 2 * r, 2 * r);
  }
  /* La rete di luce: un reticolo di celle larghe e basse, disturbato. */
  const cx = 1.32, cz = 0.36, nc = Math.ceil(l / cx) + 2, nr = Math.ceil(p / cz) + 2;
  const nodo = [];
  for (let r = 0; r <= nr; r++) for (let c = 0; c <= nc; c++) nodo.push([v.x0 + (c - 0.6 + (r % 2) * 0.5) * cx + m.j(0.34), v.z0 + (r - 0.6) * cz + m.j(0.15)]);
  const N = (r, c) => nodo[r * (nc + 1) + c];
  const tratto = (a, b, w) => {
    if (!a || !b) return;
    const qx = (a[0] + b[0]) / 2 + m.j(0.3), qz = (a[1] + b[1]) / 2 + m.j(0.13);
    for (const [k, al] of [[2.8, 0.13], [1, 0.72]]) {
      g.strokeStyle = `rgba(250, 247, 240, ${al})`; g.lineWidth = w * k; g.lineCap = "round";
      g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(qx, qz, b[0], b[1]); g.stroke();
    }
  };
  for (let r = 0; r < nr; r++) for (let c = 0; c < nc; c++) {
    const w = () => 0.014 + m.R() * m.R() * 0.07;
    const giu = r % 2 ? [N(r + 1, c), N(r + 1, c + 1)] : [N(r + 1, c - 1 < 0 ? 0 : c - 1), N(r + 1, c)];
    if (m.R() > 0.1) tratto(N(r, c), giu[0], w());
    if (m.R() > 0.1) tratto(N(r, c), giu[1], w());
    if (m.R() > 0.72) tratto(N(r, c), N(r, c + 1), w() * 0.7);
  }
  g.restore();
}

/* ------------------------------------------------------------ Parti fisse */

/** Tutto ciò che non si prenota: vasca, muretti, palme, fioriere, bar. */
export function disegnaBase(g, { spess = 1, fine = true } = {}) {
  const m = new Mano(g, 42, spess), s = MAPPA.sito, v = MAPPA.vasca, b = 0.4;
  /* La pavimentazione: poco più chiara della carta, con qualche fuga accennata. */
  g.fillStyle = "rgba(255, 252, 245, 0.55)"; g.fillRect(s.x0, s.z0, s.x1 - s.x0, s.z1 - s.z0);
  if (fine) {
    for (let i = 0; i < 130; i++) {
      const x = s.x0 + m.R() * (s.x1 - s.x0), z = s.z0 + m.R() * (s.z1 - s.z0), L = 0.4 + m.R() * 1.8;
      if (x > v.x0 - 1 && x < v.x1 + 1 && z > v.z0 - 1 && z < v.z1 + 1) continue;
      if (m.R() > 0.45) m.linea(x, z, Math.min(s.x1, x + L), z, { a: 0.13, volte: 1, w: 0.02 });
      else m.linea(x, z, x, Math.min(s.z1, z + L * 0.7), { a: 0.13, volte: 1, w: 0.02 });
    }
    for (let i = 0; i < 46; i++) { const x = s.x0 + m.R() * (s.x1 - s.x0); m.linea(x, s.z1 + 0.9, x + m.j(0.04), s.z1 + 1.1 + m.R() * 0.7, { a: 0.14, volte: 1, w: 0.02 }); }
  }
  /* I muretti: doppia linea. */
  for (const d of [0, 0.3]) m.rett(s.x0 + d, s.z0 + d, s.x1 - d, s.z1 - d, { sbordo: 0.3, a: d ? 0.5 : 0.85 });
  /* Lo scalino a sud. */
  m.rett(-9.3, s.z1, 7.4, s.z1 + 0.85, { sbordo: 0.25 });
  m.ombra(rettangolo(-9.3, s.z1 + 0.62, 7.4, s.z1 + 0.85), { ang: 0.1, passo: 0.07, a: 0.35 });
  /* Il muretto curvo a nord-est. */
  for (const r of [MAPPA.angolo.r, MAPPA.angolo.r - 0.32]) {
    let q = null;
    for (let i = 0; i <= 14; i++) {
      const a = Math.PI / 2 + (i / 14) * (Math.PI / 2), w = [s.x1 + Math.cos(a) * r, s.z0 + Math.sin(a) * r];
      if (q) m.linea(q[0], q[1], w[0], w[1], { sbordo: 0, volte: 1 });
      q = w;
    }
  }

  acqua(m, v);
  m.rett(v.x0, v.z0, v.x1, v.z1, { w: 0.05, a: 0.95 });
  m.rett(v.x0 - b, v.z0 - b, v.x1 + b, v.z1 + b, { sbordo: 0.16 });
  for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) m.linea(x < 0 ? v.x0 : v.x1, z < 0 ? v.z0 : v.z1, (x < 0 ? v.x0 : v.x1) + x * b, (z < 0 ? v.z0 : v.z1) + z * b, { sbordo: 0, a: 0.6 });
  m.ombra(rettangolo(v.x0, v.z0, v.x1, v.z0 + 0.22), { ang: 0.08, passo: 0.05, a: 0.4 });
  m.ombra(rettangolo(v.x0, v.z0, v.x0 + 0.2, v.z1), { ang: 1.5, passo: 0.05, a: 0.4 });
  /* I gradini. */
  for (let k = 0; k < 2; k++) m.rett(MAPPA.gradini.x0, v.z1 + b + k * 0.34, MAPPA.gradini.x1, v.z1 + b + (k + 1) * 0.34, { pieno: FOGLIO, sbordo: 0.05, volte: 1 });

  for (const f of MAPPA.fioriere) { m.rett(f.x0, f.z0, f.x1, f.z1, { sbordo: 0.12 }); arbusti(m, f); }

  /* Il bar: il piano, gli sgabelli e i fiori. */
  const B = MAPPA.bar;
  m.rett(B.x0, B.z0, B.x1, B.z1, { pieno: FOGLIO, sbordo: 0.16, w: 0.045 });
  m.rett(B.x0 + 0.5, B.z0 + 0.28, B.x1 - 0.5, B.z0 + 0.8, { sbordo: 0.03, a: 0.55, volte: 1 });
  m.ombra(rettangolo(B.x0 + 0.5, B.z0 + 0.28, B.x1 - 0.5, B.z0 + 0.8), { a: 0.3 });
  m.ombra(rettangolo(B.x0, B.z1, B.x1, B.z1 + 0.34), { ang: 1.2, passo: 0.05, a: 0.5 });
  for (const [x, z] of sgabelli()) {
    m.via(tondo(x, z, 0.2)); g.fillStyle = BORDEAUX; g.fill();
    m.cerchio(x, z, 0.2); m.cerchio(x, z, 0.13, { volte: 1, a: 0.5 });
  }
  palma(m, (B.x0 + B.x1) / 2, B.z0 + 0.5, 0.42);

  for (const p of MAPPA.palme) {
    const r = p.vaso === "tondo" ? 0.52 * p.s : 0.42 * p.s;
    if (p.vaso === "tondo") { m.cerchio(p.x, p.z, r, { pieno: FOGLIO }); m.cerchio(p.x, p.z, r * 0.8, { volte: 1 }); } else {
      m.rett(p.x - r, p.z - r, p.x + r, p.z + r, { pieno: FOGLIO }); m.rett(p.x - r * 0.76, p.z - r * 0.76, p.x + r * 0.76, p.z + r * 0.76, { volte: 1, sbordo: 0.02 });
    }
    palma(m, p.x, p.z, 1.12 * p.s);
  }
}

function tondo(x, z, r, n = 18) { return Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * 6.283) * r, z + Math.sin((i / n) * 6.283) * r]); }

/** Dove stanno gli sgabelli del bar: sei davanti, tre verso la vasca. */
export function sgabelli() {
  const B = MAPPA.bar, out = [];
  for (let i = 0; i < 6; i++) out.push([B.x0 + 0.5 + (i * (B.x1 - B.x0 - 1)) / 5, B.z1 + 0.3]);
  for (let i = 0; i < 3; i++) out.push([B.x0 + 1.15 + i * 1.05, B.z0 - 0.3]);
  return out;
}

/* ----------------------------------------------------- Posti prenotabili */

/** L'ingombro di ogni tipo di posto (larghezza × profondità in metri). */
export const INGOMBRO = {
  ombrellone: [1.56, 2.16], lettino: [0.86, 2.06], daybed: [2.12, 2.16], salotto: [3.3, 3.3], gazebo: [3.9, 3.7],
};

function letto(m, x0, x1, z0, z1, { cuscini = 1, legno = true } = {}) {
  const testa = z0 + (z1 - z0) * 0.3;
  m.ombra(rettangolo(x0 + 0.05, z1 - 0.02, x1 + 0.09, z1 + 0.11), { ang: 0.05, passo: 0.035, a: 0.6 });
  m.rett(x0, z0, x1, z1, { pieno: FOGLIO, sbordo: 0.05, w: 0.042 });
  if (legno) m.rett(x0 + 0.05, z0 + 0.05, x1 - 0.05, z1 - 0.06, { sbordo: 0.02, a: 0.4, volte: 1 });
  m.linea(x0 + 0.03, testa + 0.06, x1 - 0.03, testa + 0.06, { a: 0.6, volte: 1 });
  m.ombra(rettangolo(x0 + 0.05, z0 + 0.05, x1 - 0.05, z0 + 0.2), { passo: 0.08, a: 0.22 });
  const l = (x1 - x0) / cuscini;
  for (let k = 0; k < cuscini; k++) m.cuscino(x0 + l * (k + 0.5), testa - 0.06, Math.min(0.46, l * 0.62), 0.28, m.j(0.08));
}

/** Un posto visto dall'alto, con l'origine nel suo centro e la testa verso l'alto del foglio. */
export function disegnaPosto(g, tipo, spess = 1) {
  const m = new Mano(g, 7 + tipo.length, spess), [L, P] = INGOMBRO[tipo];
  if (tipo === "ombrellone") {
    letto(m, -L / 2, -0.02, -P / 2, P / 2);
    letto(m, 0.02, L / 2, -P / 2, P / 2);
  } else if (tipo === "lettino") letto(m, -L / 2, L / 2, -P / 2, P / 2);
  else if (tipo === "daybed") letto(m, -L / 2, L / 2, -P / 2, P / 2, { cuscini: 2 });
  else if (tipo === "salotto") {
    for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      g.save();
      g.translate(sx * 1.06, sz * 1.06);
      g.rotate(Math.atan2(-sz, -sx) - Math.PI / 2); // il davanti della poltrona (+z) verso il tavolo
      const guscio = [];
      for (let i = 0; i <= 14; i++) { const a = Math.PI * 0.92 + (i / 14) * Math.PI * 1.16; guscio.push([Math.cos(a) * 0.47, Math.sin(a) * 0.47]); }
      guscio.push([0.42, 0.36], [-0.42, 0.36]);
      m.rosso(guscio, { sbordo: 0 });
      m.forma([[-0.3, -0.26], [0.3, -0.26], [0.33, 0.4], [-0.33, 0.4]], { pieno: FOGLIO, sbordo: 0.02 });
      m.linea(-0.3, -0.06, 0.3, -0.06, { a: 0.5, volte: 1 });
      if (sx * sz < 0) m.cuscino(0.02, -0.12, 0.34, 0.24, 0.1);
      g.restore();
    }
    m.cerchio(0, 0, 0.55, { pieno: "#8d877f" });
    m.ombra(tondo(0, 0, 0.55), { ang: 0.4, passo: 0.05, a: 0.5 });
    m.cerchio(0, 0, 0.42, { volte: 1, a: 0.4 });
    palma(m, 0, 0, 0.24);
    g.fillStyle = BORDEAUX; g.beginPath(); g.arc(0, 0, 0.09, 0, 7); g.fill();
  } else if (tipo === "gazebo") {
    const x = L / 2, z = P / 2;
    m.rett(-x, -z, x, z, { pieno: FOGLIO, w: 0.05, sbordo: 0.12 });
    m.rett(-x + 0.16, -z + 0.16, x - 0.16, z - 0.16, { sbordo: 0.06, volte: 1, a: 0.6 });
    m.ombra(rettangolo(-1.2, -z + 0.2, 1.2, 0.2), { passo: 0.08, a: 0.3 });
    /* Il letto bordeaux e i cuscini. */
    m.rosso(rettangolo(-1.12, -0.98, 1.12, 0.72), { sbordo: 0.04 });
    m.rett(-1.12, -1.34, 1.12, -0.98, { pieno: FOGLIO, sbordo: 0.03 });
    m.cerchio(-0.32, -1.02, 0.25, { pieno: "#d9cfbf" }); m.cerchio(0.32, -1.02, 0.25, { pieno: "#d9cfbf" });
    /* Le tende raccolte ai quattro angoli. */
    for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      for (let k = 0; k < 7; k++) {
        const t = k / 6;
        m.linea(sx * (x - 0.08), sz * (z - 0.1 - t * 0.5), sx * (x - 0.5 - 0.35 * (1 - t)), sz * (z - 0.12 - t * 1.05), { a: 0.6, volte: 1, w: 0.026, sbordo: 0 });
      }
      m.rosso(rettangolo(sx * x - 0.08, sz * z - 0.08, sx * x + 0.08, sz * z + 0.08), { sbordo: 0, volte: 1 });
    }
    for (const s of [-1, 1]) m.linea(s * x, -z, s * (x - 0.75), -z + 0.8, { a: 0.4, volte: 1 });
  }
}

/** L'ombrellone esagonale visto dall'alto, con il tavolino che spunta di lato. */
export function disegnaOmbrellone(g, r = 1.6, spess = 1) {
  const m = new Mano(g, 23, spess);
  const p = Array.from({ length: 6 }, (_, k) => [Math.sin((k * Math.PI) / 3) * r, Math.cos((k * Math.PI) / 3) * r]);
  g.fillStyle = "rgba(60, 50, 44, 0.16)";
  m.via(p.map(([x, z]) => [x + 0.16, z + 0.2])); g.fill();
  m.rosso(p, { sbordo: 0.05, w: 0.044 });
  for (const [x, z] of p) {
    m.linea(0, 0, x, z, { sbordo: 0.12, a: 0.95, w: 0.04 });
    m.linea(x * 1.02 - z * 0.05, z * 1.02 + x * 0.05, x * 1.02 + z * 0.05, z * 1.02 - x * 0.05, { sbordo: 0, volte: 1, a: 0.9 });
  }
  m.forma(p.map(([x, z]) => [x * 0.24, z * 0.24]), { sbordo: 0.02, a: 0.8 });
}

export function disegnaTavolino(g, spess = 1) {
  const m = new Mano(g, 29, spess);
  m.cerchio(0, 0, 0.3, { pieno: "#a49c91" });
  m.ombra(tondo(0, 0, 0.3), { ang: 0.6, passo: 0.05, a: 0.45 });
  m.cerchio(0, 0, 0.06, { volte: 1 });
}

/* ------------------------------------------------------------- Scritte */

/** Le scritte a mano con le frecce. Con `verticale` il foglio si legge girato di 90°. */
export function disegnaScritte(g, { verticale = false, nome = "" } = {}) {
  const m = new Mano(g, 77);
  const scrivi = (t, x, z, corpo, al = "center", a = 0.9) => {
    g.save();
    g.translate(x, z);
    if (verticale) g.rotate(Math.PI / 2);
    g.font = `${corpo}px ${CORSIVO}`; g.textAlign = al; g.textBaseline = "middle";
    g.fillStyle = `rgba(${CHINA}, ${a})`;
    g.fillText(t, 0, 0);
    g.restore();
  };
  const lungo = (t, x, z, corpo) => { g.font = `${corpo}px ${CORSIVO}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = `rgba(${CHINA}, 0.9)`; g.fillText(t, x, z); };
  const freccia = (x0, z0, cx, cz, x1, z1) => {
    for (let v = 0; v < 2; v++) {
      g.strokeStyle = `rgba(${CHINA}, ${v ? 0.35 : 0.85})`; g.lineWidth = v ? 0.022 : 0.036; g.lineCap = "round";
      g.beginPath(); g.moveTo(x0 + m.j(0.02), z0 + m.j(0.02)); g.quadraticCurveTo(cx + m.j(0.05), cz + m.j(0.05), x1, z1); g.stroke();
    }
    const a = Math.atan2(z1 - cz, x1 - cx);
    for (const s of [-1, 1]) m.linea(x1, z1, x1 - Math.cos(a + s * 0.5) * 0.36, z1 - Math.sin(a + s * 0.5) * 0.36, { sbordo: 0, volte: 1, w: 0.036, a: 0.85 });
  };
  if (verticale) {
    /* Lungo i lati le parole corrono dal basso in alto, dentro il margine stretto. */
    lungo("Zona lounge", -2.0, -8.85, 0.8); lungo("Terrazza dei daybed", -0.8, 9.6, 0.8); lungo("Bar", 9.9, 9.0, 0.8);
    scrivi("Cabana", -8.36, -3.15, 0.74); scrivi("Salottino", -8.36, 2.4, 0.74);
    return;
  }
  scrivi("Zona lounge", 1.6, -10.2, 0.86);
  freccia(-0.9, -10.1, -2.1, -9.9, -2.4, -8.5);
  scrivi("Cabana", -15.75, -5.0, 0.86);
  freccia(-15.6, -4.3, -15.2, -3.3, -13.85, -3.2);
  scrivi("Salottino", -15.7, 4.1, 0.86);
  freccia(-15.4, 3.4, -15.1, 2.4, -13.85, 2.4);
  scrivi("Terrazza dei daybed", -4.9, 10.2, 0.86);
  freccia(-0.9, 10.15, 1.0, 10.2, 1.4, 9.15);
  scrivi("Bar", 14.75, 3.3, 0.86);
  freccia(14.75, 3.95, 14.7, 5.4, 12.95, 5.6);
  if (nome) {
    scrivi(nome, 4.4, 10.35, 1.5, "left");
    m.linea(4.0, 11.35, 11.6, 11.2, { w: 0.03, sbordo: 0.3 });
  }
  /* La bussola. */
  const bx = 14.75, bz = 9.0;
  m.cerchio(bx, bz, 0.55); m.linea(bx, bz - 0.88, bx, bz + 0.88, { a: 0.85 }); m.linea(bx - 0.74, bz, bx + 0.74, bz, { a: 0.85 });
  scrivi("N", bx, bz - 1.25, 0.55);
}
