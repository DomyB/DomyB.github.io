/* =============================================================================
   Piscina: i materiali e i modelli dell'arredo. Lettini in teak con i cuscini
   avorio e bordeaux, daybed, cabana con le tende, salottino, ombrelloni
   esagonali, palme in vaso, fioriere, bancone del bar, lanterne.
   ============================================================================= */
import * as THREE from "../vendor/three.min.js";
import { MAPPA } from "./core.js";
import * as T from "./texture.js";
import * as F from "./forme.js";
import { sgabelli } from "./pianta.js";

const { Vector3, Color } = THREE;

/** Raccoglie molti pezzi e li unisce in poche mesh, una per materiale. */
export class Parti {
  constructor() { this.perMateriale = new Map(); }
  aggiungi(geo, mat, pos = [0, 0, 0], rot = [0, 0, 0], scala = [1, 1, 1]) {
    const m = new THREE.Matrix4().compose(
      new Vector3(...pos),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)),
      new Vector3(...scala),
    );
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    g.applyMatrix4(m);
    for (const k of Object.keys(g.attributes)) if (k !== "position" && k !== "normal" && k !== "uv") g.deleteAttribute(k);
    if (!g.attributes.uv) g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    if (!g.attributes.normal) g.computeVertexNormals();
    if (!this.perMateriale.has(mat)) this.perMateriale.set(mat, []);
    this.perMateriale.get(mat).push(g);
    return this;
  }
  box(mat, l, a, p, pos, rot) { return this.aggiungi(new THREE.BoxGeometry(l, a, p), mat, pos, rot); }
  tondo(mat, l, a, p, pos, rot, r = 0.02) { return this.aggiungi(F.morbido(l, a, p, r, 1), mat, pos, rot); }
  cil(mat, r1, r2, a, seg, pos, rot) { return this.aggiungi(new THREE.CylinderGeometry(r1, r2, a, seg), mat, pos, rot); }
  geometrie() {
    const out = new Map();
    for (const [mat, lista] of this.perMateriale) out.set(mat, THREE.mergeGeometries(lista, false));
    return out;
  }
  mesh(ombre = true) { return gruppoDa(this.geometrie(), ombre); }
}

/** Un gruppo di mesh da una mappa materiale → geometria. */
export function gruppoDa(geometrie, ombre = true) {
  const gr = new THREE.Group();
  for (const [mat, geo] of geometrie) {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = ombre && !mat.userData.senzaOmbra;
    m.receiveShadow = !mat.userData.senzaOmbra;
    if (mat.transparent) m.renderOrder = 4;
    gr.add(m);
  }
  return gr;
}

/* ============================================================== Materiali */

export function creaMateriali(mobile) {
  const n = mobile ? 512 : 1024, p = mobile ? 256 : 512;
  const tex = {
    pietra: T.texPietra(n), cemento: T.texCemento(p), intonaco: T.texIntonaco(p),
    legno: T.texLegno(p), lino: T.texLino(256), contatto: T.texContatto(), luce: T.texLuce(), asciugamano: T.texAsciugamano(),
  };
  tex.pietra.repeat.set(1 / 4.8, 1 / 4.8);
  tex.intonaco.repeat.set(1 / 9, 1 / 9);
  tex.cemento.repeat.set(1.4, 1.4);
  tex.lino.repeat.set(5, 5);
  const std = (o) => new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.8 }, o));
  const doppio = THREE.DoubleSide;
  const mat = {
    pietra: std({ color: "#fffaf6", map: tex.pietra, roughness: 0.4 }),
    bordo: std({ color: "#fbf3ec", map: tex.cemento, roughness: 0.4 }),
    sabbia: std({ color: "#ffffff", map: tex.intonaco, roughness: 1 }),
    muro: std({ color: "#f6ebe1", map: tex.cemento, roughness: 0.85 }),
    cemento: std({ color: "#c3b7a7", map: tex.cemento, bumpMap: tex.cemento, bumpScale: 0.5, roughness: 0.82 }),
    cementoScuro: std({ color: "#968b7f", map: tex.cemento, roughness: 0.6 }),
    marmo: std({ color: "#e4dcd0", map: tex.cemento, roughness: 0.22 }),
    marmoScuro: std({ color: "#4a4541", map: tex.cemento, roughness: 0.25 }),
    teak: std({ color: "#c9b39c", map: tex.legno, roughness: 0.6 }),
    legnoScuro: std({ color: "#94796a", map: tex.legno, roughness: 0.55 }),
    bronzo: std({ color: "#7a5a44", roughness: 0.36, metalness: 0.55 }),
    ottone: std({ color: "#a48a66", roughness: 0.4, metalness: 0.7 }),
    nero: std({ color: "#2c2622", roughness: 0.45, metalness: 0.5 }),
    avorio: std({ color: "#e9dfd3", roughness: 0.96, bumpMap: tex.lino, bumpScale: 0.35 }),
    crema: std({ color: "#cdbfa9", roughness: 0.96, bumpMap: tex.lino, bumpScale: 0.35 }),
    bordeaux: std({ color: "#5c2a2f", roughness: 0.86, bumpMap: tex.lino, bumpScale: 0.35 }),
    velluto: std({ color: "#592a2e", roughness: 0.7, bumpMap: tex.lino, bumpScale: 0.25 }),
    tela: std({ color: "#672c31", roughness: 0.86, side: doppio, emissive: "#3c191c", emissiveIntensity: 0.35, bumpMap: tex.lino, bumpScale: 0.3 }),
    tenda: std({ color: "#eadfce", roughness: 0.95, side: doppio, emissive: "#8f7f69", emissiveIntensity: 0.12 }),
    terra: std({ color: "#4a3a2d", roughness: 1 }),
    tronco: std({ color: "#7d634a", map: tex.legno, roughness: 1 }),
    foglie: std({ color: "#ffffff", vertexColors: true, roughness: 0.62, side: doppio }),
    arbusto: std({ color: "#ffffff", roughness: 0.75, side: doppio }),
    fiore: std({ color: "#ffffff", roughness: 0.8, side: doppio }),
    ortensia: std({ color: "#e6dfd0", roughness: 0.9, side: doppio, emissive: "#5e574b", emissiveIntensity: 0.25 }),
    gambi: std({ color: "#58683a", roughness: 0.8, side: doppio }),
    candela: std({ color: "#fbf1de", roughness: 0.6, emissive: "#ffb765", emissiveIntensity: 0.35 }),
    fiamma: new THREE.MeshBasicMaterial({ color: "#ffd9a0" }),
    led: new THREE.MeshBasicMaterial({ color: "#ffe2b8" }),
    vetro: std({ color: "#ffffff", roughness: 0.04, metalness: 0.1, transparent: true, opacity: 0.16, depthWrite: false, side: doppio }),
    vetroParapetto: std({ color: "#dfe8e6", roughness: 0.05, transparent: true, opacity: 0.2, depthWrite: false, side: doppio }),
    asciugamano: std({ map: tex.asciugamano, roughness: 0.95 }),
  };
  mat.sabbia.map.repeat.set(1 / 9, 1 / 9);
  for (const k of ["fiamma", "led", "vetro", "vetroParapetto"]) mat[k].userData.senzaOmbra = true;
  return { tex, mat };
}

/** Coordinate di texture in metri, proiettate dall'alto o di fianco secondo la faccia. */
export function uvInMetri(g, scala = 1) {
  const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const ny = Math.abs(n.getY(i)), nx = Math.abs(n.getX(i));
    uv[i * 2] = (ny > 0.6 ? p.getX(i) : nx > 0.6 ? p.getZ(i) : p.getX(i)) * scala;
    uv[i * 2 + 1] = (ny > 0.6 ? -p.getZ(i) : p.getY(i)) * scala;
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return g;
}

/* ============================================================ Dettagli */

/** Una lanterna con la candela: quattro montanti, vetro, base e bordo in ottone. */
export function lanterna(p, M, x, y, z, l = 0.2, h = 0.34) {
  p.tondo(M.ottone, l, 0.02, l, [x, y + 0.01, z], undefined, 0.006);
  const m = l / 2 - 0.008;
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) p.box(M.ottone, 0.012, h, 0.012, [x + sx * m, y + h / 2, z + sz * m]);
  for (const s of [-1, 1]) {
    p.box(M.ottone, l, 0.012, 0.012, [x, y + h, z + s * m]);
    p.box(M.ottone, 0.012, 0.012, l, [x + s * m, y + h, z]);
    p.box(M.vetro, l - 0.02, h - 0.03, 0.002, [x, y + h / 2, z + s * m]);
    p.box(M.vetro, 0.002, h - 0.03, l - 0.02, [x + s * m, y + h / 2, z]);
  }
  p.cil(M.candela, l * 0.22, l * 0.22, h * 0.42, 18, [x, y + 0.02 + h * 0.21, z]);
  p.aggiungi(new THREE.SphereGeometry(0.011, 8, 8), M.fiamma, [x, y + 0.045 + h * 0.42, z], [0, 0, 0], [0.8, 2, 0.8]);
}

let _ortensie = null;
/** Un vaso di vetro con le ortensie bianche. */
export function vasoOrtensie(p, M, x, y, z, s = 1) {
  _ortensie = _ortensie || F.ortensie();
  const g = new THREE.LatheGeometry([[0, 0], [0.055, 0], [0.075, 0.02], [0.082, 0.07], [0.07, 0.125], [0.058, 0.15], [0.064, 0.165]].map(([a, b]) => new THREE.Vector2(a, b)), 26);
  p.aggiungi(g, M.vetro, [x, y, z], [0, 0, 0], [s, s, s]);
  p.aggiungi(_ortensie.petali, M.ortensia, [x, y + 0.17 * s, z], [0, x * 3, 0], [s, s, s]);
  p.aggiungi(_ortensie.foglie, M.gambi, [x, y + 0.17 * s, z], [0, x * 3, 0], [s, s, s]);
}

/** Il tavolino cilindrico in pietra, con ciò che ci sta sopra. */
export function tavolino(p, M, x, z, { fiori = false, lume = false, r = 0.3, h = 0.46 } = {}) {
  p.aggiungi(new THREE.LatheGeometry([[0, 0], [r - 0.015, 0], [r, 0.015], [r, h - 0.018], [r - 0.018, h], [0, h]].map(([a, b]) => new THREE.Vector2(a, b)), 40), M.cementoScuro, [x, 0, z]);
  if (fiori) vasoOrtensie(p, M, x + 0.08, h, z + 0.06, 0.95);
  if (lume) lanterna(p, M, x - 0.15, h, z + 0.05, 0.13, 0.2);
}

/* ================================================================ Posti */

/** Un letto in teak: x0…x1 di larghezza, testa verso -z. */
function lettoTeak(p, M, x, l, P, { posti = 1, schiena = true, cuscini = true, h = 0.34 } = {}) {
  const z0 = -P / 2, z1 = P / 2, yb = h - 0.13;
  /* Telaio: fasce, piedi e piano a doghe. */
  for (const s of [-1, 1]) p.box(M.teak, 0.055, 0.11, P, [x + s * (l / 2 - 0.028), yb, 0]);
  for (const z of [z0 + 0.028, z1 - 0.028]) p.box(M.teak, l, 0.11, 0.055, [x, yb, z]);
  for (const s of [-1, 1]) for (const z of [z0 + 0.06, z1 - 0.06]) p.box(M.teak, 0.075, yb, 0.075, [x + s * (l / 2 - 0.05), yb / 2, z]);
  p.box(M.legnoScuro, l - 0.1, 0.03, P - 0.1, [x, yb + 0.02, 0]);
  const w = (l - 0.08) / posti, hm = 0.17, ym = yb + 0.045 + hm / 2;
  const conSchiena = schiena ? 0.62 : 0;
  for (let k = 0; k < posti; k++) {
    const cx = x - (l - 0.08) / 2 + w * (k + 0.5);
    const lungo = P - 0.08 - conSchiena;
    p.aggiungi(F.materasso(w - 0.012, hm, lungo), M.avorio, [cx, ym, z1 - 0.04 - lungo / 2]);
    if (schiena) {
      /* Lo schienale reclinato, con il suo telaio dietro. */
      const a = 0.66, lb = 0.74, py = ym - 0.02, pz = z0 + 0.04 + conSchiena + 0.02;
      const cy = py + Math.sin(a) * lb * 0.5, cz = pz - Math.cos(a) * lb * 0.5;
      p.aggiungi(F.materasso(w - 0.014, 0.14, lb), M.avorio, [cx, cy + 0.03, cz], [a, 0, 0]);
      p.box(M.teak, w - 0.02, 0.03, lb + 0.04, [cx, cy - 0.06, cz - 0.07], [a, 0, 0]);
      p.aggiungi(F.guanciale(w * 0.86, 0.46, 0.19, 3 + k), M.avorio, [cx, ym + 0.33, z0 + 0.4], [-0.72, 0, (k ? -1 : 1) * 0.03]);
      p.aggiungi(F.guanciale(Math.min(0.5, w * 0.68), 0.31, 0.16, 11 + k), M.velluto, [cx + (k ? 0.03 : -0.02), ym + 0.23, z0 + 0.62], [-0.68, (k ? -1 : 1) * 0.06, 0]);
    } else if (cuscini) {
      p.aggiungi(F.guanciale(Math.min(0.48, w * 0.6), 0.32, 0.15, 5 + k), M.velluto, [cx, ym + 0.13, z0 + 0.32], [-1.12, 0.05, 0]);
    }
  }
  return ym + hm / 2;
}

function poltrona(p, M, x, z, giro, cuscino) {
  const q = new Parti();
  q.aggiungi(F.scocca(0.4, 0.075, 0.16, 0.5, 0.76), M.bordeaux);
  q.cil(M.legnoScuro, 0.4, 0.37, 0.05, 30, [0, 0.17, 0]);
  q.aggiungi(new THREE.LatheGeometry([[0, 0], [0.3, 0], [0.335, 0.03], [0.345, 0.1], [0.33, 0.17], [0.28, 0.205], [0.15, 0.22], [0, 0.224]].map(([a, b]) => new THREE.Vector2(a, b)), 40), M.avorio, [0, 0.19, 0.01]);
  q.aggiungi(F.guanciale(0.54, 0.42, 0.2, 21), M.avorio, [0, 0.58, -0.2], [-0.2, 0, 0]);
  if (cuscino) q.aggiungi(F.guanciale(0.38, 0.27, 0.14, 25), M.velluto, [0.02, 0.51, -0.07], [-0.3, 0.12, 0]);
  for (const a of [0.7, 2.44, 3.84, 5.58]) q.cil(M.legnoScuro, 0.022, 0.016, 0.16, 8, [Math.cos(a) * 0.33, 0.08, Math.sin(a) * 0.33]);
  for (const [mat, geo] of q.geometrie()) p.aggiungi(geo, mat, [x, 0, z], [0, giro, 0]);
}

/** Le geometrie di un tipo di posto. Origine al centro, testa verso -z, vista verso +z. */
export function modello(tipo, M) {
  const p = new Parti(), a = new Parti();
  if (tipo === "ombrellone") {
    lettoTeak(p, M, 0, 1.56, 2.12, { posti: 2 });
    for (const x of [-0.37, 0.37]) a.box(M.asciugamano, 0.52, 0.012, 1.1, [x, 0.436, 0.42]);
  } else if (tipo === "lettino") {
    lettoTeak(p, M, 0, 0.86, 2.06, { posti: 1, schiena: false });
    tavolino(p, M, 0.85, -0.5, { r: 0.24, h: 0.42 });
    lanterna(p, M, 0.85, 0.42, -0.5, 0.12, 0.18);
    a.box(M.asciugamano, 0.52, 0.012, 1.25, [0, 0.436, 0.3]);
  } else if (tipo === "daybed") {
    lettoTeak(p, M, 0, 2.12, 2.16, { posti: 2, schiena: false, h: 0.36 });
    /* Due cuscini avorio più grandi contro la testata bassa. */
    p.tondo(M.teak, 2.12, 0.34, 0.05, [0, 0.52, -1.06], undefined, 0.015);
    for (const x of [-0.5, 0.5]) p.aggiungi(F.guanciale(0.86, 0.46, 0.22, 51 + x * 10), M.avorio, [x, 0.63, -0.9], [-0.42, 0, 0]);
    a.box(M.asciugamano, 0.6, 0.012, 1.1, [-0.5, 0.456, 0.42]);
    a.box(M.asciugamano, 0.6, 0.012, 1.1, [0.5, 0.456, 0.42]);
  } else if (tipo === "salotto") {
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sz]) => poltrona(p, M, sx * 1.04, sz * 1.04, Math.atan2(-sx, -sz), sx * sz < 0));
    p.aggiungi(new THREE.LatheGeometry([[0, 0], [0.26, 0], [0.24, 0.05], [0.13, 0.12], [0.12, 0.38], [0.2, 0.43], [0.2, 0.44], [0, 0.44]].map(([r, y]) => new THREE.Vector2(r, y)), 30), M.cementoScuro);
    p.aggiungi(new THREE.LatheGeometry([[0, 0.44], [0.55, 0.44], [0.57, 0.455], [0.57, 0.475], [0.555, 0.49], [0, 0.49]].map(([r, y]) => new THREE.Vector2(r, y)), 48), M.marmoScuro);
    vasoOrtensie(p, M, 0.04, 0.49, 0.02, 0.95);
    lanterna(p, M, -0.24, 0.49, 0.16, 0.12, 0.17);
  } else if (tipo === "gazebo") cabana(p, M);
  return { parti: p.geometrie(), asciugamani: a.perMateriale.size ? a.geometrie() : null };
}

/**
 * Come si vede il posto da chi ci sta seduto: lo stesso letto, ma con lo schienale
 * abbassato e i cuscini raccolti di fianco, così davanti agli occhi resta la vasca.
 * `s` dice da che parte sta l'ombrellone (+1 o -1): i cuscini vanno dall'altra.
 */
export function modelloSeduto(tipo, M, s) {
  const p = new Parti();
  const misure = { ombrellone: [1.56, 2.12, 2, 0.34], lettino: [0.86, 2.06, 1, 0.34], daybed: [2.12, 2.16, 2, 0.36] }[tipo];
  if (!misure) return null;
  const [l, P, posti, h] = misure;
  const y = lettoTeak(p, M, 0, l, P, { posti, schiena: false, cuscini: false, h });
  const fuori = -s * (l / 2), k = tipo === "lettino" ? 0.8 : 1;
  p.aggiungi(F.guanciale(0.78 * k, 0.56 * k, 0.26 * k, 61), M.avorio, [fuori + s * 0.2 * k, y + 0.2 * k, -0.34], [-0.42, s * 0.85, 0, "YXZ"]);
  p.aggiungi(F.guanciale(0.6 * k, 0.46 * k, 0.22 * k, 63), M.velluto, [fuori + s * 0.34 * k, y + 0.16 * k, 0.04], [-0.5, s * 0.72, 0.05, "YXZ"]);
  if (tipo !== "lettino") p.aggiungi(F.guanciale(0.52, 0.4, 0.2, 65), M.velluto, [fuori + s * 0.16, y + 0.15, 0.42], [-0.42, s * 1.15, -0.04, "YXZ"]);
  if (tipo === "lettino") tavolino(p, M, 0.88, 0.1, { r: 0.28, h: 0.42, fiori: true, lume: true });
  return p.geometrie();
}

function cabana(p, M) {
  const X = 1.88, Z = 1.76, H = 2.72, b = 0.14;
  /* Pedana in pietra con il filo di luce sotto. */
  p.aggiungi(uvInMetri(F.morbido(4.0, b, 3.76, 0.015, 1), 1), M.bordo, [0, b / 2 + 0.02, 0]);
  p.box(M.led, 3.9, 0.018, 3.66, [0, 0.012, 0]);
  /* Il telaio: montanti e travi in legno scuro. */
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) p.box(M.legnoScuro, 0.1, H - b, 0.1, [sx * X, b + (H - b) / 2, sz * Z]);
  for (const s of [-1, 1]) {
    p.box(M.legnoScuro, X * 2 + 0.1, 0.1, 0.1, [0, H, s * Z]);
    p.box(M.legnoScuro, 0.1, 0.1, Z * 2, [s * X, H, 0]);
  }
  for (const x of [-X / 3, X / 3]) p.box(M.legnoScuro, 0.05, 0.06, Z * 2, [x, H + 0.03, 0]);
  /* Il telo sul tetto, che si abbassa fra una trave e l'altra, e la balza sui lati. */
  p.aggiungi(F.telo(X * 2 - 0.02, Z * 2 - 0.02, 3), M.tenda, [0, H + 0.05, 0]);
  const balza = (l) => F.superficie(40, 5, (u, v) => {
    const c = Math.abs(Math.sin(u * Math.PI * 3));
    return [(u - 0.5) * l, -v * (0.15 + 0.17 * c), Math.sin(u * Math.PI * 24) * 0.012 * v];
  });
  for (const s of [-1, 1]) {
    p.aggiungi(balza(X * 2), M.tenda, [0, H - 0.02, s * (Z - 0.07)]);
    p.aggiungi(balza(Z * 2), M.tenda, [s * (X - 0.07), H - 0.02, 0], [0, Math.PI / 2, 0]);
  }
  /* Le tende raccolte ai montanti; dietro, un fondale leggero. */
  const h = H - b - 0.06;
  const t = F.tenda(1.45, h), tl = F.tenda(1.05, h);
  p.aggiungi(t, M.tenda, [-X + 0.05, b, Z - 0.02]);
  p.aggiungi(t, M.tenda, [X - 0.05, b, Z - 0.02], [0, Math.PI, 0]);
  p.aggiungi(tl, M.tenda, [-X + 0.02, b, Z - 0.05], [0, Math.PI / 2, 0]);
  p.aggiungi(tl, M.tenda, [X - 0.02, b, Z - 0.05], [0, Math.PI / 2, 0]);
  p.aggiungi(tl, M.tenda, [-X + 0.02, b, -Z + 0.05], [0, -Math.PI / 2, 0]);
  p.aggiungi(tl, M.tenda, [X - 0.02, b, -Z + 0.05], [0, -Math.PI / 2, 0]);
  p.aggiungi(F.superficie(90, 3, (u, v) => [(u - 0.5) * (X * 2 - 0.1), h * (1 - v), Math.sin(u * Math.PI * 34) * 0.03]), M.tenda, [0, b, -Z + 0.02]);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) p.cil(M.bordeaux, 0.115, 0.115, 0.05, 16, [sx * (X - 0.13), b + h * 0.42, sz * (Z - 0.13)]);
  /* Il letto: base, materasso, copriletto bordeaux e una montagna di cuscini. */
  const zl = -0.42;
  p.tondo(M.teak, 2.5, 0.2, 2.2, [0, b + 0.12, zl], undefined, 0.02);
  p.aggiungi(F.materasso(2.42, 0.24, 2.12), M.avorio, [0, b + 0.33, zl]);
  p.aggiungi(F.materasso(2.5, 0.2, 1.42), M.bordeaux, [0, b + 0.37, zl + 0.37]);
  p.tondo(M.crema, 2.5, 0.75, 0.12, [0, b + 0.56, zl - 1.08], undefined, 0.05);
  const y = b + 0.46;
  for (const x of [-0.9, -0.3, 0.3, 0.9]) p.aggiungi(F.guanciale(0.58, 0.5, 0.2, 31 + x * 10), M.avorio, [x, y + 0.24, zl - 0.86], [-0.25, 0, 0]);
  for (const x of [-0.82, 0.82]) p.aggiungi(F.guanciale(0.5, 0.42, 0.19, 41 + x * 10), M.velluto, [x, y + 0.2, zl - 0.66], [-0.38, -x * 0.12, 0]);
  for (const x of [-0.22, 0.22]) p.aggiungi(new THREE.SphereGeometry(0.2, 26, 18), M.crema, [x, y + 0.17, zl - 0.62], [-0.3, 0, 0], [1, 1, 0.5]);
  /* Un tavolino tondo e due pouf davanti al letto. */
  p.cil(M.marmoScuro, 0.3, 0.3, 0.035, 34, [1.42, b + 0.42, 1.02]);
  p.cil(M.bronzo, 0.03, 0.03, 0.4, 12, [1.42, b + 0.2, 1.02]);
  p.cil(M.bronzo, 0.2, 0.2, 0.02, 26, [1.42, b + 0.01, 1.02]);
  vasoOrtensie(p, M, 1.44, b + 0.437, 1.0, 0.85);
  p.aggiungi(F.materasso(0.52, 0.36, 0.52), M.crema, [-1.36, b + 0.18, 1.02]);
}

/** L'ombrellone: palo, base e stecche in una parte, tela nell'altra, tavolino con fiori e lume. */
export function modelloOmbrellone(M) {
  const p = new Parti(), O = F.OMBRELLONE;
  p.cil(M.bronzo, 0.03, 0.034, O.colmo - 0.02, 16, [0, (O.colmo - 0.02) / 2, 0]);
  p.cil(M.nero, 0.055, 0.055, 0.1, 18, [0, 0.62, 0]);
  p.cil(M.nero, 0.075, 0.09, 0.05, 20, [0, 0.12, 0]);
  p.cil(M.bronzo, 0.05, 0.05, 0.12, 16, [0, O.falda - 0.08, 0]);
  p.aggiungi(new THREE.LatheGeometry([[0, 0], [0.3, 0], [0.31, 0.02], [0.3, 0.06], [0.26, 0.085], [0, 0.09]].map(([r, y]) => new THREE.Vector2(r, y)), 34), M.cementoScuro);
  p.cil(M.bronzo, 0.012, 0.03, 0.09, 12, [0, O.colmo + 0.09, 0]);
  p.aggiungi(new THREE.SphereGeometry(0.026, 14, 10), M.bronzo, [0, O.colmo + 0.14, 0]);
  p.aggiungi(F.steccheOmbrellone(), M.teak);
  const t = new Parti();
  tavolino(t, M, 0, 0, { fiori: true, lume: true, r: 0.36, h: 0.47 });
  return { parti: p.geometrie(), tela: F.telaOmbrellone(), tavolo: t.geometrie() };
}

/* ================================================================= Verde */

/** Una palma in vaso: { base (vaso e tronco), chioma, raggio, y } con l'origine a terra. */
export function palma(M, { vaso, s, seme }) {
  const p = new Parti(), R = T.casuale(seme);
  const hv = vaso === "tondo" ? 0.72 * s : 0.8 * s, l = 0.86 * s;
  if (vaso === "tondo") p.aggiungi(F.vasoTondo(0.52 * s, hv), M.cemento);
  else p.aggiungi(uvInMetri(F.vasoQuadro(l, hv), 0.7), M.cemento);
  p.cil(M.terra, 0.4 * s, 0.4 * s, 0.03, vaso === "tondo" ? 24 : 4, [0, hv - 0.004, 0], [0, vaso === "tondo" ? 0 : Math.PI / 4, 0]);
  /* Il tronco: anelli sovrapposti, come le basi delle vecchie foglie. */
  const ht = (0.95 + R() * 0.3) * s, anelli = 11, px = (R() - 0.5) * 0.16, pz = (R() - 0.5) * 0.16;
  for (let k = 0; k < anelli; k++) {
    const t = k / anelli, r = (0.115 - 0.03 * t) * s;
    p.cil(M.tronco, r * 1.22, r * 0.86, ht / anelli * 1.25, 11, [px * t * t, hv + ht * (t + 0.5 / anelli), pz * t * t], [R() * 0.12, R() * 3, R() * 0.12]);
  }
  const cima = [px, hv + ht, pz];
  /* La chioma: fronde a tre livelli, dalle più tese alle più arcuate. */
  const lista = [], verdi = ["#7b7f52", "#8a8c60", "#666c45", "#989468", "#72784f"].map((c) => new Color(c));
  const semplice = F.fronda(1.42 * s, 32), n = 23;
  for (let k = 0; k < n; k++) {
    const t = k / (n - 1), g = semplice.clone();
    const alza = 1.16 - t * 1.4 + (R() - 0.5) * 0.16, scala = 0.76 + 0.3 * Math.sin(Math.PI * (0.25 + t * 0.6)) + R() * 0.08;
    const m = new THREE.Matrix4().makeRotationY(k * 2.39996 + R() * 0.3)
      .multiply(new THREE.Matrix4().makeRotationZ(alza)).multiply(new THREE.Matrix4().makeRotationX((R() - 0.5) * 0.5))
      .multiply(new THREE.Matrix4().makeScale(scala, scala, scala));
    g.applyMatrix4(m);
    const c = verdi[Math.floor(R() * verdi.length)].clone().multiplyScalar(0.72 + 0.36 * (1 - t) + R() * 0.1);
    const col = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < col.length; i += 3) { col[i] = c.r; col[i + 1] = c.g; col[i + 2] = c.b; }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    lista.push(g);
  }
  return { base: p.geometrie(), chioma: THREE.mergeGeometries(lista, false), cima, raggio: 1.15 * s };
}

/** Gli arbusti fioriti dentro un rettangolo: due InstancedMesh (foglie e fiori). */
export function arbusti(M, r, y, { denso = 5.2, alto = 0.5, seme = 1 } = {}) {
  const R = T.casuale(seme), l = r.x1 - r.x0, p = r.z1 - r.z0, n = Math.round(l * p * denso);
  const g = F.ciuffo(130, 5);
  const foglie = new THREE.InstancedMesh(g, M.arbusto, n);
  const verdi = ["#6a6f4a", "#7e8159", "#585e3f", "#8c8a63", "#747852"].map((c) => new Color(c));
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), fiori = [];
  for (let i = 0; i < n; i++) {
    /* Sparsi a griglia disturbata, così non restano buchi. */
    const lungo = l > p, k = (i + 0.5) / n, a = lungo ? k : R(), b = lungo ? R() : k;
    const s = 0.25 + R() * 0.16, h = y + s * 0.35 + R() * alto * 0.55;
    const x = r.x0 + s * 0.55 + a * (l - s * 1.1), z = r.z0 + s * 0.55 + b * (p - s * 1.1);
    q.setFromEuler(new THREE.Euler((R() - 0.5) * 0.5, R() * 6.28, (R() - 0.5) * 0.5));
    m.compose(new Vector3(x, h, z), q, new Vector3(s, s * (1 + R() * 0.55), s));
    foglie.setMatrixAt(i, m);
    foglie.setColorAt(i, verdi[Math.floor(R() * verdi.length)].clone().multiplyScalar(0.78 + R() * 0.36));
    for (let f = 0; f < 5; f++) {
      const u = 0.12 + R() * 0.88, t = R() * 6.28, w = Math.sqrt(Math.max(0, 1 - u * u));
      fiori.push([x + Math.cos(t) * w * s * 1.12, h + u * s * 1.5, z + Math.sin(t) * w * s * 1.12, 0.7 + R() * 0.7]);
    }
  }
  const fg = new THREE.IcosahedronGeometry(0.026, 0);
  const petali = new THREE.InstancedMesh(fg, M.fiore, fiori.length);
  const rosa = ["#f4e6df", "#e9c9c4", "#dba9a8", "#fbf4ea"].map((c) => new Color(c));
  fiori.forEach(([x, h, z, s], i) => {
    m.compose(new Vector3(x, h, z), q.setFromEuler(new THREE.Euler(R() * 3, R() * 3, 0)), new Vector3(s, s * 0.7, s));
    petali.setMatrixAt(i, m);
    petali.setColorAt(i, rosa[Math.floor(R() * rosa.length)]);
  });
  foglie.castShadow = foglie.receiveShadow = true;
  petali.receiveShadow = true;
  return [foglie, petali];
}

/* =================================================================== Bar */

export function bar(M) {
  const p = new Parti(), B = MAPPA.bar;
  const cx = (B.x0 + B.x1) / 2, cz = (B.z0 + B.z1) / 2, l = B.x1 - B.x0, w = B.z1 - B.z0;
  const uv = (g) => uvInMetri(g, 0.55);
  /* Il corpo rientrato, le spalle ai lati e il piano spesso in marmo. */
  p.aggiungi(uv(new THREE.BoxGeometry(l - 0.3, 0.96, w - 0.5)), M.muro, [cx, 0.48, cz]);
  for (const x of [B.x0 + 0.09, B.x1 - 0.09]) p.aggiungi(uv(F.morbido(0.18, 0.98, w, 0.012, 1)), M.cemento, [x, 0.49, cz]);
  p.aggiungi(uv(F.morbido(l + 0.06, 0.13, w + 0.08, 0.018, 1)), M.marmo, [cx, 1.045, cz]);
  /* I fili di luce sotto il piano, davanti e dietro, e a terra. */
  for (const s of [-1, 1]) {
    p.box(M.led, l - 0.4, 0.014, 0.02, [cx, 0.965, cz + s * (w / 2 - 0.22)]);
    p.box(M.led, l - 0.4, 0.014, 0.02, [cx, 0.012, cz + s * (w / 2 - 0.23)]);
  }
  /* Sul piano: il lavello incassato, i calici, le bottiglie, il vaso di fiori. */
  const y = 1.11;
  p.box(M.nero, 1.0, 0.006, 0.42, [cx - 1.0, y + 0.002, cz - 0.12]);
  p.box(M.marmoScuro, 0.92, 0.008, 0.34, [cx - 1.0, y + 0.004, cz - 0.12]);
  p.aggiungi(new THREE.TorusGeometry(0.09, 0.011, 10, 20, Math.PI), M.ottone, [cx - 1.0, y + 0.24, cz - 0.28], [0, Math.PI / 2, 0]);
  p.cil(M.ottone, 0.011, 0.011, 0.24, 10, [cx - 1.0, y + 0.12, cz - 0.37]);
  const calice = [[0.03, 0], [0.032, 0.004], [0.004, 0.01], [0.004, 0.09], [0.034, 0.13], [0.038, 0.17], [0.03, 0.21]].map(([a, b]) => new THREE.Vector2(a, b));
  for (let k = 0; k < 6; k++) p.aggiungi(new THREE.LatheGeometry(calice, 16), M.vetro, [cx + 1.05 + (k % 3) * 0.1, y, cz - 0.2 + Math.floor(k / 3) * 0.11]);
  const bott = [[0, 0], [0.036, 0], [0.038, 0.01], [0.038, 0.17], [0.014, 0.23], [0.013, 0.3], [0, 0.3]].map(([a, b]) => new THREE.Vector2(a, b));
  [M.velluto, M.nero, M.gambi, M.ottone].forEach((mat, k) => p.aggiungi(new THREE.LatheGeometry(bott, 18), mat, [cx + 1.52 + k * 0.095, y, cz - 0.16 + (k % 2) * 0.05]));
  p.cil(M.ottone, 0.03, 0.04, 0.17, 16, [cx - 0.36, y + 0.085, cz - 0.16]);
  p.aggiungi(F.vasoTondo(0.15, 0.2), M.cemento, [cx, y, cz]);
  vasoOrtensie(p, M, cx, y + 0.02, cz, 1.5);
  lanterna(p, M, cx + 0.5, y, cz + 0.2, 0.15, 0.24);
  lanterna(p, M, B.x0 + 0.42, y, cz + 0.12, 0.15, 0.24);
  /* Gli sgabelli: seduta bordeaux con lo schienale basso, gambe in bronzo. */
  for (const [x, z] of sgabelli()) {
    const verso = z > cz ? 1 : -1, q = new Parti();
    q.aggiungi(F.materasso(0.38, 0.1, 0.38), M.velluto, [0, 0.76, 0]);
    q.aggiungi(F.scocca(0.19, 0.035, 0.72, 0.84, 0.95), M.bordeaux, [0, 0, 0], [0, Math.PI, 0]);
    for (const a of [0.78, 2.36, 3.93, 5.5]) q.aggiungi(F.stecca([Math.cos(a) * 0.12, 0.71, Math.sin(a) * 0.12], [Math.cos(a) * 0.215, 0, Math.sin(a) * 0.215], 0.022, 0.022), M.bronzo);
    q.aggiungi(new THREE.TorusGeometry(0.185, 0.009, 8, 26), M.bronzo, [0, 0.27, 0], [Math.PI / 2, 0, 0]);
    for (const [mat, geo] of q.geometrie()) p.aggiungi(geo, mat, [x, 0, z], [0, verso > 0 ? 0 : Math.PI, 0]);
  }
  return p;
}
