/* =============================================================================
   Piscina: la scena 3D.
   Costruisce l'area piscina della pianta (vasca, solarium, bar, servizi, alberi,
   area giochi) e i posti prenotabili, e gestisce tutto ciò che si fa con il
   mouse o con le dita: girare attorno, vista dall'alto, passaggio sopra un posto,
   clic, "siediti qui" (la vista dal posto), il sole che si sposta con l'ora e,
   nell'area riservata, lo spostamento dei posti.
   Usa three.js (vendor/three.min.js, licenza MIT).
   ============================================================================= */
import * as THREE from "../vendor/three.min.js";
import {
  MAPPA, VASCA, SOLARIUM, GIOCHI, TIPI, curvaAperta, direzioneSole, problemiPosto, isoData,
} from "./core.js";

const { Vector3, Vector2, Color } = THREE;

export const COLORI_STATO = {
  libero: "#4fa673",
  parziale: "#d69c3a",
  occupato: "#b8404b",
  selezionato: "#f1d58e",
  filtrato: "#a39a8b",
  errore: "#ff3b30",
};

const ACQUA_Y = -0.1;
const FONDO_Y = -1.5;
const BORDO_Y = 0.1;
const ALTEZZA_PIN = { ombrellone: 3.0, lettino: 1.4, daybed: 2.9, gazebo: 3.9 };

/* ================================================================== Utilità */

function casuale(seme) {
  let s = (seme >>> 0) || 1;
  return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
}

function texCanvas(larg, alt, disegna, { srgb = true, ripeti = true } = {}) {
  const c = document.createElement("canvas");
  c.width = larg; c.height = alt;
  disegna(c.getContext("2d"), larg, alt);
  const t = new THREE.CanvasTexture(c);
  if (ripeti) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function rumore(g, l, a, n, colori, rmin, rmax, alpha, R) {
  for (let i = 0; i < n; i++) {
    g.globalAlpha = alpha * (0.4 + R() * 0.6);
    g.fillStyle = colori[Math.floor(R() * colori.length)];
    const r = rmin + R() * (rmax - rmin);
    g.fillRect(R() * l, R() * a, r, r * (0.6 + R()));
  }
  g.globalAlpha = 1;
}

/** Un poligono (lista di [x, z]) spostato verso l'esterno di d metri (verso l'interno se d < 0). */
function offsetPoligono(p, d) {
  let area = 0;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) area += (p[j][0] - p[i][0]) * (p[j][1] + p[i][1]);
  const s = area > 0 ? 1 : -1;
  return p.map((pt, i) => {
    const a = p[(i - 1 + p.length) % p.length], b = p[(i + 1) % p.length];
    let nx = (b[1] - a[1]), nz = -(b[0] - a[0]);
    const l = Math.hypot(nx, nz) || 1;
    nx /= l; nz /= l;
    return [pt[0] + nx * d * s, pt[1] + nz * d * s];
  });
}

function shapeDa(poly) {
  return new THREE.Shape(poly.map(([x, z]) => new Vector2(x, -z)));
}

/** Una forma piana stesa sul terreno all'altezza y, con le coordinate di texture in metri. */
function pavimento(shape, y) {
  const g = new THREE.ShapeGeometry(shape, 1);
  g.rotateX(-Math.PI / 2);
  g.translate(0, y, 0);
  return g;
}

/** Ricalcola le coordinate di texture dalle posizioni (proiezione dall'alto, in metri). */
function uvDallAlto(g, scala = 1) {
  const p = g.attributes.position;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) * scala; uv[i * 2 + 1] = -p.getZ(i) * scala; }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return g;
}

/** Raccoglie molti pezzi e li unisce in poche mesh, una per materiale. */
class Parti {
  constructor() { this.perMateriale = new Map(); }
  aggiungi(geo, mat, pos = [0, 0, 0], rot = [0, 0, 0], scala = [1, 1, 1]) {
    const m = new THREE.Matrix4().compose(
      new Vector3(pos[0], pos[1], pos[2]),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(rot[0], rot[1], rot[2])),
      new Vector3(scala[0], scala[1], scala[2]),
    );
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    g.applyMatrix4(m);
    for (const k of Object.keys(g.attributes)) if (k !== "position" && k !== "normal" && k !== "uv") g.deleteAttribute(k);
    if (!g.attributes.uv) g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    if (!g.attributes.normal) g.computeVertexNormals();
    if (!this.perMateriale.has(mat)) this.perMateriale.set(mat, []);
    this.perMateriale.get(mat).push(g);
    geo.dispose();
    return this;
  }
  box(mat, l, a, p, pos, rot) { return this.aggiungi(new THREE.BoxGeometry(l, a, p), mat, pos, rot); }
  cil(mat, r1, r2, a, seg, pos, rot) { return this.aggiungi(new THREE.CylinderGeometry(r1, r2, a, seg), mat, pos, rot); }
  sfera(mat, r, pos, scala) { return this.aggiungi(new THREE.SphereGeometry(r, 20, 14), mat, pos, [0, 0, 0], scala); }
  geometrie() {
    const out = new Map();
    for (const [mat, lista] of this.perMateriale) out.set(mat, THREE.mergeGeometries(lista, false));
    return out;
  }
  mesh(ombre = true) {
    const gr = new THREE.Group();
    for (const [mat, geo] of this.geometrie()) {
      const m = new THREE.Mesh(geo, mat);
      m.castShadow = ombre; m.receiveShadow = true;
      gr.add(m);
    }
    return gr;
  }
}

function easeInOut(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
function lerp(a, b, t) { return a + (b - a) * t; }
function smooth(a, b, x) { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }

export function altezzaSuolo(x, z) {
  const p = MAPPA.pedana;
  return x > p.x0 && x < p.x1 && z > p.z0 && z < p.z1 ? p.h : 0;
}

/* ============================================================ Shader acqua */

const CAUSTICHE = /* glsl */`
  float caustiche(vec2 uv, float t) {
    vec2 p = mod(uv * 6.28318, 6.28318) - 250.0;
    vec2 i = p;
    float c = 1.0;
    float inten = 0.005;
    for (int n = 0; n < 4; n++) {
      float tt = t * (1.0 - (3.5 / float(n + 1)));
      i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));
      c += 1.0 / length(vec2(p.x / (sin(i.x + tt) / inten), p.y / (cos(i.y + tt) / inten)));
    }
    c /= 4.0;
    c = 1.17 - pow(c, 1.4);
    return pow(abs(c), 8.0);
  }
`;

function materialeAcqua(u) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: u,
    vertexShader: /* glsl */`
      varying vec3 vW;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0);
        vW = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */`
      uniform float uT;
      uniform vec3 uSole;
      uniform vec3 uColSole;
      uniform vec3 uCielo;
      uniform vec3 uOrizzonte;
      uniform vec3 uAcqua;
      uniform float uLuce;
      uniform float uNotte;
      varying vec3 vW;
      vec2 onda(vec2 p, vec2 d, float f, float v, float a) {
        return d * f * a * cos(dot(p, d) * f + uT * v);
      }
      void main() {
        vec2 p = vW.xz;
        vec2 g = onda(p, normalize(vec2(1.0, 0.35)), 1.6, 1.2, 0.03)
               + onda(p, normalize(vec2(-0.45, 1.0)), 2.3, 1.5, 0.022)
               + onda(p, normalize(vec2(0.7, -0.8)), 4.3, 2.2, 0.012)
               + onda(p, normalize(vec2(-1.0, -0.25)), 7.1, 3.0, 0.007)
               + onda(p, normalize(vec2(0.2, 1.0)), 11.3, 3.9, 0.004);
        vec3 n = normalize(vec3(-g.x, 1.0, -g.y));
        vec3 v = normalize(cameraPosition - vW);
        float cv = max(dot(n, v), 0.0);
        float fres = 0.02 + 0.98 * pow(1.0 - cv, 5.0);
        vec3 r = reflect(-v, n);
        vec3 cielo = mix(uOrizzonte, uCielo, smoothstep(0.0, 0.7, r.y));
        float sole = step(0.0, uSole.y);
        float spec = pow(max(dot(r, uSole), 0.0), 260.0) * 4.0 * sole;
        float bagliore = pow(max(dot(r, uSole), 0.0), 30.0) * 0.22 * sole;
        vec3 col = mix(uAcqua * (0.45 + 0.55 * uLuce), cielo, fres * 0.85) + uColSole * (spec + bagliore);
        col += uNotte * vec3(0.02, 0.13, 0.16);
        float alpha = clamp(0.3 + fres * 0.62 + spec, 0.0, 1.0);
        gl_FragColor = vec4(col, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}

function materialeVasca(u) {
  return new THREE.ShaderMaterial({
    uniforms: u,
    vertexShader: /* glsl */`
      varying vec3 vW;
      varying vec3 vN;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0);
        vW = w.xyz;
        vN = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */`
      uniform float uT;
      uniform float uLuce;
      uniform float uNotte;
      uniform vec3 uPiastrella;
      uniform vec3 uFuga;
      varying vec3 vW;
      varying vec3 vN;
      ${CAUSTICHE}
      void main() {
        bool fondo = abs(vN.y) > 0.5;
        vec2 p = fondo ? vW.xz : vec2(vW.x + vW.z, vW.y);
        vec2 q = fract(p / 0.25);
        float fuga = max(step(q.x, 0.07), step(q.y, 0.07));
        vec3 col = mix(uPiastrella, uFuga, fuga);
        /* Una fascia di mosaico più scuro sotto il bordo. */
        if (!fondo && vW.y > -0.38) col = mix(col, uFuga * 0.75, 0.7);
        float prof = clamp(-vW.y / 1.5, 0.0, 1.0);
        col *= mix(1.0, 0.72, prof);
        float c = caustiche(vW.xz * 0.21, uT * 0.5);
        col += vec3(0.9, 1.0, 0.97) * c * (fondo ? 0.42 : 0.22) * uLuce;
        col *= 0.28 + 0.8 * uLuce;
        col += uNotte * vec3(0.04, 0.27, 0.33) * (0.45 + 0.55 * prof);
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}

function materialeCielo(u) {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: u,
    vertexShader: /* glsl */`
      varying vec3 vD;
      void main() {
        vD = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uCielo;
      uniform vec3 uOrizzonte;
      uniform vec3 uSole;
      uniform vec3 uColSole;
      uniform float uNotte;
      varying vec3 vD;
      float hash(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 45.164))) * 43758.5453); }
      void main() {
        vec3 d = normalize(vD);
        float h = d.y;
        vec3 col = mix(uOrizzonte, uCielo, pow(clamp(h, 0.0, 1.0), 0.5));
        if (h < 0.0) col = uOrizzonte;
        float s = max(dot(d, uSole), 0.0);
        float vis = smoothstep(-0.06, 0.02, uSole.y);
        col += uColSole * (pow(s, 1400.0) * 8.0 + pow(s, 14.0) * 0.16) * vis;
        if (uNotte > 0.01 && h > 0.05) {
          vec3 cell = floor(d * 260.0);
          float st = step(0.9965, hash(cell));
          col += vec3(st) * uNotte * 0.9;
        }
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}

/* ================================================================== Scena */

export class ScenaPiscina {
  /**
   * @param {HTMLElement} contenitore  l'elemento in cui disegnare (occupa tutto lo spazio)
   * @param {object} opzioni  { modalita: "cliente" | "admin" | "editor", impostazioni }
   */
  constructor(contenitore, opzioni = {}) {
    this.el = contenitore;
    this.modalita = opzioni.modalita || "cliente";
    this.impostazioni = opzioni.impostazioni || {};
    this.mobile = matchMedia("(pointer: coarse)").matches || Math.min(screen.width, screen.height) < 700;
    this.ascoltatori = {};
    this.posti = new Map();
    this.layout = [];
    this.stati = {};
    this.selezionato = null;
    this.sopra = null;
    this.vistaAttuale = "3d";
    this.pov = null;
    this.volo = null;
    this.modificabile = this.modalita === "editor";
    this.trascina = null;
    this.inserimento = null;
    this.data = isoData(new Date());
    this.ora = 11;
    this.t = 0;
    this.attiva = true;
    this.animabili = [];

    this._preparaRenderer();
    this._preparaMateriali();
    this._costruisciAmbiente();
    this._preparaControlli();
    this._preparaEtichette();
    this.setOra(this.ora, this.data);

    this._ultimo = performance.now();
    this._ciclo = this._ciclo.bind(this);
    requestAnimationFrame(this._ciclo);
  }

  /* --------------------------------------------------------------- Eventi */
  on(nome, fn) { (this.ascoltatori[nome] = this.ascoltatori[nome] || []).push(fn); return this; }
  emetti(nome, dati) { (this.ascoltatori[nome] || []).forEach((fn) => fn(dati)); }

  /* ------------------------------------------------------------ Renderer */
  _preparaRenderer() {
    const r = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.mobile ? 1.5 : 2));
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFShadowMap;
    /* Tono "neutro": i colori dei materiali restano quelli scelti, le luci forti si ammorbidiscono. */
    r.toneMapping = THREE.NeutralToneMapping;
    r.toneMappingExposure = 1;
    r.domElement.className = "scena-canvas";
    r.domElement.setAttribute("tabindex", "0");
    r.domElement.setAttribute("aria-label", "Mappa 3D della piscina: trascina per girare, rotella o due dita per avvicinarti, clic su un posto per sceglierlo.");
    this.el.appendChild(r.domElement);
    this.renderer = r;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(40, 1, 0.1, 1500);
    this.camera.position.set(0, 80, 2);

    this._ridimensiona = () => {
      const w = this.el.clientWidth || 1, h = this.el.clientHeight || 1;
      r.setSize(w, h, false);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
    };
    this._ridimensiona();
    this._ro = new ResizeObserver(this._ridimensiona);
    this._ro.observe(this.el);
    if ("IntersectionObserver" in window) {
      this._io = new IntersectionObserver((v) => { this.attiva = v[0].isIntersecting; }, { threshold: 0.01 });
      this._io.observe(this.el);
    }
  }

  /* ------------------------------------------------------------ Materiali */
  /* La tavolozza è quella di El-Even: travertino, teak, verdi scuri da giardino
     romano, tela écru e qualche tocco di bordeaux e ottone. */
  _preparaMateriali() {
    const R = casuale(11);
    const std = (o) => new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.8 }, o));
    this.tex = {
      /* Prato rasato a strisce morbide (una striscia chiara e una scura ogni 6 m). */
      erba: texCanvas(256, 256, (g, l, a) => {
        const chiaro = [126, 146, 84], scuro = [108, 128, 70];
        for (let x = 0; x < l; x++) {
          const t = smooth(-0.35, 0.35, Math.cos((x / l) * Math.PI * 2));
          g.fillStyle = `rgb(${chiaro.map((c, i) => Math.round(scuro[i] + (c - scuro[i]) * t)).join(",")})`;
          g.fillRect(x, 0, 1, a);
        }
        rumore(g, l, a, 4200, ["#5d7340", "#8aa261", "#738a4b", "#93aa69", "#64793f"], 1, 2, 0.32, R);
      }),
      campagna: texCanvas(256, 256, (g, l, a) => {
        g.fillStyle = "#86935c"; g.fillRect(0, 0, l, a);
        rumore(g, l, a, 3000, ["#78864f", "#93a067", "#7f8c55", "#9aa56c"], 1, 3, 0.4, R);
      }),
      pietra: texCanvas(512, 512, (g, n) => this._disegnaTravertino(g, n)),
      legno: texCanvas(256, 256, (g, l, a) => {
        const assi = 10, h = a / assi;
        for (let i = 0; i < assi; i++) {
          const t = R();
          g.fillStyle = `rgb(${Math.round(150 + t * 20)},${Math.round(112 + t * 14)},${Math.round(82 + t * 10)})`;
          g.fillRect(0, i * h, l, h);
          g.globalAlpha = 0.12;
          for (let k = 0; k < 18; k++) {
            g.fillStyle = R() > 0.5 ? "#5e3f27" : "#d2a983";
            g.fillRect(0, i * h + R() * h, l, 1);
          }
          g.globalAlpha = 1;
          g.fillStyle = "rgba(58, 40, 27, 0.8)";
          g.fillRect(0, i * h, l, 1.5);
          g.fillRect(((i * 97) % 7) / 7 * l, i * h, 1.5, h);
        }
      }),
      /* Cotto romano per le terrazze sui tetti. */
      cotto: texCanvas(256, 256, (g, l, a) => {
        const n = 8, c = l / n;
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
          const t = R();
          g.fillStyle = `rgb(${Math.round(176 + t * 20)},${Math.round(118 + t * 14)},${Math.round(90 + t * 10)})`;
          g.fillRect(i * c, j * c, c, c);
        }
        rumore(g, l, a, 900, ["#9c5f45", "#c88d6c", "#a86a4e"], 1, 2, 0.35, R);
        g.fillStyle = "rgba(226, 214, 196, 0.9)";
        for (let i = 0; i < n; i++) { g.fillRect(i * c, 0, 2, a); g.fillRect(0, i * c, l, 2); }
      }),
      gomma: texCanvas(128, 128, (g, l, a) => {
        g.fillStyle = "#cbb79a"; g.fillRect(0, 0, l, a);
        rumore(g, l, a, 1200, ["#bba586", "#d8c6aa", "#b09a7c", "#e2d3ba"], 1, 2, 0.7, R);
      }),
      ghiaia: texCanvas(128, 128, (g, l, a) => {
        g.fillStyle = "#ddd3c1"; g.fillRect(0, 0, l, a);
        rumore(g, l, a, 2600, ["#c9bda7", "#efe7d8", "#b8ab94", "#e6dccb"], 1, 2, 0.8, R);
      }),
      /* Grana del fogliame: grigia, la tinta la dà ogni pianta. */
      fogliame: texCanvas(128, 128, (g, l, a) => {
        g.fillStyle = "#d9d9d9"; g.fillRect(0, 0, l, a);
        rumore(g, l, a, 1800, ["#ffffff", "#b5b5b5", "#9a9a9a", "#ececec", "#c4c4c4"], 1, 3, 0.65, R);
      }),
      corteccia: texCanvas(32, 64, (g, l, a) => {
        g.fillStyle = "#a6947b"; g.fillRect(0, 0, l, a);
        for (let y = 0; y < a; y += 8) { g.fillStyle = "rgba(92, 76, 58, 0.55)"; g.fillRect(0, y, l, 2); g.fillStyle = "rgba(214, 200, 176, 0.5)"; g.fillRect(0, y + 2, l, 1); }
      }),
      /* L'alone di stato attorno a un posto: un anello sottile e netto, appena velato dentro. */
      alone: texCanvas(256, 256, (g, l) => {
        const c = l / 2;
        const gr = g.createRadialGradient(c, c, 0, c, c, c);
        gr.addColorStop(0, "rgba(255,255,255,0.05)");
        gr.addColorStop(0.7, "rgba(255,255,255,0.12)");
        gr.addColorStop(0.83, "rgba(255,255,255,0.32)");
        gr.addColorStop(0.86, "rgba(255,255,255,1)");
        gr.addColorStop(0.905, "rgba(255,255,255,1)");
        gr.addColorStop(0.935, "rgba(255,255,255,0.28)");
        gr.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = gr; g.fillRect(0, 0, l, l);
      }, { ripeti: false }),
      /* Un'ombra morbida di contatto sotto ogni posto. */
      ombra: texCanvas(128, 128, (g, l) => {
        const c = l / 2;
        const gr = g.createRadialGradient(c, c, 0, c, c, c);
        gr.addColorStop(0, "rgba(0,0,0,0.42)");
        gr.addColorStop(0.5, "rgba(0,0,0,0.24)");
        gr.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = gr; g.fillRect(0, 0, l, l);
      }, { ripeti: false }),
      asciugamano: texCanvas(64, 128, (g, l, a) => {
        g.fillStyle = "#f4efe6"; g.fillRect(0, 0, l, a);
        g.fillStyle = "#7a1b29";
        for (const y of [0.07, 0.12, 0.86, 0.91]) g.fillRect(0, y * a, l, a * 0.025);
      }),
    };
    this.tex.erba.repeat.set(1 / 6, 1 / 6);
    this.tex.campagna.repeat.set(1 / 5, 1 / 5);
    this.tex.pietra.repeat.set(1 / 2.4, 1 / 2.4);
    this.tex.legno.repeat.set(1 / 2, 1 / 2);
    this.tex.cotto.repeat.set(1 / 2.4, 1 / 2.4);
    this.tex.gomma.repeat.set(1 / 2, 1 / 2);
    this.tex.ghiaia.repeat.set(1 / 2, 1 / 2);
    this.tex.fogliame.repeat.set(3, 2);
    this.tex.corteccia.repeat.set(1, 7);

    this.mat = {
      erba: std({ map: this.tex.erba, roughness: 0.97 }),
      campagna: std({ map: this.tex.campagna, roughness: 1 }),
      pietra: std({ map: this.tex.pietra, roughness: 0.82 }),
      bordo: std({ map: this.tex.pietra, color: "#fbf8f2", roughness: 0.66 }),
      legno: std({ map: this.tex.legno, roughness: 0.72 }),
      telaio: std({ color: "#8f6446", roughness: 0.6 }),
      legnoScuro: std({ color: "#5b4232", roughness: 0.66 }),
      intonaco: std({ color: "#efe7da", roughness: 0.92 }),
      cotto: std({ map: this.tex.cotto, roughness: 0.9 }),
      bronzo: std({ color: "#3b342c", roughness: 0.42, metalness: 0.65 }),
      ottone: std({ color: "#b8955a", roughness: 0.3, metalness: 0.85 }),
      metallo: std({ color: "#d9dbdb", roughness: 0.22, metalness: 0.9 }),
      cuscino: std({ color: "#f1ebdf", roughness: 0.95 }),
      cuscinoVerde: std({ color: "#3d5244", roughness: 0.95 }),
      cuscinoSabbia: std({ color: "#d8c9ae", roughness: 0.95 }),
      accento: std({ color: "#7a1b29", roughness: 0.8 }),
      tenda: std({ color: "#fbf8f1", roughness: 0.95, side: THREE.DoubleSide, transparent: true, opacity: 0.86 }),
      tela: std({ color: "#efe6d5", roughness: 0.9, side: THREE.DoubleSide }),
      gomma: std({ map: this.tex.gomma, roughness: 0.97 }),
      ghiaia: std({ map: this.tex.ghiaia, roughness: 1 }),
      terracotta: std({ color: "#b2725a", roughness: 0.85 }),
      cespuglio: std({ color: "#46603b", map: this.tex.fogliame, roughness: 0.95 }),
      limoni: std({ color: "#e2c35a", roughness: 0.55 }),
      foglie: std({ color: "#ffffff", map: this.tex.fogliame, roughness: 0.92 }),
      siepe: std({ color: "#ffffff", map: this.tex.fogliame, roughness: 0.95 }),
      tronco: std({ color: "#6f5c4a", roughness: 0.95 }),
      palmaTronco: std({ map: this.tex.corteccia, roughness: 0.95 }),
      fronda: std({ color: "#ffffff", roughness: 0.8, side: THREE.DoubleSide }),
      lampada: std({ color: "#fff6dc", emissive: "#ffcf7a", emissiveIntensity: 0, roughness: 0.4 }),
      vetro: std({ color: "#c7d3d1", roughness: 0.12, metalness: 0.25 }),
      asciugamano: std({ map: this.tex.asciugamano, roughness: 0.95 }),
      bottiglie: std({ color: "#6f8f6a", roughness: 0.15, metalness: 0.1 }),
    };
    /* Ombrelloni in tela écru: il colore della fila è nella balza e nel filetto. */
    this.tele = {
      A: this._telaOmbrellone("#7a1b29"),
      B: this._telaOmbrellone("#9c7a45"),
      D: this._telaOmbrellone("#2f4a3a"),
      X: this._telaOmbrellone("#1f2a33"),
    };
  }

  /** La tela di un ombrellone (vedi la sagoma in _modello): écru a spicchi, con balza e filetto colorati. */
  _telaOmbrellone(colore) {
    const t = texCanvas(256, 96, (g, l, a) => {
      g.fillStyle = "#efe6d5"; g.fillRect(0, 0, l, a);
      for (let i = 0; i < 8; i++) {
        g.fillStyle = i % 2 ? "rgba(255,255,255,0.22)" : "rgba(130,108,76,0.06)";
        g.fillRect((i * l) / 8, 0, l / 8, a);
        g.fillStyle = "rgba(120,98,68,0.28)";
        g.fillRect((i * l) / 8, 0, 1, a);
      }
      /* v = 5/6…1 è la balza (in alto nel disegno), il filetto corre poco sopra il bordo. */
      g.fillStyle = colore;
      g.fillRect(0, 0, l, a / 6 + 1);
      g.fillRect(0, a * 0.215, l, a * 0.045);
    }, { ripeti: false });
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.88, side: THREE.DoubleSide });
  }

  /** Lastre di travertino 120 × 60 cm posate a correre, con le venature orizzontali. */
  _disegnaTravertino(g, n) {
    const colonne = 2, righe = 4, sw = n / colonne, sh = n / righe;
    const lastra = (x, y, seme) => {
      const R = casuale(seme);
      const t = R();
      g.save();
      g.beginPath(); g.rect(x, y, sw, sh); g.clip();
      g.fillStyle = `rgb(${Math.round(228 + t * 12)},${Math.round(219 + t * 11)},${Math.round(201 + t * 10)})`;
      g.fillRect(x, y, sw, sh);
      for (let k = 0; k < 34; k++) {
        g.globalAlpha = 0.06 + R() * 0.1;
        g.fillStyle = R() > 0.35 ? "#b4a283" : "#fffaf0";
        g.fillRect(x - 20 + R() * (sw + 20), y + R() * sh, 20 + R() * 130, 1 + R() * 1.8);
      }
      g.globalAlpha = 1;
      g.restore();
    };
    for (let r = 0; r < righe; r++) {
      const off = (r % 2) * (sw / 2);
      for (let k = 0; k < colonne; k++) {
        /* La lastra a cavallo del bordo è disegnata due volte, uguale, perché la trama si ripeta senza giunte. */
        lastra(k * sw + off, r * sh, 100 + r * 10 + k);
        if (off) lastra(k * sw + off - n, r * sh, 100 + r * 10 + k);
      }
    }
    g.fillStyle = "rgba(150, 134, 108, 0.9)";
    for (let r = 0; r < righe; r++) {
      const off = (r % 2) * (sw / 2);
      g.fillRect(0, r * sh, n, 1.5);
      for (let k = 0; k <= colonne; k++) g.fillRect(k * sw + off, r * sh, 1.5, sh);
    }
  }

  /* ============================================================ Ambiente */
  _costruisciAmbiente() {
    const s = this.scene;

    /* Cielo, foschia calda e luci. */
    this.uCielo = {
      uCielo: { value: new Color("#86aecb") }, uOrizzonte: { value: new Color("#efe5d3") },
      uSole: { value: new Vector3(0, 1, 0) }, uColSole: { value: new Color("#fff0d8") }, uNotte: { value: 0 },
    };
    this.cielo = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), materialeCielo(this.uCielo));
    this.cielo.renderOrder = -10;
    this.cielo.frustumCulled = false;
    s.add(this.cielo);
    s.fog = new THREE.Fog("#efe5d3", 80, 330);
    this._preparaRiflessi();

    this.emisfero = new THREE.HemisphereLight("#e4ecef", "#8b8a69", 0.4);
    s.add(this.emisfero);
    this.sole = new THREE.DirectionalLight("#fff0d8", 2.8);
    this.sole.castShadow = true;
    const ms = this.mobile ? 1024 : 2048;
    this.sole.shadow.mapSize.set(ms, ms);
    const sc = this.sole.shadow.camera;
    sc.left = -34; sc.right = 34; sc.top = 34; sc.bottom = -34; sc.near = 1; sc.far = 220;
    this.sole.shadow.bias = -0.0004;
    this.sole.shadow.normalBias = 0.035;
    this.sole.shadow.radius = this.mobile ? 2 : 3;
    s.add(this.sole);
    s.add(this.sole.target);

    this.occlusori = [];
    this._costruisciTerreno();
    this._costruisciVasca();
    this._costruisciPedana();
    this._costruisciEdifici();
    this._costruisciVerde();
    this._costruisciGiochi();
    this._costruisciArredi();
    this._costruisciDintorni();
    this._costruisciSegnaposto();
  }

  /** Il riflesso del cielo su acqua, metalli e tessuti: una mappa d'ambiente calcolata una volta. */
  _preparaRiflessi() {
    const pm = new THREE.PMREMGenerator(this.renderer);
    const amb = new THREE.Scene();
    const u = {
      uCielo: { value: new Color("#8fb3cd") }, uOrizzonte: { value: new Color("#efe4d0") },
      uSole: { value: new Vector3(0.4, 0.75, 0.5).normalize() }, uColSole: { value: new Color("#ffe6c0").multiplyScalar(0.5) }, uNotte: { value: 0 },
    };
    const cielo = new THREE.Mesh(new THREE.SphereGeometry(40, 32, 16), materialeCielo(u));
    const terra = new THREE.Mesh(new THREE.CircleGeometry(39, 32), new THREE.MeshBasicMaterial({ color: "#8d8a6a" }));
    terra.rotation.x = -Math.PI / 2;
    terra.position.y = -1.5;
    amb.add(cielo, terra);
    this._rtAmbiente = pm.fromScene(amb, 0.02, 0.1, 100);
    this.scene.environment = this._rtAmbiente.texture;
    this.scene.environmentIntensity = 0.6;
    pm.dispose();
    for (const m of [cielo, terra]) { m.geometry.dispose(); m.material.dispose(); }
  }

  _costruisciTerreno() {
    const s = this.scene;
    const si = MAPPA.sito, ing = MAPPA.ingresso;
    const esterno = offsetPoligono(VASCA, 0.45);
    this.bordoEsterno = esterno;
    const rett = (x0, z0, x1, z1) => [new Vector2(x0, -z0), new Vector2(x1, -z0), new Vector2(x1, -z1), new Vector2(x0, -z1)];
    const stendi = (forma, y, mat) => {
      const m = new THREE.Mesh(pavimento(forma, y), mat);
      m.receiveShadow = true;
      s.add(m);
      this.suolo.push(m);
      return m;
    };
    this.suolo = [];

    /* Fuori dal muro la campagna; dentro il prato rasato a strisce, con il buco del solarium. */
    const campagna = new THREE.Shape(rett(-300, -300, 300, 300));
    campagna.holes.push(new THREE.Path(rett(si.x0, si.z0, si.x1, si.z1)));
    stendi(campagna, 0, this.mat.campagna);
    const prato = new THREE.Shape(rett(si.x0, si.z0, si.x1, si.z1));
    prato.holes.push(new THREE.Path(SOLARIUM.map(([x, z]) => new Vector2(x, -z))));
    stendi(prato, 0, this.mat.erba);

    /* Davanti all'ingresso uno slargo di ghiaia chiara e il viale che si allontana. */
    const cx = ing.arco.x;
    stendi(new THREE.Shape([
      new Vector2(ing.x0 - 1, -si.z1), new Vector2(ing.x1 + 1, -si.z1), new Vector2(ing.x1 + 1, -(si.z1 + 5)),
      new Vector2(cx + 3.6, -(si.z1 + 9)), new Vector2(cx + 3.6, -(si.z1 + 90)),
      new Vector2(cx - 3.6, -(si.z1 + 90)), new Vector2(cx - 3.6, -(si.z1 + 9)), new Vector2(ing.x0 - 1, -(si.z1 + 5)),
    ]), 0.012, this.mat.ghiaia);

    /* Il solarium in travertino, con il buco della vasca. */
    const sol = shapeDa(SOLARIUM);
    sol.holes.push(new THREE.Path(esterno.map(([x, z]) => new Vector2(x, -z))));
    stendi(sol, 0.04, this.mat.pietra);

    /* Il bordo della vasca: travertino chiaro, leggermente rialzato, con lo spigolo arrotondato. */
    const cornice = shapeDa(esterno);
    cornice.holes.push(new THREE.Path(offsetPoligono(VASCA, -0.06).map(([x, z]) => new Vector2(x, -z))));
    const gBordo = new THREE.ExtrudeGeometry(cornice, {
      depth: 0.07, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.025, bevelSegments: 3, curveSegments: 1,
    });
    gBordo.rotateX(-Math.PI / 2);
    const mBordo = new THREE.Mesh(gBordo, this.mat.bordo);
    mBordo.receiveShadow = true;
    s.add(mBordo);
    this.suolo.push(mBordo);

    /* La pedana d'ingresso in teak, con il semicerchio verso la vasca. */
    const forma = new THREE.Shape();
    forma.moveTo(ing.x0, -ing.z1);
    forma.lineTo(ing.x1, -ing.z1);
    forma.lineTo(ing.x1, -ing.z0);
    forma.lineTo(ing.arco.x + ing.arco.r, -ing.z0);
    forma.absarc(ing.arco.x, -ing.arco.z, ing.arco.r, 0, Math.PI, false);
    forma.lineTo(ing.x0, -ing.z0);
    forma.closePath();
    const gIng = new THREE.ExtrudeGeometry(forma, { depth: 0.12, bevelEnabled: false, curveSegments: 32 });
    gIng.rotateX(-Math.PI / 2);
    uvDallAlto(gIng);
    const mIng = new THREE.Mesh(gIng, this.mat.legno);
    mIng.receiveShadow = true;
    s.add(mIng);
    this.suolo.push(mIng);

    /* I vialetti: lastre quadrate di travertino nel prato. */
    const lastre = [];
    for (const v of MAPPA.vialetti) {
      for (let x = v.x0 + 0.55; x <= v.x1 - 0.4; x += 1.05) {
        for (let z = v.z0 + 0.55; z <= v.z1 - 0.4; z += 1.05) lastre.push([x, z]);
      }
    }
    const ml = new THREE.InstancedMesh(new THREE.BoxGeometry(0.9, 0.08, 0.9), this.mat.bordo, lastre.length);
    const m4 = new THREE.Matrix4();
    lastre.forEach(([x, z], i) => { m4.makeTranslation(x, 0.03, z); ml.setMatrixAt(i, m4); });
    ml.receiveShadow = true;
    s.add(ml);
  }

  _costruisciVasca() {
    const s = this.scene;
    this.uAcqua = {
      uT: { value: 0 }, uSole: this.uCielo.uSole, uColSole: this.uCielo.uColSole,
      uCielo: this.uCielo.uCielo, uOrizzonte: this.uCielo.uOrizzonte,
      uAcqua: { value: new Color("#17707c") }, uLuce: { value: 1 }, uNotte: { value: 0 },
    };
    this.uVasca = {
      uT: this.uAcqua.uT, uLuce: this.uAcqua.uLuce, uNotte: this.uAcqua.uNotte,
      uPiastrella: { value: new Color("#93c4be") }, uFuga: { value: new Color("#6b9c97") },
    };
    const matVasca = materialeVasca(this.uVasca);
    const bordo = offsetPoligono(VASCA, -0.06);

    /* Le pareti: una striscia dal bordo fino al fondo. */
    const pos = [], nor = [];
    for (let i = 0; i < bordo.length; i++) {
      const a = bordo[i], b = bordo[(i + 1) % bordo.length];
      const nx = -(b[1] - a[1]), nz = b[0] - a[0];
      const l = Math.hypot(nx, nz) || 1;
      const quad = [[a, BORDO_Y], [b, BORDO_Y], [b, FONDO_Y], [a, BORDO_Y], [b, FONDO_Y], [a, FONDO_Y]];
      for (const [p, y] of quad) { pos.push(p[0], y, p[1]); nor.push(nx / l, 0, nz / l); }
    }
    const gPar = new THREE.BufferGeometry();
    gPar.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    gPar.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
    const mPar = new THREE.Mesh(gPar, matVasca);
    mPar.material.side = THREE.DoubleSide;
    s.add(mPar);

    const mFondo = new THREE.Mesh(pavimento(shapeDa(bordo), FONDO_Y), matVasca);
    s.add(mFondo);

    /* Scaletta in acciaio vicino alla pedana. */
    const p = new Parti();
    const sx = 11.4, sz = -4.6;
    for (const dx of [-0.3, 0.3]) {
      p.cil(this.mat.metallo, 0.025, 0.025, 1.4, 12, [sx + dx, 0.0, sz], [0, 0, 0]);
      p.aggiungi(new THREE.TorusGeometry(0.28, 0.025, 8, 20, Math.PI), this.mat.metallo, [sx + dx, 0.7, sz + 0.28], [0, Math.PI / 2, 0]);
    }
    for (let k = 0; k < 3; k++) p.box(this.mat.metallo, 0.6, 0.03, 0.12, [sx, -0.2 - k * 0.3, sz - 0.05]);
    s.add(p.mesh());

    this.acqua = new THREE.Mesh(pavimento(shapeDa(bordo), ACQUA_Y), materialeAcqua(this.uAcqua));
    this.acqua.renderOrder = 1;
    s.add(this.acqua);
  }

  _costruisciPedana() {
    const pd = MAPPA.pedana;
    const p = new Parti();
    const l = pd.x1 - pd.x0, w = pd.z1 - pd.z0, cx = (pd.x0 + pd.x1) / 2, cz = (pd.z0 + pd.z1) / 2;
    const g = new THREE.BoxGeometry(l, pd.h, w);
    p.aggiungi(uvDallAlto(g.translate(cx, pd.h / 2, cz)), this.mat.legno);
    /* Gradini sul lato verso la vasca e sul lato del prato. */
    for (let k = 0; k < 2; k++) {
      const h = pd.h * (1 - (k + 1) / 3);
      p.aggiungi(uvDallAlto(new THREE.BoxGeometry(0.4, h, w * 0.6).translate(pd.x0 - 0.2 - k * 0.4, h / 2, cz + 0.4)), this.mat.legno);
      p.aggiungi(uvDallAlto(new THREE.BoxGeometry(0.4, h, w * 0.5).translate(pd.x1 + 0.2 + k * 0.4, h / 2, cz)), this.mat.legno);
    }
    /* Un parapetto basso in teak sul lato nord. */
    for (let x = pd.x0 + 0.2; x <= pd.x1 - 0.1; x += 0.9) p.box(this.mat.legnoScuro, 0.07, 0.9, 0.07, [x, pd.h + 0.45, pd.z0 + 0.1]);
    p.box(this.mat.legnoScuro, l - 0.2, 0.05, 0.12, [cx, pd.h + 0.92, pd.z0 + 0.1]);
    const m = p.mesh();
    this.scene.add(m);
    m.traverse((o) => { if (o.isMesh) this.suolo.push(o); });
  }

  /** Una terrazza sul tetto: soletta intonacata, pavimento in cotto e parapetto in travertino. */
  _terrazza(p, x0, x1, z0, z1, y) {
    const l = x1 - x0, w = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, sp = 0.2, hp = 0.24;
    p.box(this.mat.intonaco, l, 0.32, w, [cx, y + 0.16, cz]);
    p.aggiungi(uvDallAlto(new THREE.PlaneGeometry(l - 2 * sp, w - 2 * sp).rotateX(-Math.PI / 2).translate(cx, y + 0.325, cz)), this.mat.cotto);
    p.box(this.mat.bordo, l, hp, sp, [cx, y + 0.32 + hp / 2, z0 + sp / 2]);
    p.box(this.mat.bordo, l, hp, sp, [cx, y + 0.32 + hp / 2, z1 - sp / 2]);
    p.box(this.mat.bordo, sp, hp, w - 2 * sp, [x0 + sp / 2, y + 0.32 + hp / 2, cz]);
    p.box(this.mat.bordo, sp, hp, w - 2 * sp, [x1 - sp / 2, y + 0.32 + hp / 2, cz]);
  }

  _costruisciEdifici() {
    const s = this.scene;
    /* Le insegne: bordeaux El-Even, lettere color avorio. */
    const insegna = (testo, larg) => {
      const disegna = (g, l, a) => {
        g.fillStyle = "#7a1b29"; g.fillRect(0, 0, l, a);
        g.strokeStyle = "rgba(244, 239, 230, 0.55)"; g.lineWidth = 3;
        g.strokeRect(12, 12, l - 24, a - 24);
        g.fillStyle = "#f4efe6";
        g.font = "400 60px Rufina, Georgia, 'Times New Roman', serif";
        g.textAlign = "center"; g.textBaseline = "middle";
        g.fillText(testo, l / 2, a / 2 + 4);
      };
      const t = texCanvas(512, 128, disegna, { ripeti: false });
      if (document.fonts && document.fonts.load) {
        document.fonts.load("60px Rufina").then(() => { disegna(t.image.getContext("2d"), 512, 128); t.needsUpdate = true; }).catch(() => {});
      }
      return new THREE.Mesh(new THREE.PlaneGeometry(larg, larg / 4), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 }));
    };

    /* Il bar: tre pareti, la terrazza in cotto e il bancone a semicerchio. */
    const b = MAPPA.bar;
    const p = new Parti();
    const H = 3.1, sp = 0.3, cx = (b.x0 + b.x1) / 2;
    p.aggiungi(uvDallAlto(new THREE.BoxGeometry(b.x1 - b.x0, 0.12, b.z1 - b.z0).translate(cx, 0.06, (b.z0 + b.z1) / 2)), this.mat.legno);
    p.box(this.mat.intonaco, b.x1 - b.x0, H, sp, [cx, H / 2, b.z0 + sp / 2]);
    p.box(this.mat.intonaco, sp, H, b.z1 - b.z0, [b.x0 + sp / 2, H / 2, (b.z0 + b.z1) / 2]);
    p.box(this.mat.intonaco, sp, H, b.z1 - b.z0, [b.x1 - sp / 2, H / 2, (b.z0 + b.z1) / 2]);
    /* Ripostiglio a sinistra. */
    p.box(this.mat.intonaco, 2.4, H, sp, [b.x0 + 1.2, H / 2, b.z0 + 2.2]);
    p.box(this.mat.legnoScuro, 0.9, 2.1, 0.05, [b.x0 + 1.2, 1.05, b.z0 + 2.37]);
    this._terrazza(p, b.x0 - 0.4, b.x1 + 0.4, b.z0 - 0.4, b.z1 + 1.4, H);
    /* Bancone a semicerchio aperto verso sud, piano in travertino. */
    const bc = [10.2, -13.6];
    const forma = new THREE.Shape();
    forma.absarc(0, 0, 2.35, 0, Math.PI, true);
    forma.absarc(0, 0, 1.75, Math.PI, 0, false);
    const gb = new THREE.ExtrudeGeometry(forma, { depth: 1.1, bevelEnabled: false, curveSegments: 36 });
    gb.rotateX(-Math.PI / 2);
    p.aggiungi(gb, this.mat.legnoScuro, [bc[0], 0.12, bc[1]]);
    const piano = new THREE.Shape();
    piano.absarc(0, 0, 2.5, 0, Math.PI, true);
    piano.absarc(0, 0, 1.65, Math.PI, 0, false);
    const gp = new THREE.ExtrudeGeometry(piano, { depth: 0.06, bevelEnabled: false, curveSegments: 36 });
    gp.rotateX(-Math.PI / 2);
    p.aggiungi(gp, this.mat.bordo, [bc[0], 1.22, bc[1]]);
    /* Sgabelli in ottone con la seduta verde. */
    for (let k = 0; k < 7; k++) {
      const a = Math.PI * (0.08 + (k / 6) * 0.84);
      const x = bc[0] + Math.cos(a) * 2.95, z = bc[1] + Math.sin(a) * 2.95;
      p.cil(this.mat.ottone, 0.025, 0.025, 0.75, 8, [x, 0.5, z]);
      p.cil(this.mat.cuscinoVerde, 0.2, 0.2, 0.08, 18, [x, 0.9, z]);
    }
    /* Scaffali con le bottiglie sulla parete di fondo. */
    p.box(this.mat.legnoScuro, 4.2, 0.05, 0.35, [bc[0], 1.6, b.z0 + 0.5]);
    p.box(this.mat.legnoScuro, 4.2, 0.05, 0.35, [bc[0], 2.1, b.z0 + 0.5]);
    for (let k = 0; k < 16; k++) p.cil(this.mat.bottiglie, 0.05, 0.05, 0.32, 8, [bc[0] - 1.9 + (k % 8) * 0.55, 1.79 + (k > 7 ? 0.5 : 0), b.z0 + 0.5]);
    const m = p.mesh();
    s.add(m);
    m.traverse((o) => { if (o.isMesh) this.occlusori.push(o); });
    const ib = insegna("Bar", 3.2);
    ib.position.set(cx, H + 0.2, b.z1 + 1.42);
    s.add(ib);

    /* Bagni, docce e spogliatoi: un edificio chiuso, anche lui con la terrazza. */
    const w = MAPPA.bagni;
    const q = new Parti();
    const wx = (w.x0 + w.x1) / 2, wz = (w.z0 + w.z1) / 2, Hb = 2.9;
    q.box(this.mat.intonaco, w.x1 - w.x0, Hb, w.z1 - w.z0, [wx, Hb / 2, wz]);
    this._terrazza(q, w.x0 - 0.3, w.x1 + 0.3, w.z0 - 0.25, w.z1 + 0.65, Hb);
    for (const dx of [-1.1, 0, 1.1]) q.box(this.mat.legnoScuro, 0.8, 2.1, 0.06, [wx + dx, 1.05, w.z1 + 0.02]);
    q.box(this.mat.vetro, 2.6, 0.35, 0.05, [wx, 2.45, w.z1 + 0.02]);
    const mb = q.mesh();
    s.add(mb);
    mb.traverse((o) => { if (o.isMesh) this.occlusori.push(o); });
    const iw = insegna("Bagni · Docce", 2.6);
    iw.position.set(wx, Hb + 0.2, w.z1 + 0.67);
    s.add(iw);
  }

  /* ---------------------------------------------------------------- Verde */
  /* Un giardino romano: pini a ombrello, cipressi, sfere di bosso potate e siepi squadrate. */
  _costruisciVerde() {
    const s = this.scene;
    const R = casuale(23);
    this._lobi = [];
    this._cipressi = [];
    this._tronchi = [];
    const palme = [];
    for (const [x, z, r, tipo] of MAPPA.alberi) {
      if (tipo === "palma") palme.push({ x, z, h: 4.6 + R() * 1.8, ax: (R() - 0.5) * 0.2, az: (R() - 0.5) * 0.2, rot: R() * 6.28 });
      else if (tipo === "cespuglio") this._bosso(x, z, r, R);
      else if (r >= 1.6) this._pino(x, z, r, R);
      else this._cipresso(x, z, r, R);
    }
    this._palme = palme;

    /* Siepi di bosso squadrate: blocchi lungo la curva, raccordati da cilindri nelle curve. */
    const blocchi = [], giunti = [];
    for (const linea of MAPPA.siepi) {
      const pts = curvaAperta(linea, 14);
      for (let i = 0; i < pts.length; i++) {
        giunti.push(pts[i]);
        if (!i) continue;
        const [ax, az] = pts[i - 1], [bx, bz] = pts[i];
        const l = Math.hypot(bx - ax, bz - az);
        if (l > 1e-3) blocchi.push({ x: (ax + bx) / 2, z: (az + bz) / 2, l, ang: -Math.atan2(bz - az, bx - ax) });
      }
    }
    const H = 0.95, W = 0.8;
    const gB = new THREE.BoxGeometry(1, H, W);
    gB.translate(0, H / 2, 0);
    const gG = new THREE.CylinderGeometry(W / 2, W / 2, H, 16);
    gG.translate(0, H / 2, 0);
    const mB = new THREE.InstancedMesh(gB, this.mat.siepe, blocchi.length);
    const mG = new THREE.InstancedMesh(gG, this.mat.siepe, giunti.length);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    const verde = new Color("#3e5835");
    blocchi.forEach((b, i) => {
      q.setFromEuler(e.set(0, b.ang, 0));
      m4.compose(new Vector3(b.x, 0, b.z), q, new Vector3(b.l, 1, 1));
      mB.setMatrixAt(i, m4);
      mB.setColorAt(i, verde);
    });
    giunti.forEach(([x, z], i) => {
      m4.compose(new Vector3(x, 0, z), q.identity(), new Vector3(1, 1, 1));
      mG.setMatrixAt(i, m4);
      mG.setColorAt(i, verde);
    });
    for (const m of [mB, mG]) { m.castShadow = true; m.receiveShadow = true; s.add(m); }
  }

  /** Pino a ombrello: tronco alto e una chioma piatta e larga, fatta di più nuvole. */
  _pino(x, z, r, R) {
    const h = 3.0 + r * 1.5;
    this._tronchi.push({ x, z, h: h + 0.3, r: 0.16 + r * 0.04 });
    const c = ["#4d5f3b", "#56683f", "#48593a", "#526440"][Math.floor(R() * 4)];
    this._lobi.push({ x, y: h + r * 0.16, z, sx: r * 1.12, sy: r * 0.4, sz: r * 1.08, c });
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2 + R() * 0.7, d = r * (0.62 + R() * 0.16);
      this._lobi.push({ x: x + Math.cos(a) * d, y: h + R() * 0.3, z: z + Math.sin(a) * d, sx: r * 0.58, sy: r * 0.3, sz: r * 0.56, c });
    }
  }

  /** Cipresso: una fiamma scura, stretta e alta. */
  _cipresso(x, z, r, R) {
    this._cipressi.push({ x, z, h: 5.6 + r * 1.6 + R() * 1.3, r: 0.6 + r * 0.16, c: R() > 0.5 ? "#2f402c" : "#354831" });
  }

  /** Sfera di bosso potata. */
  _bosso(x, z, r, R) {
    this._lobi.push({ x, y: r * 0.88, z, sx: r, sy: r * 0.94, sz: r, c: R() > 0.5 ? "#3f5a35" : "#47613b" });
  }

  _istanziaAlberi() {
    const s = this.scene;
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    const R = casuale(41);

    const L = this._lobi;
    const mL = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 22, 14), this.mat.foglie, L.length);
    L.forEach((c, i) => {
      q.setFromEuler(e.set(0, R() * 6.28, 0));
      m4.compose(new Vector3(c.x, c.y, c.z), q, new Vector3(c.sx, c.sy, c.sz));
      mL.setMatrixAt(i, m4);
      mL.setColorAt(i, new Color(c.c));
    });
    mL.castShadow = true; mL.receiveShadow = true;
    s.add(mL);
    this.occlusori.push(mL);

    const C = this._cipressi;
    const sagoma = [[0, 0], [0.5, 0.02], [0.82, 0.1], [0.97, 0.26], [0.96, 0.46], [0.8, 0.66], [0.55, 0.83], [0.25, 0.95], [0, 1]]
      .map(([a, b]) => new Vector2(a, b));
    const mC = new THREE.InstancedMesh(new THREE.LatheGeometry(sagoma, 14), this.mat.foglie, C.length);
    C.forEach((c, i) => {
      q.setFromEuler(e.set(0, R() * 6.28, 0));
      m4.compose(new Vector3(c.x, 0, c.z), q, new Vector3(c.r, c.h, c.r));
      mC.setMatrixAt(i, m4);
      mC.setColorAt(i, new Color(c.c));
    });
    mC.castShadow = true; mC.receiveShadow = true;
    s.add(mC);
    this.occlusori.push(mC);

    const T = this._tronchi;
    const gTr = new THREE.CylinderGeometry(0.7, 1, 1, 10);
    gTr.translate(0, 0.5, 0);
    const mTr = new THREE.InstancedMesh(gTr, this.mat.tronco, T.length);
    T.forEach((t, i) => {
      m4.compose(new Vector3(t.x, 0, t.z), q.identity(), new Vector3(t.r, t.h, t.r));
      mTr.setMatrixAt(i, m4);
    });
    mTr.castShadow = true;
    s.add(mTr);

    /* Palme: tronco snello ad anelli e un ciuffo di fronde che ondeggia al vento. */
    const P = this._palme;
    const gT = new THREE.CylinderGeometry(0.12, 0.2, 1, 12, 4);
    gT.translate(0, 0.5, 0);
    const mT = new THREE.InstancedMesh(gT, this.mat.palmaTronco, P.length);
    const fronde = this._geometriaFronda();
    const nF = 12;
    const mF = new THREE.InstancedMesh(fronde, this.mat.fronda, P.length * nF);
    this._fronde = [];
    P.forEach((p, i) => {
      q.setFromEuler(e.set(p.ax, 0, p.az));
      m4.compose(new Vector3(p.x, 0, p.z), q, new Vector3(1, p.h, 1));
      mT.setMatrixAt(i, m4);
      const cima = new Vector3(0, p.h, 0).applyQuaternion(q).add(new Vector3(p.x, 0, p.z));
      for (let k = 0; k < nF; k++) {
        this._fronde.push({ cima, yaw: p.rot + (k / nF) * Math.PI * 2 + R() * 0.25, tilt: 0.2 + R() * 0.4, fase: R() * 6.28, s: 0.8 + R() * 0.3 });
        mF.setColorAt(i * nF + k, new Color(["#5c7a46", "#4f6c3d", "#66834c"][Math.floor(R() * 3)]));
      }
    });
    mT.castShadow = true;
    mF.castShadow = true;
    s.add(mT); s.add(mF);
    this._mFronde = mF;
    this._aggiornaFronde(0);
    this.occlusori.push(mF);
  }

  _geometriaFronda() {
    const seg = 12, L = 2.4;
    const pos = [];
    const punto = (t, lato) => {
      const w = 0.36 * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.05)), 0.8);
      const y = -1.0 * t * t + 0.25 * t;
      return [t * L, y - Math.abs(lato) * w * 0.3, lato * w];
    };
    for (let i = 0; i < seg; i++) {
      const t0 = i / seg, t1 = (i + 1) / seg;
      for (const lato of [-1, 1]) {
        const a = punto(t0, 0), b = punto(t1, 0), c = punto(t1, lato), d = punto(t0, lato);
        pos.push(...a, ...b, ...c, ...a, ...c, ...d);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.computeVertexNormals();
    return g;
  }

  _aggiornaFronde(t) {
    if (!this._mFronde) return;
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, "YZX");
    this._fronde.forEach((f, i) => {
      e.set(0, f.yaw + Math.sin(t * 0.9 + f.fase) * 0.04, -f.tilt + Math.sin(t * 1.4 + f.fase) * 0.05);
      q.setFromEuler(e);
      m4.compose(f.cima, q, new Vector3(f.s, f.s, f.s));
      this._mFronde.setMatrixAt(i, m4);
    });
    this._mFronde.instanceMatrix.needsUpdate = true;
  }

  /* L'area giochi: pavimento antitrauma color sabbia, giochi in legno naturale. */
  _costruisciGiochi() {
    const s = this.scene;
    const m = new THREE.Mesh(pavimento(shapeDa(GIOCHI), 0.035), this.mat.gomma);
    m.receiveShadow = true;
    s.add(m);
    this.suolo.push(m);
    const p = new Parti();
    /* Torretta con scivolo e tettuccio in tela. */
    const sx = 20.4, sz = 4.4;
    p.box(this.mat.legno, 1.3, 0.1, 1.3, [sx, 1.5, sz]);
    for (const [dx, dz] of [[-0.58, -0.58], [0.58, -0.58], [-0.58, 0.58], [0.58, 0.58]]) p.box(this.mat.telaio, 0.1, 2.6, 0.1, [sx + dx, 1.3, sz + dz]);
    p.aggiungi(new THREE.ConeGeometry(1.05, 0.7, 4), this.mat.tela, [sx, 2.95, sz], [0, Math.PI / 4, 0]);
    p.box(this.mat.accento, 0.6, 0.05, 3.0, [sx, 0.8, sz + 2.0], [0.52, 0, 0]);
    for (let k = 0; k < 5; k++) p.box(this.mat.telaio, 0.6, 0.05, 0.08, [sx, 0.3 + k * 0.3, sz - 0.85 - k * 0.05]);
    /* Altalena in legno. */
    const ax = 18.0, az = 8.6;
    for (const dx of [-1.2, 1.2]) {
      p.cil(this.mat.telaio, 0.06, 0.06, 2.5, 10, [ax + dx, 1.15, az - 0.5], [0.4, 0, 0]);
      p.cil(this.mat.telaio, 0.06, 0.06, 2.5, 10, [ax + dx, 1.15, az + 0.5], [-0.4, 0, 0]);
    }
    p.cil(this.mat.telaio, 0.06, 0.06, 2.6, 10, [ax, 2.3, az], [0, 0, Math.PI / 2]);
    for (const dx of [-0.5, 0.5]) {
      p.box(this.mat.metallo, 0.02, 1.7, 0.02, [ax + dx - 0.2, 1.42, az]);
      p.box(this.mat.metallo, 0.02, 1.7, 0.02, [ax + dx + 0.2, 1.42, az]);
      p.box(this.mat.accento, 0.5, 0.05, 0.25, [ax + dx, 0.55, az]);
    }
    /* Un dondolo a molla. */
    p.cil(this.mat.cuscinoSabbia, 0.35, 0.35, 0.12, 20, [21.6, 0.55, 9.0]);
    p.cil(this.mat.ottone, 0.08, 0.08, 0.5, 10, [21.6, 0.25, 9.0]);
    s.add(p.mesh());
  }

  _costruisciArredi() {
    const s = this.scene;
    const p = new Parti();
    /* Tavolini in travertino con quattro sedie in teak. */
    for (const [x, z] of MAPPA.tavoli) {
      p.cil(this.mat.bordo, 0.5, 0.5, 0.05, 28, [x, 0.74, z]);
      p.cil(this.mat.bronzo, 0.04, 0.04, 0.72, 8, [x, 0.37, z]);
      p.cil(this.mat.bronzo, 0.25, 0.25, 0.03, 18, [x, 0.02, z]);
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * Math.PI * 2 + 0.4;
        const cx = x + Math.cos(a) * 0.85, cz = z + Math.sin(a) * 0.85;
        p.box(this.mat.telaio, 0.46, 0.05, 0.46, [cx, 0.46, cz], [0, -a, 0]);
        p.box(this.mat.telaio, 0.05, 0.45, 0.46, [x + Math.cos(a) * 1.08, 0.7, z + Math.sin(a) * 1.08], [0, -a, 0]);
        for (const [dx, dz] of [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]]) {
          const rx = dx * Math.cos(-a) - dz * Math.sin(-a), rz = dx * Math.sin(-a) + dz * Math.cos(-a);
          p.box(this.mat.telaio, 0.04, 0.45, 0.04, [cx + rx, 0.22, cz + rz]);
        }
      }
      /* Ombrellone chiuso al centro. */
      p.cil(this.mat.telaio, 0.025, 0.025, 2.4, 8, [x, 1.2, z]);
      p.aggiungi(new THREE.ConeGeometry(0.16, 1.3, 12), this.mat.tela, [x, 1.9, z], [Math.PI, 0, 0]);
    }
    /* Grandi vasi in terracotta con un limone. */
    for (const [x, z] of MAPPA.vasi) {
      p.cil(this.mat.terracotta, 0.5, 0.38, 0.62, 24, [x, 0.31, z]);
      p.cil(this.mat.terracotta, 0.55, 0.55, 0.08, 24, [x, 0.6, z]);
      p.cil(this.mat.tronco, 0.04, 0.05, 0.6, 6, [x, 0.9, z]);
      p.sfera(this.mat.cespuglio, 0.48, [x, 1.38, z], [1, 0.92, 1]);
      const R = casuale(Math.round(x * 100 + z * 10));
      for (let k = 0; k < 7; k++) {
        const a = R() * 6.28, b = (R() - 0.3) * 1.2;
        p.sfera(this.mat.limoni, 0.055, [x + Math.cos(a) * Math.cos(b) * 0.46, 1.38 + Math.sin(b) * 0.42, z + Math.sin(a) * Math.cos(b) * 0.46], [1, 1.15, 1]);
      }
    }
    /* Docce all'aperto in ottone. */
    for (const [x, z] of MAPPA.docce) {
      p.cil(this.mat.legno, 0.5, 0.5, 0.06, 24, [x, 0.07, z]);
      p.cil(this.mat.ottone, 0.04, 0.04, 2.3, 10, [x, 1.15, z]);
      p.cil(this.mat.ottone, 0.18, 0.12, 0.06, 18, [x + 0.25, 2.25, z]);
      p.box(this.mat.ottone, 0.3, 0.03, 0.03, [x + 0.12, 2.3, z]);
    }
    /* Muretto di cinta intonacato, con la copertina in travertino, aperto all'ingresso. */
    const si = MAPPA.sito, ing = MAPPA.ingresso, h = 0.9, sp = 0.3;
    const muro = (x0, z0, x1, z1) => {
      const l = Math.hypot(x1 - x0, z1 - z0);
      p.box(this.mat.intonaco, l, h, sp, [(x0 + x1) / 2, h / 2, (z0 + z1) / 2], [0, -Math.atan2(z1 - z0, x1 - x0), 0]);
      p.box(this.mat.bordo, l + 0.1, 0.07, sp + 0.1, [(x0 + x1) / 2, h + 0.035, (z0 + z1) / 2], [0, -Math.atan2(z1 - z0, x1 - x0), 0]);
    };
    muro(si.x0, si.z0, si.x1, si.z0);
    muro(si.x0, si.z0, si.x0, si.z1);
    muro(si.x1, si.z0, si.x1, si.z1);
    muro(si.x0, si.z1, ing.x0, si.z1);
    muro(ing.x1, si.z1, si.x1, si.z1);
    for (const x of [ing.x0, ing.x1]) {
      p.box(this.mat.intonaco, 0.6, 2.2, 0.6, [x, 1.1, si.z1]);
      p.box(this.mat.bordo, 0.72, 0.1, 0.72, [x, 2.25, si.z1]);
      p.sfera(this.mat.terracotta, 0.2, [x, 2.48, si.z1]);
    }
    s.add(p.mesh());

    /* Lanterne in bronzo (si accendono la sera). */
    const l = new Parti();
    for (const [x, z] of MAPPA.lampioni) {
      l.cil(this.mat.bronzo, 0.045, 0.07, 2.9, 10, [x, 1.45, z]);
      l.cil(this.mat.bronzo, 0.12, 0.12, 0.06, 4, [x, 2.92, z], [0, Math.PI / 4, 0]);
      l.aggiungi(new THREE.ConeGeometry(0.2, 0.16, 4), this.mat.bronzo, [x, 3.38, z], [0, Math.PI / 4, 0]);
    }
    s.add(l.mesh());
    const lp = new Parti();
    for (const [x, z] of MAPPA.lampioni) lp.box(this.mat.lampada, 0.2, 0.36, 0.2, [x, 3.13, z]);
    s.add(lp.mesh(false));
  }

  _costruisciDintorni() {
    const R = casuale(97);
    const si = MAPPA.sito, vx = MAPPA.ingresso.arco.x;
    /* Tutto attorno pini, cipressi e qualche albero tondo, perché l'orizzonte non sia vuoto. */
    const n = this.mobile ? 90 : 170;
    let k = 0, tentativi = 0;
    while (k < n && tentativi < 4000) {
      tentativi++;
      const x = (R() - 0.5) * 150, z = (R() - 0.5) * 150;
      const fuori = x < si.x0 - 3 || x > si.x1 + 3 || z < si.z0 - 3 || z > si.z1 + 4;
      if (!fuori) continue;
      if (z > si.z1 && Math.abs(x) < 14 && z < si.z1 + 14) continue; // davanti all'ingresso
      if (z > si.z1 && Math.abs(x - vx) < 10) continue; // il viale
      const scelta = R();
      if (scelta < 0.45) this._pino(x, z, 2.0 + R() * 1.3, R);
      else if (scelta < 0.8) this._cipresso(x, z, 0.9 + R() * 0.5, R);
      else {
        const r = 1.6 + R() * 1.4, h = r * 1.1 + 1.6;
        this._tronchi.push({ x, z, h, r: 0.22 });
        const c = ["#5d6b45", "#66744a", "#58663f"][Math.floor(R() * 3)];
        this._lobi.push({ x, y: h, z, sx: r, sy: r * 0.82, sz: r, c });
        this._lobi.push({ x: x + r * 0.45, y: h - 0.3, z: z - r * 0.3, sx: r * 0.68, sy: r * 0.6, sz: r * 0.68, c });
      }
      k++;
    }
    /* Il viale d'ingresso fra due file di cipressi. */
    for (let z = si.z1 + 9; z <= si.z1 + 70; z += 4.2) {
      for (const x of [vx - 6.2, vx + 6.2]) this._cipressi.push({ x, z, h: 7.4 + R() * 0.8, r: 0.78, c: "#30422d" });
    }
    this._istanziaAlberi();
    /* Colline lontane: due quinte piatte, come in un paesaggio dipinto. Il colore segue l'ora (setOra). */
    this._colline = [];
    for (const [strato, d0, n, base] of [[0, 230, 11, "#8f9c83"], [1, 300, 9, "#aab2a0"]]) {
      const mat = new THREE.MeshBasicMaterial({ color: base, fog: false });
      mat.userData.base = new Color(base);
      mat.userData.velo = strato ? 0.45 : 0.25;
      this._colline.push(mat);
      const p = new Parti();
      for (let i = 0; i < n; i++) {
        const a = ((i + strato * 0.5) / n) * Math.PI * 2 + R() * 0.5;
        const d = d0 + R() * 40, r = 55 + R() * 55;
        p.aggiungi(new THREE.SphereGeometry(1, 28, 10), mat, [Math.cos(a) * d, -r * 0.32, Math.sin(a) * d], [0, -a, 0], [r * 0.9, r * (0.42 + R() * 0.22), r * 1.9]);
      }
      const m = p.mesh(false);
      m.traverse((o) => { if (o.isMesh) { o.receiveShadow = false; o.renderOrder = -1; } });
      this.scene.add(m);
    }
  }

  _costruisciSegnaposto() {
    /* Sopra il posto scelto: una piccola gemma d'ottone che gira piano. */
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: "#d0a95c", metalness: 0.9, roughness: 0.25, emissive: "#5a3d10", emissiveIntensity: 0.35, flatShading: true });
    const giu = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.56, 6), mat);
    giu.rotation.x = Math.PI;
    giu.position.y = 0.28;
    const su = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.26, 6), mat);
    su.position.y = 0.69;
    g.add(giu, su);
    g.visible = false;
    this.segnaposto = g;
    this.scene.add(g);

    /* L'anello di rotazione dell'editor, con la maniglia. */
    const colore = "#e0b85a";
    const anello = new THREE.Group();
    const mr = new THREE.MeshBasicMaterial({ color: colore, transparent: true, opacity: 0.9, depthWrite: false });
    const ring = new THREE.Mesh(new THREE.RingGeometry(1, 1.05, 96), mr);
    ring.rotation.x = -Math.PI / 2;
    const maniglia = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 14), new THREE.MeshBasicMaterial({ color: colore }));
    maniglia.position.set(0, 0.25, 1);
    const freccia = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.4, 16), new THREE.MeshBasicMaterial({ color: colore }));
    freccia.rotation.x = Math.PI / 2;
    freccia.position.set(0, 0.12, 0.55);
    anello.add(ring, maniglia, freccia);
    anello.visible = false;
    this.anello = anello; this.maniglia = maniglia; this.anelloRing = ring; this.freccia = freccia;
    this.scene.add(anello);
  }

  /* ========================================================== Modelli posti */

  /** Aggiunge un lettino in teak in (x, z), con la testa verso -z. */
  _lettino(p, x, z, matCuscino, asciugamano) {
    const L = 1.95;
    for (const dx of [-0.31, 0.31]) p.box(this.mat.telaio, 0.05, 0.07, L, [x + dx, 0.28, z]);
    for (const dz of [-0.9, 0.9]) {
      p.box(this.mat.telaio, 0.66, 0.04, 0.05, [x, 0.29, z + dz]);
      for (const dx of [-0.31, 0.31]) p.box(this.mat.telaio, 0.05, 0.28, 0.05, [x + dx, 0.14, z + dz]);
    }
    p.box(matCuscino, 0.62, 0.08, 1.22, [x, 0.36, z + 0.36]);
    const a = 0.62, lb = 0.72;
    const yb = 0.35 + Math.sin(a) * lb / 2, zb = z - 0.25 - Math.cos(a) * lb / 2;
    p.box(matCuscino, 0.62, 0.08, lb, [x, yb, zb], [-a, 0, 0]);
    p.box(this.mat.telaio, 0.6, 0.03, lb, [x, yb - 0.05, zb + 0.02], [-a, 0, 0]);
    p.box(matCuscino, 0.46, 0.08, 0.2, [x, yb + Math.sin(a) * 0.3 + 0.04, zb - Math.cos(a) * 0.3 + 0.02], [-a, 0, 0]);
    if (asciugamano) {
      asciugamano.box(this.mat.asciugamano, 0.5, 0.012, 1.0, [x, 0.405, z + 0.42]);
      asciugamano.box(this.mat.asciugamano, 0.5, 0.012, 0.5, [x, yb + 0.045, zb + 0.05], [-a, 0, 0]);
      asciugamano.cil(this.mat.accento, 0.07, 0.07, 0.42, 14, [x, 0.48, z + 0.86], [0, 0, Math.PI / 2]);
    }
  }

  _tavolino(p, x, z) {
    p.cil(this.mat.telaio, 0.22, 0.22, 0.03, 24, [x, 0.48, z]);
    p.cil(this.mat.telaio, 0.03, 0.03, 0.46, 8, [x, 0.24, z]);
    p.cil(this.mat.telaio, 0.16, 0.16, 0.02, 18, [x, 0.01, z]);
  }

  /** Le geometrie di ogni tipo di posto, costruite una volta e condivise. */
  _modello(tipo) {
    this._cacheModelli = this._cacheModelli || {};
    if (this._cacheModelli[tipo]) return this._cacheModelli[tipo];
    const p = new Parti(), a = new Parti();
    let tela = null, occ = [];
    if (tipo === "ombrellone") {
      this._lettino(p, -0.47, 0.2, this.mat.cuscino, a);
      this._lettino(p, 0.47, 0.2, this.mat.cuscino, a);
      const ox = 0, oz = -0.95;
      this._tavolino(p, ox, oz);
      p.cil(this.mat.telaio, 0.03, 0.03, 2.7, 10, [ox, 1.35, oz]);
      p.cil(this.mat.bronzo, 0.2, 0.23, 0.08, 24, [ox, 0.04, oz]);
      p.sfera(this.mat.ottone, 0.055, [ox, 2.75, oz]);
      /* La tela: una cupola bassa che finisce in una balza (i punti vanno dal centro alla balza). */
      const sagoma = [[0.001, 0.46], [0.3, 0.43], [0.62, 0.35], [0.95, 0.23], [1.25, 0.09], [1.42, 0], [1.43, -0.17]]
        .map(([x, y]) => new Vector2(x, y));
      tela = { geo: new THREE.LatheGeometry(sagoma, 24), pos: [ox, 2.25, oz] };
    } else if (tipo === "lettino") {
      this._lettino(p, 0, 0.1, this.mat.cuscinoVerde, a);
      this._tavolino(p, 0.62, -0.55);
    } else if (tipo === "daybed") {
      p.box(this.mat.legno, 2.1, 0.3, 2.1, [0, 0.15, 0]);
      p.box(this.mat.cuscino, 1.94, 0.18, 1.94, [0, 0.39, 0]);
      for (const dx of [-0.6, 0, 0.6]) p.box(this.mat.cuscinoSabbia, 0.56, 0.42, 0.18, [dx, 0.66, -0.82], [-0.2, 0, 0]);
      for (const dx of [-0.45, 0.45]) p.box(this.mat.accento, 0.34, 0.3, 0.12, [dx, 0.62, -0.62], [-0.3, 0, 0]);
      for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) p.box(this.mat.telaio, 0.08, 2.35, 0.08, [dx, 1.17, dz]);
      for (const dz of [-1, 1]) p.box(this.mat.telaio, 2.08, 0.08, 0.08, [0, 2.32, dz]);
      for (const dx of [-1, 1]) p.box(this.mat.telaio, 0.08, 0.08, 2.08, [dx, 2.32, 0]);
      p.box(this.mat.tela, 2.16, 0.04, 2.16, [0, 2.38, 0]);
      p.box(this.mat.tenda, 2.0, 2.0, 0.02, [0, 1.3, -1.02]);
      for (const dx of [-1.02, 1.02]) {
        p.box(this.mat.tenda, 0.02, 2.0, 0.9, [dx, 1.3, -0.5]);
        p.cil(this.mat.tenda, 0.11, 0.08, 2.0, 12, [dx, 1.3, 0.92]);
      }
      occ = ["tetto"];
    } else if (tipo === "gazebo") {
      p.box(this.mat.legno, 3.3, 0.12, 3.3, [0, 0.06, 0]);
      for (const [dx, dz] of [[-1.55, -1.55], [1.55, -1.55], [-1.55, 1.55], [1.55, 1.55]]) p.box(this.mat.telaio, 0.12, 2.6, 0.12, [dx, 1.4, dz]);
      p.aggiungi(new THREE.ConeGeometry(2.45, 1.05, 4, 1), this.mat.tela, [0, 3.22, 0], [0, Math.PI / 4, 0]);
      p.sfera(this.mat.ottone, 0.08, [0, 3.78, 0]);
      p.box(this.mat.tela, 3.4, 0.25, 0.04, [0, 2.6, 1.66]);
      p.box(this.mat.tela, 3.4, 0.25, 0.04, [0, 2.6, -1.66]);
      p.box(this.mat.tela, 0.04, 0.25, 3.4, [1.66, 2.6, 0]);
      p.box(this.mat.tela, 0.04, 0.25, 3.4, [-1.66, 2.6, 0]);
      p.box(this.mat.tenda, 3.1, 2.4, 0.02, [0, 1.35, -1.6]);
      for (const dx of [-1.62, 1.62]) {
        p.box(this.mat.tenda, 0.02, 2.4, 1.3, [dx, 1.35, -0.9]);
        p.cil(this.mat.tenda, 0.14, 0.1, 2.3, 12, [dx, 1.3, 1.5]);
      }
      /* Divano in teak, tavolino in travertino e due pouf. */
      p.box(this.mat.telaio, 2.6, 0.32, 0.85, [0, 0.28, -1.05]);
      p.box(this.mat.cuscino, 2.5, 0.16, 0.78, [0, 0.52, -1.02]);
      p.box(this.mat.cuscinoSabbia, 2.5, 0.5, 0.18, [0, 0.78, -1.38], [-0.15, 0, 0]);
      for (const dx of [-0.8, 0, 0.8]) p.box(this.mat.cuscinoVerde, 0.4, 0.32, 0.12, [dx, 0.78, -1.2], [-0.25, 0, 0]);
      p.cil(this.mat.bordo, 0.45, 0.45, 0.05, 28, [0, 0.45, 0.05]);
      p.cil(this.mat.bronzo, 0.06, 0.06, 0.4, 8, [0, 0.25, 0.05]);
      for (const dx of [-0.85, 0.85]) p.cil(this.mat.cuscinoSabbia, 0.28, 0.28, 0.42, 22, [dx, 0.33, 0.75]);
      occ = ["tetto"];
    }
    const out = { parti: p.geometrie(), asciugamani: a.perMateriale.size ? a.geometrie() : null, tela, occ };
    this._cacheModelli[tipo] = out;
    return out;
  }

  _creaPosto(dati) {
    const tipo = TIPI[dati.tipo] ? dati.tipo : "ombrellone";
    const mod = this._modello(tipo);
    const gruppo = new THREE.Group();
    gruppo.userData.posto = dati.id;
    const occlusori = [];
    for (const [mat, geo] of mod.parti) {
      const m = new THREE.Mesh(geo, mat);
      m.castShadow = true; m.receiveShadow = true;
      gruppo.add(m);
      if (mod.occ.length && (mat === this.mat.tela)) occlusori.push(m);
    }
    let asciugamani = null;
    if (mod.asciugamani) {
      asciugamani = new THREE.Group();
      for (const [mat, geo] of mod.asciugamani) {
        const m = new THREE.Mesh(geo, mat);
        m.castShadow = true; m.receiveShadow = true;
        asciugamani.add(m);
      }
      asciugamani.visible = false;
      gruppo.add(asciugamani);
    }
    let tela = null;
    if (mod.tela) {
      tela = new THREE.Mesh(mod.tela.geo, this.tele[dati.fila] || this.tele.X);
      tela.position.set(...mod.tela.pos);
      tela.castShadow = true;
      gruppo.add(tela);
      occlusori.push(tela);
    }
    const r = TIPI[tipo].raggio;
    const ombra = new THREE.Mesh(new THREE.CircleGeometry(r * 1.05, 40), new THREE.MeshBasicMaterial({
      map: this.tex.ombra, transparent: true, depthWrite: false, color: "#000000", toneMapped: false,
    }));
    ombra.rotation.x = -Math.PI / 2;
    ombra.position.y = 0.055;
    ombra.renderOrder = 2;
    gruppo.add(ombra);
    const alone = new THREE.Mesh(new THREE.CircleGeometry(r * 1.22, 48), new THREE.MeshBasicMaterial({
      map: this.tex.alone, transparent: true, depthWrite: false, color: COLORI_STATO.libero, toneMapped: false,
    }));
    alone.rotation.x = -Math.PI / 2;
    alone.position.y = 0.07;
    alone.renderOrder = 3;
    gruppo.add(alone);
    const hit = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 2.8, 12), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.y = 1.4;
    hit.userData.posto = dati.id;
    gruppo.add(hit);

    const pin = document.createElement("button");
    pin.type = "button";
    pin.className = "scena-pin";
    pin.dataset.id = dati.id;
    pin.innerHTML = "<span></span>";
    pin.addEventListener("click", (e) => { e.stopPropagation(); this._clicPosto(dati.id); });
    pin.addEventListener("pointerenter", () => this._sopra(dati.id, null));
    pin.addEventListener("pointerleave", () => this._sopra(null, null));
    this.livello.appendChild(pin);

    this.scene.add(gruppo);
    const posto = { id: dati.id, dati, tipo, gruppo, tela, asciugamani, alone, ombra, hit, pin, occlusori, fase: Math.random() * 6.28, stato: "libero" };
    this._posiziona(posto);
    return posto;
  }

  _posiziona(posto) {
    const d = posto.dati;
    posto.gruppo.position.set(d.x, altezzaSuolo(d.x, d.z), d.z);
    posto.gruppo.rotation.y = d.rot || 0;
    posto.gruppo.visible = d.attivo !== false || this.modalita === "editor";
    posto.pin.querySelector("span").textContent = d.id;
    posto.pin.setAttribute("aria-label", "Posto " + d.id);
    if (posto.tela) posto.tela.material = this.tele[d.fila] || this.tele.X;
  }

  _rimuoviPosto(posto) {
    this.scene.remove(posto.gruppo);
    posto.alone.geometry.dispose();
    posto.alone.material.dispose();
    posto.ombra.geometry.dispose();
    posto.ombra.material.dispose();
    posto.hit.geometry.dispose();
    posto.pin.remove();
  }

  /* ========================================================== API pubblica */

  /** Mostra (o aggiorna) i posti della disposizione. */
  setLayout(layout) {
    this.layout = layout.map((p) => Object.assign({}, p));
    const visti = new Set();
    for (const d of this.layout) {
      visti.add(d.id);
      const esistente = this.posti.get(d.id);
      if (esistente && esistente.tipo === d.tipo) {
        esistente.dati = d;
        this._posiziona(esistente);
      } else {
        if (esistente) this._rimuoviPosto(esistente);
        this.posti.set(d.id, this._creaPosto(d));
      }
    }
    for (const [id, p] of this.posti) {
      if (!visti.has(id)) { this._rimuoviPosto(p); this.posti.delete(id); }
    }
    if (this.selezionato && !this.posti.has(this.selezionato)) this.selezionato = null;
    this._applicaStati();
    if (this.modificabile) this._controllaProblemi();
  }

  /** Lo stato di ogni posto: libero, parziale, occupato, filtrato (i mancanti sono liberi). */
  setStati(stati) {
    this.stati = stati || {};
    this._applicaStati();
  }

  _applicaStati() {
    for (const [id, p] of this.posti) {
      let s = this.stati[id] || "libero";
      if (p.dati.attivo === false) s = "filtrato";
      if (this.modificabile && p.problemi && p.problemi.length) s = "errore";
      if (id === this.selezionato) s = "selezionato";
      p.stato = s;
      p.alone.material.color.set(COLORI_STATO[s] || COLORI_STATO.libero);
      if (p.asciugamani) p.asciugamani.visible = (this.stati[id] === "occupato") && this.modalita !== "editor";
      p.pin.dataset.stato = s;
      p.pin.classList.toggle("is-sel", id === this.selezionato);
    }
  }

  _controllaProblemi() {
    for (const p of this.posti.values()) p.problemi = problemiPosto(p.dati, this.layout);
  }

  problemi(id) {
    const p = this.posti.get(id);
    return p ? problemiPosto(p.dati, this.layout) : [];
  }

  /** Seleziona un posto (o nessuno con null). Con vola: true la camera lo raggiunge. */
  seleziona(id, { vola = false } = {}) {
    this.selezionato = id && this.posti.has(id) ? id : null;
    this._applicaStati();
    if (this.selezionato && vola && !this.pov) this._volaVerso(this.posti.get(this.selezionato));
  }

  /** Sposta la camera dentro il posto, all'altezza degli occhi di chi è seduto. */
  vistaPosto(id) {
    const posto = this.posti.get(id);
    if (!posto) return;
    if (!this.pov) {
      this.ritorno = { pos: this.camera.position.clone(), target: this.controls.target.clone(), fov: this.camera.fov };
    }
    const locale = {
      ombrellone: [[0.47, 1.08, -0.45], [0.25, 0.1, 9]],
      lettino: [[0, 1.08, -0.45], [0, 0.1, 9]],
      daybed: [[0, 1.2, -0.25], [0, 0.2, 9]],
      gazebo: [[0, 1.25, -0.75], [0, 0.2, 10]],
    }[posto.tipo];
    posto.gruppo.updateMatrixWorld(true);
    const occhio = new Vector3(...locale[0]).applyMatrix4(posto.gruppo.matrixWorld);
    const guarda = new Vector3(...locale[1]).applyMatrix4(posto.gruppo.matrixWorld);
    const dir = guarda.clone().sub(occhio).normalize();
    const yaw = Math.atan2(dir.x, dir.z), pitch = Math.asin(dir.y);
    this.selezionato = id;
    this._applicaStati();
    const eraPov = !!this.pov;
    const fov = this.camera.aspect < 0.8 ? 80 : 64;
    this.pov = { id, occhio, yawBase: yaw, pitchBase: pitch, yaw: 0, pitch: 0, yawT: 0, pitchT: 0, fov, fovT: fov };
    this.controls.enabled = false;
    this.controls.autoRotate = false;
    const target = occhio.clone().add(dir.clone().multiplyScalar(10));
    this._vola(occhio, target, eraPov ? 1.1 : 1.7, fov, () => {});
    this.emetti("vista", { modo: "posto", id });
  }

  esciVistaPosto() {
    if (!this.pov) return;
    const r = this.ritorno || this._vista3d();
    this.pov = null;
    this._vola(r.pos, r.target, 1.4, r.fov || 40, () => {
      this.controls.target.copy(r.target);
      this.controls.enabled = true;
      this.controls.update();
    });
    this.emetti("vista", { modo: this.vistaAttuale });
  }

  inVistaPosto() { return !!this.pov; }

  /** "3d", "pianta" o "giro" (la camera gira da sola). */
  vista(nome) {
    if (this.pov) { this.pov = null; }
    this.vistaAttuale = nome;
    const v = nome === "pianta" ? this._vistaPianta() : this._vista3d();
    this.controls.autoRotate = nome === "giro";
    this._vola(v.pos, v.target, 1.3, 40, () => {
      this.controls.target.copy(v.target);
      this.controls.enabled = true;
      this.controls.update();
    });
    this.emetti("vista", { modo: nome });
  }

  _vista3d() {
    /* Su uno schermo verticale la piscina si guarda dal lato lungo (da ovest). */
    const verticale = this.camera.aspect < 0.8;
    const target = verticale ? new Vector3(-1.5, 0, 0.5) : new Vector3(0, 0, 1);
    const r = verticale ? 64 : 44;
    const phi = verticale ? 0.82 : 0.92, th = verticale ? -Math.PI / 2 : 0;
    return { pos: new Vector3(target.x + r * Math.sin(phi) * Math.sin(th), r * Math.cos(phi), target.z + r * Math.sin(phi) * Math.cos(th)), target, fov: 40 };
  }

  _vistaPianta() {
    const target = new Vector3(0, 0, 0.6);
    const t = Math.tan((40 * Math.PI) / 360);
    if (this.camera.aspect < 0.8) {
      /* Schermo verticale: la pianta ruotata, con l'est in alto. */
      const r = Math.max(25.5 / t, 18 / (t * this.camera.aspect)) * 1.02;
      return { pos: new Vector3(-0.001, r, 0.6), target, fov: 40 };
    }
    const r = Math.max(18.5 / t, 25.5 / (t * this.camera.aspect)) * 1.04;
    return { pos: new Vector3(0, r, 0.6 + 0.001), target, fov: 40 };
  }

  _volaVerso(posto) {
    const d = posto.dati;
    const target = new Vector3(d.x, 0, d.z);
    const off = this.camera.position.clone().sub(this.controls.target);
    const len = Math.min(off.length(), this.vistaAttuale === "pianta" ? off.length() : 30);
    off.setLength(Math.max(len, 14));
    this._vola(target.clone().add(off), target, 0.9, this.camera.fov, () => {
      this.controls.target.copy(target);
      this.controls.enabled = true;
      this.controls.update();
    }, 0.15);
  }

  _vola(pos, target, durata, fov, poi, arco = 1) {
    const da = { pos: this.camera.position.clone(), target: this._guardaAttuale(), fov: this.camera.fov };
    const salto = Math.min(14, da.pos.distanceTo(pos) * 0.22) * arco;
    this.controls.enabled = false;
    this.volo = { da, a: { pos: pos.clone(), target: target.clone(), fov }, t0: performance.now(), durata: durata * 1000, salto, poi };
  }

  _guardaAttuale() {
    if (this.pov) return this.pov.occhio.clone().add(this._dirPov().multiplyScalar(10));
    if (this.volo) return this.volo.a.target.clone();
    return this.controls.target.clone();
  }

  _dirPov() {
    const p = this.pov;
    const yaw = p.yawBase + p.yaw, pitch = p.pitchBase + p.pitch;
    return new Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
  }

  /** Imposta ora (es. 15.5 = 15:30) e data: muove il sole, le ombre e i colori del cielo. */
  setOra(ore, dataIso) {
    this.ora = ore;
    if (dataIso) this.data = dataIso;
    const d = direzioneSole(this.data, ore, this.impostazioni);
    const alt = (d.altezza * 180) / Math.PI;
    const giorno = smooth(-4, 12, alt);
    const tramonto = 1 - smooth(4, 26, alt);
    const notte = 1 - smooth(-8, 2, alt);
    this.uCielo.uSole.value.set(d.x, d.y, d.z).normalize();
    const cieloGiorno = new Color("#86aecb"), cieloTram = new Color("#8a8fb4"), cieloNotte = new Color("#0b1328");
    const orizGiorno = new Color("#efe5d3"), orizTram = new Color("#f3c79c"), orizNotte = new Color("#1c2740");
    const cielo = cieloGiorno.clone().lerp(cieloTram, tramonto * 0.8).lerp(cieloNotte, notte);
    const oriz = orizGiorno.clone().lerp(orizTram, tramonto * 0.85 * (1 - notte * 0.5)).lerp(orizNotte, notte);
    this.uCielo.uCielo.value.copy(cielo);
    this.uCielo.uOrizzonte.value.copy(oriz);
    this.uCielo.uNotte.value = notte;
    this.uCielo.uColSole.value.set("#fff0d8").lerp(new Color("#ffa86a"), tramonto * 0.9);
    this.scene.fog.color.copy(oriz);
    for (const m of this._colline || []) {
      m.color.copy(m.userData.base).lerp(oriz, m.userData.velo + tramonto * 0.3).multiplyScalar(0.3 + 0.7 * giorno);
    }

    const luna = notte > 0.5;
    const dirLuce = luna ? new Vector3(-0.4, 0.8, 0.3).normalize() : new Vector3(d.x, Math.max(0.03, d.y), d.z).normalize();
    this.sole.position.copy(dirLuce.multiplyScalar(90));
    this.sole.target.position.set(0, 0, 0);
    this.sole.intensity = luna ? 0.3 : 2.9 * giorno;
    this.sole.color.copy(luna ? new Color("#9fb6ff") : this.uCielo.uColSole.value);
    this.emisfero.intensity = 0.15 + 0.35 * giorno + 0.15 * notte;
    this.emisfero.color.set("#e4ecef").lerp(new Color("#ffd8b0"), tramonto * 0.5).lerp(new Color("#3a4f8a"), notte);
    this.emisfero.groundColor.set("#8b8a69").lerp(new Color("#1a2430"), notte);
    this.scene.environmentIntensity = 0.1 + 0.55 * giorno;
    this.uAcqua.uLuce.value = 0.25 + 0.75 * giorno;
    this.uAcqua.uNotte.value = notte;
    this.mat.lampada.emissiveIntensity = notte * 3 + tramonto * 0.4;
    this.renderer.toneMappingExposure = 1 + notte * 0.15;
  }

  /** Sole o ombra (di alberi, edifici e altri ombrelloni) su un posto, ora per ora. */
  timelineSole(id, da = 9, a = 19, passo = 0.5) {
    const posto = this.posti.get(id);
    if (!posto) return [];
    this.scene.updateMatrixWorld(true);
    const ray = new THREE.Raycaster();
    ray.far = 80;
    const occ = this.occlusori.slice();
    for (const p of this.posti.values()) if (p !== posto && p.gruppo.visible) occ.push(...p.occlusori);
    const d = posto.dati;
    const origine = new Vector3(d.x, altezzaSuolo(d.x, d.z) + 0.6, d.z);
    const out = [];
    for (let h = da; h <= a + 1e-6; h += passo) {
      const s = direzioneSole(this.data, h, this.impostazioni);
      let sole = s.y > 0.04;
      if (sole) {
        ray.set(origine, new Vector3(s.x, s.y, s.z).normalize());
        sole = ray.intersectObjects(occ, false).length === 0;
      }
      out.push({ ora: h, sole });
    }
    return out;
  }

  /** Dove si trova un punto 3D sullo schermo (per i fumetti dell'interfaccia). */
  proietta(x, y, z) {
    const v = new Vector3(x, y, z).project(this.camera);
    return { x: (v.x * 0.5 + 0.5) * this.el.clientWidth, y: (-v.y * 0.5 + 0.5) * this.el.clientHeight, visibile: v.z < 1 };
  }

  posizionePin(id) {
    const p = this.posti.get(id);
    if (!p) return null;
    const d = p.dati;
    return this.proietta(d.x, altezzaSuolo(d.x, d.z) + ALTEZZA_PIN[p.tipo], d.z);
  }

  statoCamera() {
    const dir = new Vector3();
    this.camera.getWorldDirection(dir);
    return { x: this.camera.position.x, z: this.camera.position.z, yaw: Math.atan2(dir.x, dir.z), pov: !!this.pov, fov: this.camera.fov, aspect: this.camera.aspect };
  }

  /* ------------------------------------------------------ Editor (area riservata) */

  /** Cambia modalità ("cliente", "admin", "editor") senza ricostruire la scena. */
  setModalita(m) {
    this.annullaInserimento();
    this.modalita = m;
    this.modificabile = m === "editor";
    this.livello.classList.toggle("is-editor", this.modificabile);
    for (const p of this.posti.values()) this._posiziona(p);
    this._controllaProblemi();
    this._applicaStati();
  }

  /** Aggiorna orari, orientamento e posizione (dalle impostazioni salvate). */
  setImpostazioni(imp) {
    this.impostazioni = imp || {};
    this.setOra(this.ora, this.data);
  }

  setModificabile(si) {
    this.modificabile = !!si;
    this.livello.classList.toggle("is-editor", this.modificabile);
    this._controllaProblemi();
    this._applicaStati();
  }

  /** Comincia a inserire un nuovo posto: un fantasma segue il puntatore, un clic lo appoggia. */
  iniziaInserimento(tipo) {
    this.annullaInserimento();
    const mod = this._modello(tipo);
    const g = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({ color: "#e0b85a", transparent: true, opacity: 0.5, depthWrite: false });
    for (const geo of mod.parti.values()) g.add(new THREE.Mesh(geo, mat));
    if (mod.tela) { const t = new THREE.Mesh(mod.tela.geo, mat); t.position.set(...mod.tela.pos); g.add(t); }
    g.visible = false;
    this.scene.add(g);
    this.inserimento = { tipo, fantasma: g, mat };
    this.renderer.domElement.style.cursor = "copy";
  }

  annullaInserimento() {
    if (!this.inserimento) return;
    this.scene.remove(this.inserimento.fantasma);
    this.inserimento.mat.dispose();
    this.inserimento = null;
    this.renderer.domElement.style.cursor = "";
  }

  /* ============================================================ Controlli */
  _preparaControlli() {
    const c = new THREE.OrbitControls(this.camera, this.renderer.domElement);
    c.enableDamping = true;
    c.dampingFactor = 0.08;
    c.minDistance = 6;
    c.maxDistance = 95;
    c.maxPolarAngle = 1.4;
    c.target.set(0, 0, 1);
    c.cursor.set(0, 0, 1);
    c.maxTargetRadius = 26;
    c.autoRotateSpeed = 0.7;
    c.zoomToCursor = true;
    c.enabled = false;
    this.controls = c;

    /* Ingresso: dall'alto verso la vista 3D. */
    const v = this._vista3d();
    this.camera.position.set(0, 95, 6);
    this.camera.lookAt(0, 0, 1);
    this._vola(v.pos, v.target, 2.4, 40, () => {
      c.target.copy(v.target);
      c.enabled = true;
      c.update();
      this.emetti("pronta", {});
    }, 0.2);

    const el = this.renderer.domElement;
    this.raycaster = new THREE.Raycaster();
    this.ndc = new Vector2();
    let giu = null;

    const aggiornaNdc = (e) => {
      const r = el.getBoundingClientRect();
      this.ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    };

    el.addEventListener("pointerdown", (e) => {
      aggiornaNdc(e);
      giu = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId, yaw: this.pov ? this.pov.yawT : 0, pitch: this.pov ? this.pov.pitchT : 0 };
      if (this.controls.autoRotate) { this.controls.autoRotate = false; this.vistaAttuale = "3d"; this.emetti("vista", { modo: "3d" }); }
      if (this.modificabile && !this.pov && !this.inserimento && e.button === 0) {
        if (this._iniziaTrascinamento(e)) {
          el.setPointerCapture(e.pointerId);
          e.preventDefault();
        }
      }
    });
    el.addEventListener("pointermove", (e) => {
      aggiornaNdc(e);
      if (this.trascina) { this._trascinamento(e); return; }
      if (this.inserimento) { this._muoviFantasma(); return; }
      if (this.pov && giu && giu.id === e.pointerId) {
        const k = (this.camera.fov / 64) * (e.pointerType === "touch" ? 0.008 : 0.0055);
        this.pov.yawT = Math.max(-1.9, Math.min(1.9, giu.yaw + (e.clientX - giu.x) * k));
        this.pov.pitchT = Math.max(-0.7, Math.min(0.55, giu.pitch + (e.clientY - giu.y) * k));
        return;
      }
      if (!giu && e.pointerType !== "touch") this._sopra(this._colpito(), e);
    });
    const fine = (e) => {
      if (this.trascina) { this._fineTrascinamento(); giu = null; return; }
      if (!giu) return;
      const mosso = Math.hypot(e.clientX - giu.x, e.clientY - giu.y);
      const breve = performance.now() - giu.t < 600;
      giu = null;
      if (mosso < 7 && breve && e.type === "pointerup") {
        aggiornaNdc(e);
        if (this.inserimento) { this._appoggiaFantasma(); return; }
        const id = this._colpito();
        if (id) this._clicPosto(id);
        else if (!this.pov) this.emetti("clicVuoto", {});
      }
    };
    el.addEventListener("pointerup", fine);
    el.addEventListener("pointercancel", fine);
    el.addEventListener("pointerleave", () => { if (!this.trascina) this._sopra(null, null); });
    el.addEventListener("wheel", (e) => {
      if (!this.pov) return;
      e.preventDefault();
      this.pov.fovT = Math.max(28, Math.min(80, this.pov.fovT + e.deltaY * 0.03));
    }, { passive: false });
    el.addEventListener("keydown", (e) => {
      if (this.pov) {
        const passi = { ArrowLeft: [-0.12, 0], ArrowRight: [0.12, 0], ArrowUp: [0, 0.08], ArrowDown: [0, -0.08] };
        if (passi[e.key]) {
          e.preventDefault();
          this.pov.yawT = Math.max(-1.9, Math.min(1.9, this.pov.yawT - passi[e.key][0]));
          this.pov.pitchT = Math.max(-0.7, Math.min(0.55, this.pov.pitchT + passi[e.key][1]));
        }
        if (e.key === "Escape") this.esciVistaPosto();
      } else if (e.key === "Escape" && this.inserimento) {
        this.annullaInserimento();
        this.emetti("inserimentoAnnullato", {});
      }
    });
  }

  _colpito() {
    this.raycaster.setFromCamera(this.ndc, this.camera);
    const hits = [];
    for (const p of this.posti.values()) if (p.gruppo.visible && !(this.pov && p.id === this.pov.id)) hits.push(p.hit);
    const r = this.raycaster.intersectObjects(hits, false);
    return r.length ? r[0].object.userData.posto : null;
  }

  _sopra(id, e) {
    if (id === this.sopra) {
      if (id && e) this.emetti("sopra", { id, x: e.clientX, y: e.clientY });
      return;
    }
    this.sopra = id;
    this.renderer.domElement.style.cursor = this.inserimento ? "copy" : id ? "pointer" : "";
    this.emetti("sopra", { id, x: e ? e.clientX : 0, y: e ? e.clientY : 0 });
  }

  _clicPosto(id) {
    if (this.modificabile) { this.seleziona(id); this.emetti("seleziona", { id }); return; }
    this.emetti("seleziona", { id });
  }

  _puntoSuolo() {
    this.raycaster.setFromCamera(this.ndc, this.camera);
    const piano = new THREE.Plane(new Vector3(0, 1, 0), 0);
    const p = new Vector3();
    return this.raycaster.ray.intersectPlane(piano, p) ? p : null;
  }

  _iniziaTrascinamento(e) {
    /* Prima la maniglia di rotazione del posto selezionato. */
    if (this.anello.visible) {
      this.raycaster.setFromCamera(this.ndc, this.camera);
      if (this.raycaster.intersectObject(this.maniglia, false).length) {
        this.trascina = { tipo: "ruota", id: this.selezionato };
        this.controls.enabled = false;
        return true;
      }
    }
    const id = this._colpito();
    if (!id) return false;
    const posto = this.posti.get(id);
    const p = this._puntoSuolo();
    if (!p) return false;
    if (this.selezionato !== id) { this.seleziona(id); this.emetti("seleziona", { id }); }
    this.trascina = { tipo: "sposta", id, dx: posto.dati.x - p.x, dz: posto.dati.z - p.z, mosso: false, inizio: { x: posto.dati.x, z: posto.dati.z } };
    this.controls.enabled = false;
    this.renderer.domElement.style.cursor = "grabbing";
    return true;
  }

  _trascinamento(e) {
    const t = this.trascina;
    const posto = this.posti.get(t.id);
    const p = this._puntoSuolo();
    if (!posto || !p) return;
    const d = posto.dati;
    if (t.tipo === "sposta") {
      let x = p.x + t.dx, z = p.z + t.dz;
      if (!e.shiftKey) { x = Math.round(x * 4) / 4; z = Math.round(z * 4) / 4; }
      if (Math.hypot(x - t.inizio.x, z - t.inizio.z) > 0.01) t.mosso = true;
      d.x = Math.round(x * 100) / 100; d.z = Math.round(z * 100) / 100;
    } else {
      let a = Math.atan2(p.x - d.x, p.z - d.z);
      if (!e.shiftKey) a = Math.round(a / (Math.PI / 12)) * (Math.PI / 12);
      d.rot = Math.round(a * 1000) / 1000;
      t.mosso = true;
    }
    this._posiziona(posto);
    this._controllaProblemi();
    this._applicaStati();
    this.emetti("trascina", { id: t.id, x: d.x, z: d.z, rot: d.rot });
  }

  _fineTrascinamento() {
    const t = this.trascina;
    this.trascina = null;
    this.controls.enabled = !this.pov;
    this.renderer.domElement.style.cursor = "";
    const posto = this.posti.get(t.id);
    if (t.mosso && posto) this.emetti("modifica", { id: t.id, x: posto.dati.x, z: posto.dati.z, rot: posto.dati.rot });
  }

  _muoviFantasma() {
    const p = this._puntoSuolo();
    const f = this.inserimento.fantasma;
    if (!p) { f.visible = false; return; }
    f.visible = true;
    const x = Math.round(p.x * 4) / 4, z = Math.round(p.z * 4) / 4;
    f.position.set(x, altezzaSuolo(x, z), z);
    const dx = -0.4 - x, dz = 0.6 - z;
    f.rotation.y = Math.atan2(dx, dz);
    const ok = problemiPosto({ id: "_nuovo", tipo: this.inserimento.tipo, x, z }, this.layout).length === 0;
    this.inserimento.mat.color.set(ok ? "#e0b85a" : "#ff3b30");
  }

  _appoggiaFantasma() {
    this._muoviFantasma();
    const f = this.inserimento.fantasma;
    if (!f.visible) return;
    const dati = { tipo: this.inserimento.tipo, x: f.position.x, z: f.position.z, rot: Math.round(f.rotation.y * 1000) / 1000 };
    this.annullaInserimento();
    this.emetti("inserisci", dati);
  }

  /* ============================================================ Etichette */
  _preparaEtichette() {
    const l = document.createElement("div");
    l.className = "scena-etichette";
    this.el.appendChild(l);
    this.livello = l;
  }

  _aggiornaEtichette() {
    const w = this.el.clientWidth, h = this.el.clientHeight;
    const dalto = (this.camera.position.y > 40 || this.vistaAttuale === "pianta") && this.camera.aspect >= 0.8;
    const v = new Vector3();
    for (const p of this.posti.values()) {
      const d = p.dati;
      let mostra = !this.pov && !this.volo && p.gruppo.visible;
      if (mostra) {
        v.set(d.x, altezzaSuolo(d.x, d.z) + ALTEZZA_PIN[p.tipo], d.z);
        const dist = v.distanceTo(this.camera.position);
        v.project(this.camera);
        mostra = v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05 && (dalto || this.modificabile || dist < 46 || p.id === this.selezionato);
      }
      if (mostra) {
        const x = (v.x * 0.5 + 0.5) * w, y = (-v.y * 0.5 + 0.5) * h;
        p.pin.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
        if (p.pin.hidden) p.pin.hidden = false;
      } else if (!p.pin.hidden) p.pin.hidden = true;
    }
  }

  /* ============================================================ Ciclo */
  _ciclo(ora) {
    requestAnimationFrame(this._ciclo);
    const dt = Math.min(0.05, (ora - this._ultimo) / 1000);
    this._ultimo = ora;
    if (!this.attiva || document.hidden || this._distrutta) return;
    this.t += dt;
    this.uAcqua.uT.value = this.t;

    /* Vento: ombrelloni e palme. */
    for (const p of this.posti.values()) {
      if (p.tela) p.tela.rotation.z = Math.sin(this.t * 1.3 + p.fase) * 0.012;
    }
    this._aggiornaFronde(this.t);

    /* Volo della camera. */
    if (this.volo) {
      const v = this.volo;
      const k = Math.min(1, (ora - v.t0) / v.durata);
      const e = easeInOut(k);
      this.camera.position.lerpVectors(v.da.pos, v.a.pos, e);
      this.camera.position.y += Math.sin(Math.PI * e) * v.salto;
      const tg = new Vector3().lerpVectors(v.da.target, v.a.target, e);
      this.camera.fov = lerp(v.da.fov, v.a.fov, e);
      this.camera.updateProjectionMatrix();
      this.camera.lookAt(tg);
      if (k >= 1) {
        this.volo = null;
        if (v.poi) v.poi();
      }
    } else if (this.pov) {
      const p = this.pov;
      p.yaw += (p.yawT - p.yaw) * Math.min(1, dt * 8);
      p.pitch += (p.pitchT - p.pitch) * Math.min(1, dt * 8);
      p.fov += (p.fovT - p.fov) * Math.min(1, dt * 6);
      this.camera.position.copy(p.occhio);
      this.camera.fov = p.fov;
      this.camera.updateProjectionMatrix();
      this.camera.lookAt(p.occhio.clone().add(this._dirPov()));
    } else if (this.controls.enabled) {
      this.controls.update(dt);
    }
    this.cielo.position.copy(this.camera.position);

    /* Segnaposto del posto selezionato e anello dell'editor. */
    const sel = this.selezionato && this.posti.get(this.selezionato);
    this.segnaposto.visible = !!sel && !this.pov && !this.modificabile;
    if (this.segnaposto.visible) {
      const d = sel.dati;
      this.segnaposto.position.set(d.x, altezzaSuolo(d.x, d.z) + ALTEZZA_PIN[sel.tipo] + 0.5 + Math.sin(this.t * 3) * 0.15, d.z);
      this.segnaposto.rotation.y = this.t * 1.5;
    }
    this.anello.visible = !!sel && this.modificabile;
    if (this.anello.visible) {
      const d = sel.dati, r = TIPI[sel.tipo].raggio * 1.35;
      this.anello.position.set(d.x, altezzaSuolo(d.x, d.z) + 0.09, d.z);
      this.anello.rotation.y = d.rot || 0;
      this.anelloRing.scale.setScalar(r);
      this.maniglia.position.set(0, 0.25, r);
      this.freccia.position.set(0, 0.12, r - 0.45);
    }
    for (const p of this.posti.values()) {
      const s = p.id === this.selezionato ? 1.06 + Math.sin(this.t * 4) * 0.06 : p.id === this.sopra ? 1.1 : 1;
      p.alone.scale.setScalar(s);
      p.alone.visible = !(this.pov && p.id === this.pov.id);
      p.alone.material.opacity = (p.stato === "filtrato" ? 0.35 : 1) * (this.pov ? 0.4 : 1);
    }

    this._aggiornaEtichette();
    this.renderer.render(this.scene, this.camera);
    this.emetti("frame", null);
  }

  distruggi() {
    this._distrutta = true;
    this._ro.disconnect();
    if (this._io) this._io.disconnect();
    this.controls.dispose();
    if (this._rtAmbiente) this._rtAmbiente.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
    this.livello.remove();
  }
}
