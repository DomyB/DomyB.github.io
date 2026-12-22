/* =============================================================================
   Piscina: le forme dell'arredo, costruite dal codice. Tutte in metri, con la
   base a y = 0 (dove ha senso) e il davanti verso +z.
   ============================================================================= */
import * as THREE from "../vendor/three.min.js";
import { casuale } from "./texture.js";

const { Vector3 } = THREE;

/** Una superficie da una funzione (u, v) → [x, y, z], con le normali già calcolate. */
export function superficie(nu, nv, f, { chiusa = false } = {}) {
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= nv; j++) {
    for (let i = 0; i <= nu; i++) {
      pos.push(...f(i / nu, j / nv));
      uv.push(i / nu, j / nv);
    }
  }
  const w = nu + 1;
  for (let j = 0; j < nv; j++) {
    for (let i = 0; i < nu; i++) {
      const a = j * w + i, b = a + 1, c = a + w, d = c + 1;
      idx.push(a, b, d, a, d, c);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  if (chiusa) {
    /* La prima e l'ultima colonna coincidono: stessa normale, niente cucitura visibile. */
    const n = g.attributes.normal;
    for (let j = 0; j <= nv; j++) {
      const a = j * w, b = a + nu;
      const v = new Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
      n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z);
    }
  }
  return g;
}

/** Un blocco con tutti gli spigoli arrotondati (materassi, cuscini, lastre). Centrato nell'origine. */
export function morbido(l, h, p, r = 0.04, seg = 2) {
  const s = seg * 2 + 1;
  const g = new THREE.BoxGeometry(1, 1, 1, s, s, s).toNonIndexed();
  r = Math.min(r, l / 2, h / 2, p / 2);
  const bx = l / 2 - r, by = h / 2 - r, bz = p / 2 - r, mezzo = 0.5 / s;
  const P = g.attributes.position, N = g.attributes.normal, n = new Vector3();
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), y = P.getY(i), z = P.getZ(i);
    n.set(x - Math.sign(x) * mezzo, y - Math.sign(y) * mezzo, z - Math.sign(z) * mezzo).normalize();
    P.setXYZ(i, bx * Math.sign(x) + n.x * r, by * Math.sign(y) + n.y * r, bz * Math.sign(z) + n.z * r);
    N.setXYZ(i, n.x, n.y, n.z);
  }
  return g;
}

/** Un materasso: stondato e appena gonfio al centro, come se fosse imbottito. */
export function materasso(l, h, p) {
  const r = Math.min(0.05, h * 0.42), n = 10;
  const profilo = (t) => { const d = Math.min(t, 1 - t) * 2; return Math.min(1, d * 7); };
  const sopra = superficie(n * 2, n * 2, (u, v) => {
    /* Più punti vicino ai bordi, dove la curva è stretta. */
    const k = (t) => { const a = t * 2 - 1; return (Math.sign(a) * (1 - Math.pow(1 - Math.abs(a), 1.9)) + 1) / 2; };
    const a = k(u), b = 1 - k(v);
    const bx = profilo(a), bz = profilo(b);
    const bordo = Math.sqrt(Math.max(0, 1 - Math.pow(1 - bx, 2))) * Math.sqrt(Math.max(0, 1 - Math.pow(1 - bz, 2)));
    const gonfio = Math.sin(Math.PI * a) * Math.sin(Math.PI * b) * 0.018;
    return [(a - 0.5) * l, h / 2 - r + r * bordo + gonfio, (b - 0.5) * p];
  });
  const fianchi = morbido(l, h - r * 0.8, p, r * 0.9, 1);
  fianchi.translate(0, -r * 0.4 - 0.004, 0);
  return unisci([sopra, fianchi]);
}

/** Un cuscino quadrato con le punte: largo l, alto h, spesso t. Guarda verso +z. */
export function guanciale(l, h, t, seme = 1) {
  const R = casuale(seme), a = R() * 6, b = R() * 6;
  const faccia = (s) => superficie(14, 14, (u, v) => {
    const x = (s > 0 ? u : 1 - u) * 2 - 1, y = v * 2 - 1;
    const px = x * (1 - 0.1 * (1 - y * y) * x * x), py = y * (1 - 0.1 * (1 - x * x) * y * y);
    const g = Math.pow(Math.max(0, (1 - x * x * x * x) * (1 - y * y * y * y)), 0.55);
    const pieghe = 1 + 0.05 * Math.sin(x * 5 + a) * Math.sin(y * 4 + b);
    return [px * l / 2, py * h / 2, s * (t / 2) * g * pieghe];
  });
  return unisci([faccia(1), faccia(-1)]);
}

/** Unisce più geometrie (senza indici) in una sola. */
export function unisci(lista) {
  const pronte = lista.map((g) => {
    const n = g.index ? g.toNonIndexed() : g;
    for (const k of Object.keys(n.attributes)) if (k !== "position" && k !== "normal" && k !== "uv") n.deleteAttribute(k);
    return n;
  });
  return THREE.mergeGeometries(pronte, false);
}

/** Una stecca dritta fra due punti: sezione l × h. */
export function stecca(a, b, l, h) {
  const va = new Vector3(...a), vb = new Vector3(...b);
  const g = new THREE.BoxGeometry(l, h, va.distanceTo(vb));
  const m = new THREE.Matrix4().lookAt(vb, va, new Vector3(0, 1, 0));
  g.applyMatrix4(m);
  g.translate((va.x + vb.x) / 2, (va.y + vb.y) / 2, (va.z + vb.z) / 2);
  return g;
}

/* ------------------------------------------------------------- Ombrellone */

export const OMBRELLONE = { r: 1.72, colmo: 2.86, falda: 2.3, spicchi: 6 };

/** La tela: sei spicchi tesi fra le stecche, con il cappuccio in cima. Origine a terra, sul palo. */
export function telaOmbrellone() {
  const { r, colmo, falda, spicchi } = OMBRELLONE;
  const pezzi = [];
  const ang = (Math.PI * 2) / spicchi;
  const lembo = (k, r0, r1, y0, y1, calo) => superficie(10, 9, (u, v) => {
    /* v va dal centro al bordo; u attraversa lo spicchio. Il bordo rientra un poco fra una stecca e l'altra. */
    const th = (k + u) * ang, d = (u - 0.5) * ang;
    const lato = (Math.cos(ang / 2) / Math.cos(d)) * (1 - 0.045 * Math.sin(Math.PI * u) * v);
    const q = r0 + (r1 - r0) * v;
    const y = y0 + (y1 - y0) * Math.pow(v, 1.12) - calo * Math.sin(Math.PI * u) * v;
    return [Math.sin(th) * q * lato, y, Math.cos(th) * q * lato];
  });
  for (let k = 0; k < spicchi; k++) {
    pezzi.push(lembo(k, 0.06, r, colmo - 0.06, falda, 0.055));
    pezzi.push(lembo(k, 0.02, r * 0.3, colmo + 0.05, colmo - 0.115, 0.012));
    /* La balza: una striscia corta che cade dal bordo. */
    pezzi.push(superficie(10, 1, (u, v) => {
      const th = (k + u) * ang, d = (u - 0.5) * ang;
      const q = r * (Math.cos(ang / 2) / Math.cos(d)) * (1 - 0.045 * Math.sin(Math.PI * u));
      return [Math.sin(th) * q, falda - 0.055 * Math.sin(Math.PI * u) - v * 0.07, Math.cos(th) * q];
    }));
  }
  return unisci(pezzi);
}

/** Le stecche in legno sotto la tela, con i puntoni verso il palo. */
export function steccheOmbrellone() {
  const { r, colmo, falda, spicchi } = OMBRELLONE;
  const pezzi = [];
  const rr = r * Math.cos(Math.PI / spicchi);
  for (let k = 0; k < spicchi; k++) {
    const th = (k * Math.PI * 2) / spicchi, s = Math.sin(th), c = Math.cos(th);
    const q = rr + 0.03;
    /* Le stecche seguono la piega della tela, poco sotto. */
    let prima = [s * 0.05, colmo - 0.1, c * 0.05];
    for (let i = 1; i <= 4; i++) {
      const v = i / 4;
      const qui = [s * q * v, colmo - 0.06 + (falda - colmo + 0.06) * Math.pow(v, 1.12) - 0.032, c * q * v];
      pezzi.push(stecca(prima, qui, 0.026, 0.034));
      prima = qui;
    }
    pezzi.push(stecca([s * 0.05, falda - 0.08, c * 0.05], [s * rr * 0.55, falda + 0.21, c * rr * 0.55], 0.02, 0.024));
  }
  return unisci(pezzi);
}

/* ------------------------------------------------------------------ Verde */

/** Una fronda di palma con le foglioline, distesa lungo +x e arcuata verso il basso. */
export function fronda(L = 1.5, coppie = 24) {
  const pos = [];
  const asse = (t) => [L * (t - 0.1 * t * t), L * (0.34 * t - 0.72 * t * t), 0];
  const tri = (a, b, c) => pos.push(...a, ...b, ...c);
  const N = 10;
  for (let i = 0; i < N; i++) {
    /* Il rachide: una costola sottile che si assottiglia. */
    const a = asse(i / N), b = asse((i + 1) / N), wa = 0.013 * (1 - i / N) + 0.003, wb = 0.013 * (1 - (i + 1) / N) + 0.003;
    tri([a[0], a[1], -wa], [a[0], a[1], wa], [b[0], b[1], wb]);
    tri([a[0], a[1], -wa], [b[0], b[1], wb], [b[0], b[1], -wb]);
  }
  for (let i = 0; i < coppie; i++) {
    const t = 0.13 + (i / (coppie - 1)) * 0.86;
    const p = asse(t);
    const lung = L * 0.36 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.16 + t * 0.8)), 0.7) + 0.02;
    const ap = 1.08 - t * 0.72; // l'angolo con il rachide si chiude verso la punta
    for (const lato of [-1, 1]) {
      const dx = Math.cos(ap), dz = Math.sin(ap) * lato;
      const w = 0.0125 + 0.006 * Math.sin(Math.PI * t);
      const px = -dz * w, pz = dx * w;
      const m = [p[0] + dx * lung * 0.5, p[1] + 0.03 - lung * 0.07, p[2] + dz * lung * 0.5];
      const f = [p[0] + dx * lung, p[1] - lung * 0.42, p[2] + dz * lung];
      const b0 = [p[0] - px * 0.6, p[1], p[2] - pz * 0.6], b1 = [p[0] + px * 0.6, p[1], p[2] + pz * 0.6];
      const m0 = [m[0] - px, m[1], m[2] - pz], m1 = [m[0] + px, m[1], m[2] + pz];
      if (lato > 0) { tri(b0, b1, m1); tri(b0, m1, m0); tri(m0, m1, f); } else { tri(b1, b0, m0); tri(b1, m0, m1); tri(m1, m0, f); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  /* Le normali piegate verso l'alto: la chioma prende luce in modo morbido. */
  const n = g.attributes.normal, v = new Vector3();
  for (let i = 0; i < n.count; i++) {
    v.set(n.getX(i), n.getY(i), n.getZ(i));
    if (v.y < 0) v.negate();
    v.y += 0.7; v.normalize();
    n.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
}

/** Un ciuffo di foglie: tante foglioline sparse su una palla di raggio 1. */
export function ciuffo(foglie = 90, seme = 5) {
  const R = casuale(seme), pos = [], nor = [];
  const c = new Vector3(), n = new Vector3(), a = new Vector3(), b = new Vector3();
  for (let i = 0; i < foglie; i++) {
    const y = 1 - 1.75 * R(), th = R() * 6.283, s = Math.sqrt(Math.max(0, 1 - y * y));
    n.set(Math.cos(th) * s, y, Math.sin(th) * s);
    c.copy(n).multiplyScalar(0.72 + R() * 0.34);
    /* La foglia punta in fuori e un po' in su. */
    a.copy(n).add(new Vector3((R() - 0.5) * 1.3, R() * 0.9, (R() - 0.5) * 1.3)).normalize();
    b.crossVectors(a, new Vector3(R() - 0.5, R() - 0.5, R() - 0.5)).normalize();
    const L = 0.24 + R() * 0.16, w = L * 0.3;
    const p0 = c, p1 = c.clone().addScaledVector(a, L * 0.5).addScaledVector(b, w), p2 = c.clone().addScaledVector(a, L), p3 = c.clone().addScaledVector(a, L * 0.5).addScaledVector(b, -w);
    for (const p of [p0, p1, p2, p0, p2, p3]) { pos.push(p.x, p.y, p.z); nor.push(n.x, n.y * 0.8 + 0.35, n.z); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  return g;
}

/** Un mazzo di ortensie bianche (raggio circa 17 cm): { petali, foglie }, con la base a y = 0. */
export function ortensie(seme = 9) {
  const R = casuale(seme), petali = [], foglie = [];
  const teste = [[0, 0.13, 0]];
  for (let k = 0; k < 6; k++) { const a = (k / 6) * 6.283 + R() * 0.4; teste.push([Math.cos(a) * 0.1, 0.085 + R() * 0.02, Math.sin(a) * 0.1]); }
  for (let k = 0; k < 3; k++) { const a = (k / 3) * 6.283 + 0.5; teste.push([Math.cos(a) * 0.055, 0.16, Math.sin(a) * 0.055]); }
  const pos = [], nor = [];
  const n = new Vector3(), a = new Vector3(), b = new Vector3(), c = new Vector3();
  for (const [x, y, z] of teste) {
    petali.push(new THREE.IcosahedronGeometry(0.058, 1).translate(x, y, z));
    for (let k = 0; k < 46; k++) {
      const h = 1 - 1.7 * R(), th = R() * 6.283, s = Math.sqrt(Math.max(0, 1 - h * h));
      n.set(Math.cos(th) * s, h, Math.sin(th) * s);
      a.set(R() - 0.5, R() - 0.5, R() - 0.5).cross(n).normalize();
      b.crossVectors(n, a);
      const r = 0.066 + R() * 0.008, w = 0.0125 + R() * 0.004;
      c.set(x, y, z).addScaledVector(n, r);
      const q = [[-1, 0], [0, -1], [1, 0], [0, 1]].map(([i, j]) => c.clone().addScaledVector(a, i * w).addScaledVector(b, j * w).addScaledVector(n, (R() - 0.5) * 0.008));
      for (const p of [q[0], q[1], q[2], q[0], q[2], q[3]]) { pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
  petali.push(g);
  for (let k = 0; k < 7; k++) {
    const t = (k / 7) * 6.283 + R() * 0.5;
    foglie.push(superficie(4, 2, (u, v) => {
      const L = 0.13, w = 0.036 * Math.sin(Math.PI * Math.min(1, u * 0.96 + 0.04)) * (v * 2 - 1);
      const q = 0.07 + u * L;
      return [Math.cos(t) * q - Math.sin(t) * w, 0.045 + 0.03 * Math.sin(u * 2.6) - u * 0.03 + Math.abs(w) * 0.4, Math.sin(t) * q + Math.cos(t) * w];
    }));
  }
  for (let k = 0; k < 9; k++) { const t = (k / 9) * 6.283; foglie.push(stecca([Math.cos(t) * 0.05, 0.08, Math.sin(t) * 0.05], [Math.cos(t + 2.4) * 0.03, -0.15, Math.sin(t + 2.4) * 0.03], 0.006, 0.006)); }
  return { petali: unisci(petali), foglie: unisci(foglie) };
}

/* ----------------------------------------------------------------- Cabana */

/** Una tenda raccolta e legata: larga `larg` in alto, stretta al nodo. Pende da y = h a terra, lungo +x. */
export function tenda(larg, h, nodo = 0.42) {
  return superficie(44, 22, (u, v) => {
    const y = h * (1 - v);
    const q = y / h;
    /* Quanto è aperta: tutta in alto, stretta al nodo, di nuovo morbida in basso. */
    const s = q > nodo ? 0.2 + 0.8 * Math.pow((q - nodo) / (1 - nodo), 1.5) : 0.2 + 0.24 * Math.pow((nodo - q) / nodo, 0.8);
    const onde = Math.sin(u * Math.PI * 2 * 7) * (0.028 + 0.03 * (1 - s)) + Math.sin(u * Math.PI * 2 * 3 + 1.1) * 0.018;
    const cade = q > nodo ? -0.12 * u * Math.sin(Math.PI * Math.min(1, (q - nodo) / (1 - nodo))) : 0;
    return [u * larg * s, y + cade * (1 - v), onde];
  });
}

/** Il telo teso sul tetto della cabana: si abbassa fra una trave e l'altra. */
export function telo(l, p, campate = 3) {
  return superficie(26, 24, (u, v) => {
    const c = Math.abs(Math.sin(u * Math.PI * campate));
    const z = (0.5 - v) * p;
    return [(u - 0.5) * l, -0.13 * c - 0.07 * Math.sin(Math.PI * v) * c, z];
  });
}

/* ---------------------------------------------------------------- Poltrona */

/** La scocca avvolgente di una poltrona: aperta davanti (+z), più alta dietro. */
export function scocca(r = 0.4, spess = 0.07, y0 = 0.17, basso = 0.53, alto = 0.76) {
  const arco = 2.25; // mezzo angolo della scocca, da dietro
  const anello = (k) => {
    /* Il giro della sezione: un rettangolo con gli spigoli tondi. */
    const t = k * Math.PI * 2;
    const c = Math.cos(t), s = Math.sin(t);
    const q = (x, e) => Math.sign(x) * Math.pow(Math.abs(x), e);
    return [q(c, 0.45), q(s, 0.3)];
  };
  return superficie(34, 18, (u, v) => {
    const a = (u * 2 - 1) * arco;
    const fine = Math.min(1, Math.min(u, 1 - u) * 22);          // si chiude alle due estremità
    const cima = basso + (alto - basso) * Math.pow(Math.max(0, Math.cos(a * 0.62)), 2);
    const [ox, oy] = anello(v);
    const rr = r + ox * (spess / 2) * fine;
    const y = (y0 + cima) / 2 + oy * ((cima - y0) / 2) * (0.6 + 0.4 * fine);
    return [Math.sin(a) * rr, y, -Math.cos(a) * rr];
  });
}

/* ------------------------------------------------------------------- Vasi */

/** Un vaso quadro in cemento, appena rastremato in basso, con il bordo e la terra dentro. */
export function vasoQuadro(l, h) {
  const g = morbido(l, h, l, 0.025, 1);
  g.translate(0, h / 2, 0);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const k = 0.86 + 0.14 * Math.min(1, p.getY(i) / h);
    p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k);
  }
  g.computeVertexNormals();
  return g;
}

/** Un vaso tondo: profilo morbido, più stretto alla base. */
export function vasoTondo(r, h) {
  const punti = [[0, 0], [0.62, 0], [0.7, 0.03], [0.86, 0.3], [0.97, 0.66], [1, 0.9], [1, 0.985], [0.97, 1], [0.88, 1], [0.86, 0.97], [0.85, 0.88], [0, 0.88]];
  return new THREE.LatheGeometry(punti.map(([x, y]) => new THREE.Vector2(x * r, y * h)), 36);
}
