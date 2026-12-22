/* =============================================================================
   Piscina: la scena 3D.
   Costruisce la terrazza della pianta (vasca, bar, palme, fioriere) e i posti
   prenotabili, e gestisce tutto ciò che si fa con il mouse o con le dita: girare
   attorno, la pianta disegnata a mano, il passaggio sopra un posto, il clic, la
   vista dal posto, il sole che si sposta con l'ora e, nell'area riservata, lo
   spostamento dei posti.
   I pezzi stanno in: texture.js, forme.js, arredo.js, shader.js, pianta.js.
   Usa three.js (vendor/three.min.js, licenza MIT).
   ============================================================================= */
import * as THREE from "../vendor/three.min.js";
import { MAPPA, TIPI, direzioneSole, problemiPosto, isoData, versoLaVasca } from "./core.js";
import { texCanvas, texFilo } from "./texture.js";
import { OMBRELLONE } from "./forme.js";
import { creaMateriali, gruppoDa, modello, modelloSeduto, modelloOmbrellone, palma, arbusti, bar, lanterna, uvInMetri, Parti } from "./arredo.js";
import { materialeAcqua, materialeCielo, materialeVasca, sfumaNellOrizzonte, lucida, Riflesso } from "./shader.js";
import { CARTA, CORSIVO, INGOMBRO, disegnaBase, disegnaOmbrellone, disegnaPosto, disegnaScritte, disegnaTavolino } from "./pianta.js";

const { Vector3, Vector2, Color } = THREE;

export const COLORI_STATO = {
  libero: "#5fae7f",
  parziale: "#e0a33c",
  occupato: "#b3303f",
  selezionato: "#ffdf9c",
  filtrato: "#a39a8b",
  errore: "#ff3b30",
};

const ACQUA_Y = -0.09;
const FONDO_Y = -1.4;
const TERRA_Y = -0.5;
const CAMPO = 30; // gradi: un teleobiettivo, come nelle tavole di architettura
const ALTEZZA_PIN = { ombrellone: 1.35, lettino: 1.0, daybed: 1.6, salotto: 1.45, gazebo: 3.35 };
/** Il foglio della pianta, in metri: centro e misure. */
const FOGLIO = { x0: -19.2, x1: 16.8, z0: -12, z1: 12 };

/* ================================================================== Utilità */

/** Un rettangolo (con eventuale foro) steso a terra, con le coordinate di texture in metri. */
function piano(r, y, foro) {
  const via = (k, a) => { k.moveTo(a.x0, -a.z0); k.lineTo(a.x1, -a.z0); k.lineTo(a.x1, -a.z1); k.lineTo(a.x0, -a.z1); k.closePath(); return k; };
  const s = via(new THREE.Shape(), r);
  if (foro) s.holes.push(via(new THREE.Path(), foro));
  const g = new THREE.ShapeGeometry(s, 1);
  g.rotateX(-Math.PI / 2);
  g.translate(0, y, 0);
  return g;
}

const allarga = (r, d) => ({ x0: r.x0 - d, x1: r.x1 + d, z0: r.z0 - d, z1: r.z1 + d });

function easeInOut(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
function lerp(a, b, t) { return a + (b - a) * t; }
function smooth(a, b, x) { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }

/* ================================================================== Scena */

export class ScenaPiscina {
  /**
   * @param {HTMLElement} contenitore  l'elemento in cui disegnare (occupa tutto lo spazio)
   * @param {object} opzioni  { modalita: "cliente" | "admin" | "editor", impostazioni, nome,
   *   margini: () => ({ su, giu }) i pixel coperti dai comandi sopra e sotto la scena (o null),
   *   adatta: false per tenere sempre la qualità massima }
   */
  constructor(contenitore, opzioni = {}) {
    this.el = contenitore;
    this.modalita = opzioni.modalita || "cliente";
    this.impostazioni = opzioni.impostazioni || {};
    this.nome = opzioni.nome || "La piscina";
    this.leggiMargini = opzioni.margini || (() => null);
    this.adatta = opzioni.adatta !== false;
    this.scarto = 0;      // di quanti pixel l'inquadratura è spostata verso il basso
    this.pausa = false;   // ferma il disegno (per esempio sotto una finestra aperta)
    this._sveglia = 0;    // fino a quando si disegna a ritmo pieno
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
    this.fotogramma = 0;
    this.attiva = true;

    this._preparaRenderer();
    this._preparaAmbiente();
    this._costruisciTerrazza();
    this._costruisciVasca();
    this._costruisciVerde();
    this._costruisciBar();
    this._preparaOmbrelloni();
    this._preparaCarta();
    this._costruisciSegnaposto();
    this._preparaControlli();
    this._preparaEtichette();
    this.setOra(this.ora, this.data);

    this._ultimo = this._nato = performance.now();
    this._ciclo = this._ciclo.bind(this);
    requestAnimationFrame(this._ciclo);
  }

  /* --------------------------------------------------------------- Eventi */
  on(nome, fn) { (this.ascoltatori[nome] = this.ascoltatori[nome] || []).push(fn); return this; }
  emetti(nome, dati) { (this.ascoltatori[nome] || []).forEach((fn) => fn(dati)); }

  /* ------------------------------------------------------------ Renderer */
  _preparaRenderer() {
    const r = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    /* La nitidezza: si parte dal massimo utile e si scende solo se il dispositivo rallenta (vedi _bada). */
    const max = Math.min(window.devicePixelRatio || 1, 2);
    this._livelli = [max, 1.5, 1.2, 1].filter((v, i) => !i || v < max);
    this._livello = 0;
    if (this.adatta) { try { this._livello = Math.min(this._livelli.length - 1, Number(sessionStorage.getItem("piscina-nitidezza")) || 0); } catch (e) { /* pazienza */ } }
    r.setPixelRatio(this._livelli[this._livello]);
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFShadowMap;
    r.shadowMap.autoUpdate = false; // le ombre si ridisegnano ogni pochi fotogrammi (vedi _ciclo)
    r.shadowMap.needsUpdate = true;
    /* Tono "neutro": i colori dei materiali restano quelli scelti, le luci forti si ammorbidiscono. */
    r.toneMapping = THREE.NeutralToneMapping;
    r.toneMappingExposure = 1;
    r.domElement.className = "scena-canvas";
    r.domElement.setAttribute("tabindex", "0");
    r.domElement.setAttribute("aria-label", "Mappa 3D della piscina: trascina per girare, rotella o due dita per avvicinarti, clic su un posto per vedere la sua vista.");
    this.el.appendChild(r.domElement);
    this.renderer = r;

    this.scene = new THREE.Scene();
    this.mondo = new THREE.Group();
    this.scene.add(this.mondo);
    this.camera = new THREE.PerspectiveCamera(CAMPO, 1, 0.08, 900);
    this.camera.position.set(0, 60, 2);

    this._ridimensiona = () => {
      const w = this.el.clientWidth || 1, h = this.el.clientHeight || 1;
      this.larg = w; this.alt = h;
      r.setSize(w, h, false);
      this.camera.aspect = w / h;
      this._applicaScarto();
      const k = r.getPixelRatio() * (this.mobile ? 0.4 : 0.5);
      if (this.riflesso) this.riflesso.misura(w * k, h * k);
      this._misuraRiflesso = [w * k, h * k];
      this.sveglia();
      /* Il telefono è stato girato: si inquadra di nuovo dal lato giusto. */
      const prima = this._verticale;
      this._verticale = w / h < 0.8;
      if (prima !== undefined && prima !== this._verticale && this.controls) this._riinquadra();
    };
    this._ridimensiona();
    this._ro = new ResizeObserver(this._ridimensiona);
    this._ro.observe(this.el);
    if ("IntersectionObserver" in window) {
      this._io = new IntersectionObserver((v) => { this.attiva = v[0].isIntersecting; }, { threshold: 0.01 });
      this._io.observe(this.el);
    }
  }

  /* ============================================================ Ambiente */
  _preparaAmbiente() {
    const s = this.scene;
    const { tex, mat } = creaMateriali(this.mobile);
    this.tex = tex; this.mat = mat;
    this.occlusori = [];
    this.luci = [];
    this.sottoSpecchio = [];

    this.uCielo = {
      uCielo: { value: new Color() }, uOrizzonte: { value: new Color() }, uNuvole: { value: new Color() },
      uSole: { value: new Vector3(0, 1, 0) }, uColSole: { value: new Color() }, uNotte: { value: 0 }, uT: { value: 0 },
    };
    this.uAcqua = Object.assign({}, this.uCielo, {
      uLuce: { value: 1 }, uAcqua: { value: new Color("#668984") },
      uFondo: { value: new Color("#4f716f") }, uChiaro: { value: new Color("#9db3aa") }, uRete: { value: new Color("#fbefd6") },
      tRifl: { value: null }, uMatRifl: { value: new THREE.Matrix4() }, uForzaRifl: { value: 0 },
    });
    this.riflesso = new Riflesso(this.renderer, ACQUA_Y, this.uAcqua);
    this.riflesso.misura(...this._misuraRiflesso);

    this.cielo = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 20), materialeCielo(this.uCielo));
    this.cielo.renderOrder = -10;
    this.cielo.frustumCulled = false;
    this.mondo.add(this.cielo);
    this._preparaRiflessi();

    this.emisfero = new THREE.HemisphereLight("#f3ede4", "#d8bf9f", 1);
    s.add(this.emisfero);
    this.sole = new THREE.DirectionalLight("#fff0d8", 3);
    this.sole.castShadow = true;
    const ms = this.mobile ? 1536 : 3072;
    this.sole.shadow.mapSize.set(ms, ms);
    const sc = this.sole.shadow.camera;
    sc.left = -19; sc.right = 19; sc.top = 15; sc.bottom = -15; sc.near = 1; sc.far = 130;
    this.sole.shadow.bias = -0.0004;
    this.sole.shadow.normalBias = 0.02;
    this.sole.shadow.radius = this.mobile ? 2 : 3.2;
    s.add(this.sole);
    s.add(this.sole.target);
    /* La sera: due luci calde, sopra il bar e sotto la cabana, e una al centro della terrazza. */
    this.lampade = [[9.9, 2.3, 6.6, 1], [-9.6, 1.9, -3, 0.9], [0, 2.6, 6.4, 0.8], [0, 2.6, -6.4, 0.7]].slice(0, this.mobile ? 2 : 4).map(([x, y, z, forza]) => {
      const l = new THREE.PointLight("#ffbe7a", 0, 15, 1.6);
      l.position.set(x, y, z);
      l.userData.forza = forza;
      s.add(l);
      return l;
    });
  }

  /** Il riflesso del cielo su metalli, vetri e tessuti: una mappa d'ambiente calcolata una volta. */
  _preparaRiflessi() {
    const pm = new THREE.PMREMGenerator(this.renderer);
    const amb = new THREE.Scene();
    const u = {
      uCielo: { value: new Color("#a9bccb") }, uOrizzonte: { value: new Color("#f6dcc0") }, uNuvole: { value: new Color("#fff0e0") },
      uSole: { value: new Vector3(-0.6, 0.42, 0.5).normalize() }, uColSole: { value: new Color("#ffdcae").multiplyScalar(0.7) }, uNotte: { value: 0 }, uT: { value: 0 },
    };
    const cielo = new THREE.Mesh(new THREE.SphereGeometry(40, 32, 16), materialeCielo(u));
    const terra = new THREE.Mesh(new THREE.CircleGeometry(39, 32), new THREE.MeshBasicMaterial({ color: "#d9c4a6" }));
    terra.rotation.x = -Math.PI / 2;
    terra.position.y = -1.5;
    amb.add(cielo, terra);
    this._rtAmbiente = pm.fromScene(amb, 0.02, 0.1, 100);
    this.scene.environment = this._rtAmbiente.texture;
    pm.dispose();
    for (const m of [cielo, terra]) { m.geometry.dispose(); m.material.dispose(); }
  }

  /** Aggiunge al mondo una mesh che riceve le ombre (e, se serve, le getta). */
  _metti(geo, mat, { ombra = false, specchio = true } = {}) {
    const m = new THREE.Mesh(geo, mat);
    m.receiveShadow = true;
    m.castShadow = ombra;
    this.mondo.add(m);
    if (!specchio) this.sottoSpecchio.push(m);
    return m;
  }

  /** La luce calda che esce da sotto un bordo: da a verso b, `prof` metri in fuori (a destra di a → b). */
  _filoLuce(ax, az, bx, bz, y, prof, forza = 1) {
    const L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L, nx = -uz, nz = ux;
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute([ax, y, az, bx, y, bz, bx + nx * prof, y, bz + nz * prof, ax + nx * prof, y, az + nz * prof], 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2));
    g.setIndex([0, 2, 1, 0, 3, 2]);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({
      map: this.tex.luce, color: "#ffb866", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: true,
    }));
    m.renderOrder = 1;
    m.userData.forza = forza;
    this.mondo.add(m);
    this.luci.push(m);
    this.sottoSpecchio.push(m);
  }

  /** Un'ombra morbida di contatto sotto un oggetto fermo. */
  _contatto(x, z, l, p, y = 0.006, forza = 0.4) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(l * 1.5, p * 1.5), this._matContatto(forza));
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, y, z);
    m.renderOrder = 2;
    this.sottoSpecchio.push(m);
    return m;
  }

  _matContatto(forza) {
    this._contatti = this._contatti || new Map();
    if (!this._contatti.has(forza)) {
      this._contatti.set(forza, new THREE.MeshBasicMaterial({ map: this.tex.contatto, color: "#3a2716", transparent: true, opacity: forza, depthWrite: false }));
    }
    return this._contatti.get(forza);
  }

  /* ------------------------------------------------------------ Terrazza */
  _costruisciTerrazza() {
    const M = this.mat, s = MAPPA.sito, v = MAPPA.vasca, bordo = allarga(v, 0.4);
    /* La sabbia chiara tutto attorno, che si scioglie nell'orizzonte. */
    const giro = new THREE.Shape().absarc(0, 0, 160, 0, Math.PI * 2);
    giro.holes.push(new THREE.Path([[s.x0 + 0.2, -s.z0 - 0.2], [s.x0 + 0.2, -s.z1 + 0.2], [s.x1 - 0.2, -s.z1 + 0.2], [s.x1 - 0.2, -s.z0 - 0.2]].map(([a, b]) => new Vector2(a, b))));
    const terra = this._metti(new THREE.ShapeGeometry(giro, 48).rotateX(-Math.PI / 2).translate(0, TERRA_Y, 0), sfumaNellOrizzonte(M.sabbia, this.uCielo.uOrizzonte, 19, 62), { specchio: false });
    uvInMetri(terra.geometry);

    this._metti(piano(s, 0, bordo), lucida(M.pietra.clone(), this.uAcqua, 0.6), { specchio: false });
    this._metti(piano({ x0: -9.3, x1: 7.4, z0: s.z1, z1: s.z1 + 0.85 }, -0.25), M.pietra, { specchio: false });

    /* Fianchi della terrazza, scalino, muretti, muretto curvo. */
    const p = new Parti();
    const muro = (x0, z0, x1, z1, y0, y1, mat = M.muro) => p.aggiungi(uvInMetri(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), 0.6), mat);
    const sm = 0.3, h = 0.4;
    muro(s.x0, s.z0, s.x0 + sm, s.z1, TERRA_Y, h);                       // ovest
    muro(s.x0 + sm, s.z0, s.x1, s.z0 + sm, TERRA_Y, h);                  // nord
    muro(s.x1 - 0.15, s.z0 + sm, s.x1, s.z1, TERRA_Y, h);                // est
    muro(s.x0 + sm, s.z1 - 0.12, -9.3, s.z1, TERRA_Y, h);                // sud, davanti alla fioriera
    muro(-9.3, s.z1 - 0.1, 7.4, s.z1, TERRA_Y, -0.07);
    muro(7.4, s.z1 - 0.1, s.x1 - 0.15, s.z1, TERRA_Y, -0.004);
    muro(-9.3, s.z1 - 0.12, 7.4, s.z1 + 0.05, -0.07, 0.012, M.bordo);    // il ciglio sopra lo scalino
    muro(-9.3, s.z1, 7.4, s.z1 + 0.78, TERRA_Y, -0.32);
    muro(-9.3, s.z1 + 0.6, 7.4, s.z1 + 0.88, -0.32, -0.244, M.bordo);
    /* I due pilastrini ai capi dello scalino. */
    for (const [a, b] of [[-9.75, -8.55], [6.65, 7.85]]) muro(a, s.z1 - 0.02, b, s.z1 + 1.05, TERRA_Y, 0.06);
    /* Copertine più chiare sui muretti. */
    muro(s.x0 - 0.03, s.z0 - 0.03, s.x0 + sm + 0.03, s.z1 + 0.02, h, h + 0.045, M.bordo);
    muro(s.x0 + sm + 0.03, s.z0 - 0.03, s.x1 + 0.02, s.z0 + sm + 0.03, h, h + 0.045, M.bordo);
    /* Il quarto di cerchio attorno alla palma grande. */
    const r1 = MAPPA.angolo.r, r0 = r1 - 0.32;
    const arco = new THREE.Shape();
    arco.absarc(s.x1, -s.z0, r1, Math.PI, Math.PI * 1.5, false);
    arco.absarc(s.x1, -s.z0, r0, Math.PI * 1.5, Math.PI, true);
    p.aggiungi(uvInMetri(new THREE.ExtrudeGeometry(arco, { depth: 0.46, bevelEnabled: false, curveSegments: 40 }).rotateX(-Math.PI / 2), 0.6), M.muro);
    /* Le fioriere. */
    for (const f of MAPPA.fioriere) {
      const hf = 0.52, t = 0.11;
      muro(f.x0, f.z0, f.x1, f.z0 + t, 0, hf); muro(f.x0, f.z1 - t, f.x1, f.z1, 0, hf);
      muro(f.x0, f.z0 + t, f.x0 + t, f.z1 - t, 0, hf); muro(f.x1 - t, f.z0 + t, f.x1, f.z1 - t, 0, hf);
      p.box(M.terra, f.x1 - f.x0 - 0.1, 0.05, f.z1 - f.z0 - 0.1, [(f.x0 + f.x1) / 2, hf - 0.1, (f.z0 + f.z1) / 2]);
    }
    /* Il parapetto in vetro sul lato nord. */
    for (let x = -9.2; x < 9.4; x += 1.86) {
      p.box(M.vetroParapetto, 1.8, 0.56, 0.012, [x + 0.93, h + 0.33, s.z0 + 0.15]);
      p.box(M.bronzo, 0.03, 0.62, 0.03, [x, h + 0.33, s.z0 + 0.15]);
    }
    p.box(M.bronzo, 18.65, 0.025, 0.04, [0.12, h + 0.64, s.z0 + 0.15]);
    this.mondo.add(p.mesh());

    /* I fili di luce sotto i bordi. */
    this._filoLuce(7.4, s.z1 + 0.05, -9.3, s.z1 + 0.05, -0.244, 0.55, 0.95);
    this._filoLuce(7.4, s.z1 + 0.9, -9.3, s.z1 + 0.9, TERRA_Y + 0.006, 1.1, 1);
    this._filoLuce(s.x0 + sm, 7.8, s.x0 + sm, -1.1, 0.008, 0.5, 0.8);
    this._filoLuce(9.4, s.z0 + sm, -9.4, s.z0 + sm, 0.008, 0.4, 0.55);
    const e = MAPPA.fioriere[0];
    this._filoLuce(e.x0, e.z0, e.x0, e.z1, 0.008, 0.45, 0.7);
  }

  _costruisciVasca() {
    const M = this.mat, v = MAPPA.vasca, g0 = MAPPA.gradini;
    /* Il bordo in pietra: un anello appena rialzato. */
    const est = allarga(v, 0.4), y = 0.035;
    this._metti(piano(est, y, v), lucida(M.bordo.clone(), this.uAcqua, 0.5), { specchio: false });
    const lati = new Parti();
    for (const [r, a, b, d] of [[est, 0, y, 1], [v, -0.16, y, -1]]) {
      const l = r.x1 - r.x0, p = r.z1 - r.z0, cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2, h = b - a, ym = (a + b) / 2;
      lati.aggiungi(new THREE.PlaneGeometry(l, h), M.bordo, [cx, ym, d > 0 ? r.z1 : r.z0]);
      lati.aggiungi(new THREE.PlaneGeometry(l, h), M.bordo, [cx, ym, d > 0 ? r.z0 : r.z1], [0, Math.PI, 0]);
      lati.aggiungi(new THREE.PlaneGeometry(p, h), M.bordo, [d > 0 ? r.x1 : r.x0, ym, cz], [0, Math.PI / 2, 0]);
      lati.aggiungi(new THREE.PlaneGeometry(p, h), M.bordo, [d > 0 ? r.x0 : r.x1, ym, cz], [0, -Math.PI / 2, 0]);
    }
    const gl = lati.mesh(false);
    this.mondo.add(gl);
    this.sottoSpecchio.push(gl);
    /* La lastra che invita a scendere, a metà del lato sud. */
    const lastra = this._metti(uvInMetri(new THREE.BoxGeometry(g0.x1 - g0.x0, 0.07, 0.62).translate((g0.x0 + g0.x1) / 2, 0.03, est.z1 + 0.32), 0.6), M.marmo);
    this.sottoSpecchio.push(lastra);

    /* L'invaso: fondo, pareti e tre gradini sommersi. */
    const inv = materialeVasca(this.uAcqua);
    const pz = new Parti();
    const L = v.x1 - v.x0, P = v.z1 - v.z0, h = -FONDO_Y;
    pz.aggiungi(new THREE.PlaneGeometry(L, P).rotateX(-Math.PI / 2), inv, [0, FONDO_Y, 0]);
    pz.aggiungi(new THREE.PlaneGeometry(L, h), inv, [0, FONDO_Y / 2, v.z0]);
    pz.aggiungi(new THREE.PlaneGeometry(L, h), inv, [0, FONDO_Y / 2, v.z1], [0, Math.PI, 0]);
    pz.aggiungi(new THREE.PlaneGeometry(P, h), inv, [v.x0, FONDO_Y / 2, 0], [0, Math.PI / 2, 0]);
    pz.aggiungi(new THREE.PlaneGeometry(P, h), inv, [v.x1, FONDO_Y / 2, 0], [0, -Math.PI / 2, 0]);
    for (let k = 0; k < 3; k++) {
      const alto = -0.4 - k * 0.33;
      pz.aggiungi(new THREE.BoxGeometry(g0.x1 - g0.x0, alto - FONDO_Y, 0.34 * (k + 1)), inv, [(g0.x0 + g0.x1) / 2, (alto + FONDO_Y) / 2, v.z1 - 0.17 * (k + 1)]);
    }
    const vasca = pz.mesh(false);
    vasca.children.forEach((m) => { m.receiveShadow = false; });
    this.mondo.add(vasca);
    this.sottoSpecchio.push(vasca);

    this.acqua = new THREE.Mesh(new THREE.PlaneGeometry(L, P).rotateX(-Math.PI / 2), materialeAcqua(this.uAcqua));
    this.acqua.position.y = ACQUA_Y;
    this.acqua.renderOrder = 3;
    this.mondo.add(this.acqua);
    this.sottoSpecchio.push(this.acqua);
  }

  _costruisciVerde() {
    const M = this.mat;
    this.chiome = [];
    MAPPA.palme.forEach((q, i) => {
      const m = palma(M, { vaso: q.vaso, s: q.s, seme: 11 + i * 7 });
      const base = gruppoDa(m.base);
      base.position.set(q.x, 0, q.z);
      base.rotation.y = q.vaso === "tondo" ? i : 0;
      const chioma = new THREE.Mesh(m.chioma, M.foglie);
      chioma.castShadow = chioma.receiveShadow = true;
      chioma.position.set(q.x + m.cima[0], m.cima[1], q.z + m.cima[2]);
      this.mondo.add(base, chioma, this._contatto(q.x, q.z, 0.95 * q.s, 0.95 * q.s, 0.007, 0.5));
      this.chiome.push({ mesh: chioma, fase: i * 1.7 });
      /* Per il calcolo dell'ombra basta un disco grande come la chioma. */
      const disco = new THREE.Mesh(new THREE.SphereGeometry(m.raggio * 0.72, 10, 8), new THREE.MeshBasicMaterial());
      disco.position.set(q.x, m.cima[1] + 0.25, q.z);
      disco.visible = false;
      this.mondo.add(disco);
      this.occlusori.push(disco);
    });
    MAPPA.fioriere.forEach((f, i) => {
      this.mondo.add(...arbusti(M, f, 0.46, { denso: i ? 7 : 8.5, alto: i === 1 ? 0.7 : 0.55, seme: 5 + i * 13 }));
    });
    /* Un ciuffo basso ai piedi della palma nell'angolo curvo. */
    const s = MAPPA.sito;
    this.mondo.add(...arbusti(M, { x0: s.x1 - 0.85, x1: s.x1 - 0.2, z0: s.z0 + 0.45, z1: s.z0 + 2.5 }, 0.02, { denso: 7, alto: 0.4, seme: 71 }));

    const p = new Parti();
    this.aloni = [];
    for (const [x, z] of MAPPA.lanterne) {
      lanterna(p, M, x, 0, z, 0.24, 0.4);
      this.mondo.add(this._contatto(x, z, 0.26, 0.26, 0.007, 0.5));
      const a = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({
        map: this._texAlone(), color: "#ffb35c", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      }));
      a.position.set(x, 0.045, z);
      a.renderOrder = 1;
      a.userData.forza = 0.5;
      this.mondo.add(a);
      this.luci.push(a);
      this.sottoSpecchio.push(a);
    }
    this.mondo.add(p.mesh());
  }

  _texAlone() {
    if (!this.tex.alone) {
      this.tex.alone = texCanvas(128, 128, (g, l) => {
        const gr = g.createRadialGradient(l / 2, l / 2, 0, l / 2, l / 2, l / 2);
        gr.addColorStop(0, "rgba(255,255,255,0.9)"); gr.addColorStop(0.25, "rgba(255,255,255,0.36)"); gr.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = gr; g.fillRect(0, 0, l, l);
      }, { ripeti: false });
    }
    return this.tex.alone;
  }

  _costruisciBar() {
    const B = MAPPA.bar;
    this.mondo.add(bar(this.mat).mesh());
    this.mondo.add(this._contatto((B.x0 + B.x1) / 2, (B.z0 + B.z1) / 2, B.x1 - B.x0, B.z1 - B.z0, 0.007, 0.35));
    this._filoLuce(B.x0 + 0.2, B.z1 - 0.24, B.x1 - 0.2, B.z1 - 0.24, 0.012, 1.0, 1.15);
    this._filoLuce(B.x1 - 0.2, B.z0 + 0.24, B.x0 + 0.2, B.z0 + 0.24, 0.012, 0.8, 1);
  }

  /* --------------------------------------------------------- Ombrelloni */
  _preparaOmbrelloni() {
    this._modOmbrellone = modelloOmbrellone(this.mat);
    this.ombrelloni = [];
    this.gruppoOmbrelloni = new THREE.Group();
    this.scene.add(this.gruppoOmbrelloni);
  }

  _nuovoOmbrellone() {
    const mod = this._modOmbrellone;
    const g = new THREE.Group(), corpo = gruppoDa(mod.parti), tavolo = gruppoDa(mod.tavolo);
    const tela = new THREE.Mesh(mod.tela, this.mat.tela);
    tela.castShadow = tela.receiveShadow = true;
    corpo.add(tela, this._contatto(0, 0, 0.62, 0.62, 0.007, 0.5));
    const ct = this._contatto(0, 0, 0.74, 0.74, 0.0065, 0.55);
    tavolo.add(ct);
    /* Un clic sulla tela sceglie il posto più vicino fra quelli che copre. */
    const hit = new THREE.Mesh(new THREE.CylinderGeometry(0.25, OMBRELLONE.r * 0.95, 0.6, 6), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.y = OMBRELLONE.falda + 0.3;
    const sT = this._foglietto(1, 1, (c) => disegnaTavolino(c), 21, "@tavolino");
    const sO = this._foglietto(4, 4, (c) => disegnaOmbrellone(c, 1.32), 23, "@ombrellone");
    corpo.add(hit);
    g.add(corpo, tavolo, sT, sO);
    this.gruppoOmbrelloni.add(g);
    return { g, corpo, tavolo, tela, hit, sT, sO, ids: [], fase: Math.random() * 6.28 };
  }

  /**
   * Dove stanno gli ombrelloni. Ogni "ombrellone" prenotabile ne ha uno di fianco;
   * due posti vicini e orientati allo stesso modo si dividono quello che sta in mezzo.
   */
  _pianoOmbrelloni() {
    const lista = this.layout.filter((d) => d.tipo === "ombrellone" && (d.attivo !== false || this.modalita === "editor"));
    const lato = (d, s) => ({ x: d.x + Math.cos(d.rot || 0) * 1.45 * s, z: d.z - Math.sin(d.rot || 0) * 1.45 * s });
    const coppie = [];
    for (let i = 0; i < lista.length; i++) {
      for (let k = i + 1; k < lista.length; k++) {
        const a = lista[i], b = lista[k], giro = Math.abs(Math.atan2(Math.sin((a.rot || 0) - (b.rot || 0)), Math.cos((a.rot || 0) - (b.rot || 0))));
        if (giro > 0.35) continue;
        for (const s of [-1, 1]) {
          const p = lato(a, s), q = lato(b, -s), d = Math.hypot(p.x - q.x, p.z - q.z);
          if (d < 0.95) coppie.push({ a, b, s, d, x: (p.x + q.x) / 2, z: (p.z + q.z) / 2 });
        }
      }
    }
    coppie.sort((p, q) => p.d - q.d);
    const presi = new Map(), out = [];
    const metti = (x, z, rot, ids, s) => { out.push({ x, z, rot, ids }); ids.forEach((id, i) => presi.set(id, i ? -s : s)); };
    for (const c of coppie) if (!presi.has(c.a.id) && !presi.has(c.b.id)) metti(c.x, c.z, c.a.rot || 0, [c.a.id, c.b.id], c.s);
    for (const d of lista) {
      if (presi.has(d.id)) continue;
      /* Da solo: dal lato di un altro posto, se ce n'è uno vicino; mai sopra una palma. */
      const voto = (s) => {
        const p = lato(d, s);
        let v = s > 0 ? 0.1 : 0;
        for (const o of this.layout) if (o.id !== d.id && o.attivo !== false && Math.hypot(o.x - p.x, o.z - p.z) < 2.2) v += o.tipo === "ombrellone" ? -0.5 : 1;
        for (const q of MAPPA.palme) if (Math.hypot(q.x - p.x, q.z - p.z) < 1.1) v -= 3;
        return v;
      };
      const s = voto(1) >= voto(-1) ? 1 : -1, p = lato(d, s);
      metti(p.x, p.z, d.rot || 0, [d.id], s);
    }
    return out;
  }

  pianoOmbrelloni() { return this._pianoOmbrelloni().map((o) => ({ x: o.x - Math.sin(o.rot) * 0.32, z: o.z - Math.cos(o.rot) * 0.32, rot: o.rot })); }

  _aggiornaOmbrelloni() {
    const posti = this._pianoOmbrelloni();
    while (this.ombrelloni.length < posti.length) this.ombrelloni.push(this._nuovoOmbrellone());
    this.ombrelloni.forEach((o, i) => {
      const d = posti[i];
      o.g.visible = !!d;
      o.ids = d ? d.ids : [];
      if (!d) return;
      o.g.position.set(d.x, 0, d.z);
      o.g.rotation.y = d.rot;
      /* Il palo verso la testa dei letti, il tavolino appena più avanti. */
      o.corpo.position.z = -0.32; o.sO.position.z = -0.32;
      o.tavolo.position.z = 0.2; o.sT.position.z = 0.85;
    });
    this._ombreDaRifare = 3;
  }

  /* ---------------------------------------------------- Pianta disegnata */

  /** Un disegno di larg × prof metri, steso a terra, che compare solo nella pianta. */
  _foglietto(larg, prof, disegna, ordine, chiave) {
    this._fogli = this._fogli || new Map();
    if (!this._fogli.has(chiave)) {
      const px = this.mobile ? 72 : 104;
      const t = texCanvas(Math.round(larg * px), Math.round(prof * px), (g) => {
        g.scale(px, px); g.translate(larg / 2, prof / 2);
        disegna(g);
      }, { ripeti: false });
      this._fogli.set(chiave, {
        geo: new THREE.PlaneGeometry(larg, prof).rotateX(-Math.PI / 2),
        mat: new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false }),
      });
    }
    const f = this._fogli.get(chiave);
    const m = new THREE.Mesh(f.geo, f.mat);
    m.renderOrder = ordine;
    m.visible = false;
    return m;
  }

  _preparaCarta() {
    const px = this.mobile ? 54 : 84, L = FOGLIO.x1 - FOGLIO.x0, P = FOGLIO.z1 - FOGLIO.z0, cx = (FOGLIO.x0 + FOGLIO.x1) / 2, cz = (FOGLIO.z0 + FOGLIO.z1) / 2;
    const g = new THREE.Group();
    const mat = (o) => new THREE.MeshBasicMaterial(Object.assign({ transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false }, o));
    const carta = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), mat({ color: CARTA }));
    carta.renderOrder = 18;
    const strato = (disegna) => {
      const t = texCanvas(Math.round(L * px), Math.round(P * px), (c) => { c.scale(px, px); c.translate(-FOGLIO.x0, -FOGLIO.z0); disegna(c); }, { ripeti: false });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(L, P).rotateX(-Math.PI / 2), mat({ map: t }));
      m.position.set(cx, 0, cz);
      return m;
    };
    this.carta = { gruppo: g, k: 0, verso: 0, fissi: [carta], scritte: null, fatta: false };
    g.add(carta);
    g.visible = false;
    this.scene.add(g);
    /* Il disegno si prepara la prima volta che serve, quando la scrittura a mano è pronta. */
    this._disegnaCarta = () => {
      if (this.carta.fatta) return;
      this.carta.fatta = true;
      const base = strato((c) => disegnaBase(c));
      base.renderOrder = 19;
      g.add(base);
      this.carta.fissi.push(base);
      const scritte = () => {
        for (const verticale of [false, true]) {
          const m = strato((c) => disegnaScritte(c, { verticale, nome: this.nome }));
          m.renderOrder = 24;
          m.userData.verticale = verticale;
          g.add(m);
          m.material.opacity = smooth(0, 1, this.carta.k);
          this.carta.fissi.push(m);
        }
      };
      const pronta = document.fonts && document.fonts.load ? document.fonts.load("40px " + CORSIVO.split(",")[0]) : Promise.resolve();
      pronta.then(scritte, scritte);
    };
  }

  _aggiornaCarta(dt) {
    const c = this.carta;
    if (c.k === c.verso) {
      if (c.k) this._versoCarta();
      return;
    }
    if (c.verso && !c.fatta) this._disegnaCarta();
    /* La carta compare alla fine del volo e se ne va subito quando si riparte. */
    if (c.verso && this.volo && (performance.now() - this.volo.t0) / this.volo.durata < 0.55) return;
    c.k = c.verso ? Math.min(1, c.k + dt * 2.6) : Math.max(0, c.k - dt * 3.4);
    const k = smooth(0, 1, c.k);
    c.gruppo.visible = c.k > 0;
    c.fissi.forEach((m) => { m.material.opacity = k; });
    for (const f of (this._fogli || new Map()).values()) f.mat.opacity = k;
    const solo = c.k >= 1;
    this.mondo.visible = !solo;
    for (const p of this.posti.values()) { p.corpo.visible = !solo; p.schizzo.visible = c.k > 0; this._piedeAlone(p); }
    for (const o of this.ombrelloni) { o.corpo.visible = o.tavolo.visible = !solo; o.sO.visible = o.sT.visible = c.k > 0; }
    this._versoCarta();
  }

  _versoCarta() {
    const v = this.camera.aspect < 0.8;
    for (const m of this.carta.fissi) if ("verticale" in m.userData) m.visible = m.userData.verticale === v;
  }

  /** Il filo di stato sta a terra nella scena e sopra il disegno nella pianta. */
  _piedeAlone(p) {
    const su = this.carta.k > 0;
    p.alone.material.depthTest = !su;
    p.alone.renderOrder = su ? 22.5 : 3;
  }

  inPianta() { return this.vistaAttuale === "pianta" && !this.pov; }

  /* -------------------------------------------------- Segnaposto ed editor */
  _costruisciSegnaposto() {
    /* Sopra il posto scelto: una piccola gemma d'ottone che gira piano. */
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: "#d0a95c", metalness: 0.9, roughness: 0.25, emissive: "#5a3d10", emissiveIntensity: 0.35, flatShading: true });
    const giu = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.38, 6), mat);
    giu.rotation.x = Math.PI;
    giu.position.y = 0.19;
    const su = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.17, 6), mat);
    su.position.y = 0.465;
    g.add(giu, su);
    g.visible = false;
    this.segnaposto = g;
    this.scene.add(g);

    /* L'anello di rotazione dell'editor, con la maniglia: sempre sopra al disegno. */
    const colore = "#b98a35", sopra = { depthTest: false, depthWrite: false, transparent: true, toneMapped: false };
    const anello = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.RingGeometry(1, 1.035, 96), new THREE.MeshBasicMaterial(Object.assign({ color: colore, opacity: 0.95 }, sopra)));
    ring.rotation.x = -Math.PI / 2;
    const maniglia = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 14), new THREE.MeshBasicMaterial(Object.assign({ color: colore }, sopra)));
    const freccia = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.34, 16), new THREE.MeshBasicMaterial(Object.assign({ color: colore }, sopra)));
    freccia.rotation.x = Math.PI / 2;
    [ring, maniglia, freccia].forEach((m) => { m.renderOrder = 30; });
    anello.add(ring, maniglia, freccia);
    anello.visible = false;
    this.anello = anello; this.maniglia = maniglia; this.anelloRing = ring; this.freccia = freccia;
    this.scene.add(anello);
  }

  /* ================================================================ Posti */

  _modello(tipo) {
    this._cacheModelli = this._cacheModelli || {};
    return (this._cacheModelli[tipo] = this._cacheModelli[tipo] || modello(tipo, this.mat));
  }

  _creaPosto(dati) {
    const tipo = TIPI[dati.tipo] ? dati.tipo : "ombrellone";
    const mod = this._modello(tipo), [l, p] = INGOMBRO[tipo];
    const gruppo = new THREE.Group();
    const corpo = new THREE.Group(), arredo = gruppoDa(mod.parti);
    corpo.add(arredo);
    gruppo.add(corpo);
    const occlusori = [];
    if (tipo === "gazebo") {
      const tetto = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.04, 3.5), new THREE.MeshBasicMaterial());
      tetto.position.y = 2.7;
      tetto.visible = false;
      corpo.add(tetto);
      occlusori.push(tetto);
    }
    let asciugamani = null;
    if (mod.asciugamani) {
      asciugamani = gruppoDa(mod.asciugamani);
      asciugamani.visible = false;
      corpo.add(asciugamani);
    }
    corpo.add(this._contatto(0, 0, l, p, 0.006, tipo === "salotto" ? 0.3 : 0.55));

    /* Il filo di luce attorno al posto dice se è libero. */
    const fl = l + 0.42, fp = p + 0.42;
    this._fili = this._fili || {};
    this._fili[tipo] = this._fili[tipo] || { tex: texFilo(fl, fp), geo: new THREE.PlaneGeometry(fl, fp).rotateX(-Math.PI / 2) };
    const alone = new THREE.Mesh(this._fili[tipo].geo, new THREE.MeshBasicMaterial({
      map: this._fili[tipo].tex, transparent: true, depthWrite: false, color: COLORI_STATO.libero, toneMapped: false,
    }));
    alone.position.y = 0.05;
    alone.renderOrder = 3;
    this.sottoSpecchio.push(alone);
    gruppo.add(alone);

    const schizzo = this._foglietto(l + 0.5, p + 0.5, (g) => disegnaPosto(g, tipo), 20, tipo);
    gruppo.add(schizzo);

    const alto = tipo === "gazebo" ? 2.7 : 1;
    const hit = new THREE.Mesh(new THREE.BoxGeometry(l + 0.2, alto, p + 0.2), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.y = alto / 2;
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
    const posto = { id: dati.id, dati, tipo, gruppo, corpo, arredo, seduto: null, schizzo, asciugamani, alone, hit, pin, occlusori, stato: "libero" };
    posto.schizzo.visible = this.carta.k > 0;
    corpo.visible = this.carta.k < 1;
    this._piedeAlone(posto);
    this._posiziona(posto);
    return posto;
  }

  _posiziona(posto) {
    const d = posto.dati;
    posto.gruppo.position.set(d.x, 0, d.z);
    posto.gruppo.rotation.y = d.rot || 0;
    posto.gruppo.visible = d.attivo !== false || this.modalita === "editor";
    posto.pin.querySelector("span").textContent = d.id;
    posto.pin.setAttribute("aria-label", "Posto " + d.id);
    this._ombreDaRifare = 3;
  }

  _rimuoviPosto(posto) {
    this.scene.remove(posto.gruppo);
    this.sottoSpecchio = this.sottoSpecchio.filter((o) => o !== posto.alone);
    posto.alone.material.dispose();
    posto.hit.geometry.dispose();
    posto.pin.remove();
  }

  /* ========================================================== API pubblica */

  /** Mostra (o aggiorna) i posti della disposizione. */
  setLayout(layout) {
    this.sveglia();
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
    this._aggiornaOmbrelloni();
    this._applicaStati();
    if (this.modificabile) this._controllaProblemi();
  }

  /** Lo stato di ogni posto: libero, parziale, occupato, filtrato (i mancanti sono liberi). */
  setStati(stati) {
    this.sveglia();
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
      if (p.asciugamani) p.asciugamani.visible = (this.stati[id] === "occupato") && !p.seduto && this.modalita !== "editor";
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
    this.sveglia();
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
    const locale = this._occhio(posto);
    posto.gruppo.updateMatrixWorld(true);
    const occhio = new Vector3(...locale[0]).applyMatrix4(posto.gruppo.matrixWorld);
    const guarda = new Vector3(...locale[1]).applyMatrix4(posto.gruppo.matrixWorld);
    const dir = guarda.clone().sub(occhio).normalize();
    const yaw = Math.atan2(dir.x, dir.z), pitch = Math.asin(dir.y);
    this.selezionato = id;
    this._applicaStati();
    const eraPov = !!this.pov;
    const fov = this.camera.aspect < 0.8 ? 72 : this.camera.aspect < 1.35 ? 62 : 54;
    this.pov = { id, occhio, yawBase: yaw, pitchBase: pitch, yaw: 0, pitch: 0, yawT: 0, pitchT: 0, fov, fovT: fov };
    this.controls.enabled = false;
    this.controls.autoRotate = false;
    this.carta.verso = 0;
    this._vestiPosto();
    const target = occhio.clone().add(dir.clone().multiplyScalar(10));
    this._vola(occhio, target, eraPov ? 1.1 : 1.7, fov, () => {});
    this.emetti("vista", { modo: "posto", id });
  }

  /** Da che parte sta l'ombrellone più vicino, visto dal posto: +1 o -1 (x locale). */
  _latoVista(posto) {
    const d = posto.dati, c = Math.cos(d.rot || 0), n = Math.sin(d.rot || 0);
    let s = 1, vicino = 2.6;
    for (const o of this.ombrelloni) {
      if (!o.g.visible) continue;
      const dx = o.g.position.x - d.x, dz = o.g.position.z - d.z, l = Math.hypot(dx, dz);
      if (l < vicino) { vicino = l; s = dx * c - dz * n >= 0 ? 1 : -1; }
    }
    return s;
  }

  /** Mentre ci si sta seduti, il posto si mostra come lo vede chi ci è sopra. */
  _vestiPosto() {
    for (const p of this.posti.values()) {
      const qui = !!this.pov && this.pov.id === p.id;
      if (qui) {
        const s = p.tipo === "lettino" ? 1 : this._latoVista(p), k = "seduto:" + p.tipo + s;
        this._cacheModelli[k] = this._cacheModelli[k] || modelloSeduto(p.tipo, this.mat, s);
        if (p.seduto) p.corpo.remove(p.seduto);
        p.seduto = this._cacheModelli[k] ? gruppoDa(this._cacheModelli[k]) : null;
        if (p.seduto) p.corpo.add(p.seduto);
      } else if (p.seduto) { p.corpo.remove(p.seduto); p.seduto = null; }
      p.arredo.visible = !p.seduto;
      if (p.asciugamani) p.asciugamani.visible = !p.seduto && this.stati[p.id] === "occupato" && this.modalita !== "editor";
    }
    this._ombreDaRifare = 3;
  }

  /**
   * Da dove guarda chi è seduto lì, nelle coordinate del posto: l'occhio e il punto
   * che fissa. Un po' dietro ai cuscini e in diagonale verso l'ombrellone, così in
   * primo piano restano il letto, il palo e il tavolino con i fiori.
   */
  _occhio(posto) {
    const stretto = this.camera.aspect < 0.8, s = this._latoVista(posto);
    if (posto.tipo === "ombrellone") return stretto ? [[0.05 * s, 1.42, -1.9], [2.6 * s, 0.2, 7]] : [[-0.24 * s, 1.36, -1.92], [2.9 * s, 0.5, 7]];
    if (posto.tipo === "lettino") return stretto ? [[-0.05, 1.3, -1.3], [1.5, 0.1, 7]] : [[-0.2, 1.26, -1.36], [2.2, 0.45, 7]];
    if (posto.tipo === "daybed") return stretto ? [[0, 1.42, -1.9], [1.6 * s, 0.2, 7]] : [[-0.4 * s, 1.38, -1.94], [2.4 * s, 0.5, 7]];
    if (posto.tipo === "salotto") return [[-0.95, 1.26, -1.75], [0.7, 0.35, 7]];
    return stretto ? [[0, 1.5, -1.2], [0, 0.8, 7]] : [[-0.25, 1.46, -1.42], [0.5, 0.65, 7]];
  }

  esciVistaPosto() {
    if (!this.pov) return;
    const r = this.ritorno || this._vista3d();
    this.pov = null;
    this._vestiPosto();
    this.carta.verso = this.vistaAttuale === "pianta" ? 1 : 0;
    this._regoleControlli();
    this._vola(r.pos, r.target, 1.4, r.fov || CAMPO, () => {
      this.controls.target.copy(r.target);
      this.controls.enabled = true;
      this.controls.update();
    });
    this.emetti("vista", { modo: this.vistaAttuale });
  }

  inVistaPosto() { return !!this.pov; }

  /** "3d", "pianta" o "giro" (la camera gira da sola). */
  vista(nome) {
    if (this.pov) { this.pov = null; this._vestiPosto(); }
    this.vistaAttuale = nome;
    const v = nome === "pianta" ? this._vistaPianta() : this._vista3d();
    this.controls.autoRotate = nome === "giro";
    this.carta.verso = nome === "pianta" ? 1 : 0;
    this._regoleControlli();
    this._vola(v.pos, v.target, 1.3, CAMPO, () => {
      this.controls.target.copy(v.target);
      this.controls.enabled = true;
      this.controls.update();
    });
    this.emetti("vista", { modo: nome });
  }

  /** Nella pianta si scorre e si ingrandisce, ma il foglio non si inclina. */
  _regoleControlli() {
    const c = this.controls, p = this.vistaAttuale === "pianta";
    c.enableRotate = !p;
    c.mouseButtons.LEFT = p ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE;
    c.touches.ONE = p ? THREE.TOUCH.PAN : THREE.TOUCH.ROTATE;
  }

  _vista3d() {
    /* Su uno schermo verticale la piscina si guarda dal lato corto (da ovest). */
    const verticale = this.camera.aspect < 0.8;
    const phi = verticale ? 0.6 : 0.76, th = verticale ? -Math.PI / 2 : 0;
    const dir = new Vector3(Math.sin(phi) * Math.sin(th), Math.cos(phi), Math.sin(phi) * Math.cos(th));
    const m = this.leggiMargini();
    if (m) {
      const s = MAPPA.sito, punti = [];
      for (const x of [s.x0, s.x1]) for (const z of [s.z0, s.z1]) punti.push(new Vector3(x, 0.3, z));
      /* Con poco spazio conta la terrazza: le chiome delle palme possono finire dietro ai comandi. */
      if (this.alt - m.su - m.giu > this.larg) {
        for (const x of [-9.3, 7.4]) punti.push(new Vector3(x, TERRA_Y, s.z1 + 0.6));
        for (const p of MAPPA.palme) punti.push(new Vector3(p.x, 2.5, p.z));
      } else {
        /* I codici della fila più lontana stanno sopra ai posti: devono restare visibili. */
        if (verticale) punti.push(new Vector3(9.7, 2.8, -3.7), new Vector3(9.7, 2.8, 3.1));
        else punti.push(new Vector3(-10.5, 3.9, s.z0 + 1.6), new Vector3(8, 3.9, s.z0 + 1.6));
      }
      return this._inquadra(dir, punti, m);
    }
    const t = Math.tan((CAMPO * Math.PI) / 360);
    const target = verticale ? new Vector3(-2.3, 0, 0) : new Vector3(-0.4, 0, 0.3);
    /* La distanza che fa entrare tutta la terrazza, in larghezza e in profondità. */
    const r = verticale ? Math.max(9.6 / (t * this.camera.aspect) + 5, 15 / t) : Math.max(13.9 / (t * this.camera.aspect) + 4, 9.4 / t + 2);
    return { pos: target.clone().addScaledVector(dir, r), target, fov: CAMPO };
  }

  _vistaPianta() {
    const t = Math.tan((CAMPO * Math.PI) / 360), verticale = this.camera.aspect < 0.8, m = this.leggiMargini();
    if (m) {
      /* In verticale la pianta è ruotata, con l'est in alto. Attorno resta il posto per le scritte. */
      const [x0, x1, z0, z1] = verticale ? [-13.8, 12.9, -9.3, 10] : [-14, 13.2, -8.4, 9.2];
      const punti = [[x0, z0], [x0, z1], [x1, z0], [x1, z1]].map(([x, z]) => new Vector3(x, 0, z));
      return this._inquadra(verticale ? new Vector3(-0.0001, 1, 0) : new Vector3(0, 1, 0.0001), punti, m);
    }
    if (verticale) {
      const r = Math.max(18.6 / t, 10.3 / (t * this.camera.aspect));
      return { pos: new Vector3(-0.6 - 0.001, r, 0.3), target: new Vector3(-0.6, 0, 0.3), fov: CAMPO };
    }
    const editor = this.modalita !== "cliente";
    const r = editor ? Math.max(9.8 / t, 14.4 / (t * this.camera.aspect)) : Math.max(11.9 / t, 17.2 / (t * this.camera.aspect));
    const x = editor ? -0.4 : -0.75;
    return { pos: new Vector3(x, r, 0.001), target: new Vector3(x, 0, 0), fov: CAMPO };
  }

  /**
   * La camera più vicina che, guardando lungo `dir`, tiene tutti i punti nella parte
   * di schermo lasciata libera dai comandi. Il centro si aggiusta in pochi passi.
   */
  _inquadra(dir, punti, m) {
    const d = dir.clone().normalize(), dx = new Vector3().crossVectors(new Vector3(0, 1, 0), d).normalize(), dy = new Vector3().crossVectors(d, dx);
    const t = Math.tan((CAMPO * Math.PI) / 360);
    const tx = t * this.camera.aspect * Math.max(0.5, 1 - 14 / this.larg), ty = t * Math.max(0.3, (this.alt - m.su - m.giu - 12) / this.alt);
    /* Avanti e indietro sul terreno: ciò che sullo schermo è su e giù. */
    const avanti = new Vector3(dy.x, 0, dy.z).normalize(), peso = 1 / Math.max(0.2, avanti.dot(dy));
    const target = new Vector3();
    let r = 0;
    for (let i = 0; i < 8; i++) {
      const v = punti.map((p) => { const q = p.clone().sub(target); return [q.dot(dx), q.dot(dy), q.dot(d)]; });
      r = Math.max(...v.map(([x, y, z]) => Math.max(Math.abs(x) / tx, Math.abs(y) / ty) + z));
      const px = v.map(([x, , z]) => x / (r - z)), py = v.map(([, y, z]) => y / (r - z));
      target.addScaledVector(dx, ((Math.max(...px) + Math.min(...px)) / 2) * r * 0.9);
      target.addScaledVector(avanti, ((Math.max(...py) + Math.min(...py)) / 2) * r * peso * 0.9);
    }
    return { pos: target.clone().addScaledVector(d, r), target, fov: CAMPO };
  }

  /** Sposta l'immagine in modo che il suo centro cada nel mezzo della parte libera. */
  _applicaScarto() {
    if (Math.abs(this.scarto) > 0.5) this.camera.setViewOffset(this.larg, this.alt, 0, -this.scarto, this.larg, this.alt);
    else { this.camera.clearViewOffset(); this.camera.updateProjectionMatrix(); }
  }

  _scartoGiusto() {
    const m = this.leggiMargini();
    /* Seduti al posto basta metà strada: il cielo può stare sotto la targhetta. */
    return m ? ((m.su - m.giu) / 2) * (this.pov ? 0.7 : 1) : 0;
  }

  /** Dopo una rotazione dello schermo, o quando i comandi cambiano misura. */
  _riinquadra() {
    if (this.pov) { this.vistaPosto(this.pov.id); this.ritorno = null; }
    else this.vista(this.vistaAttuale);
  }

  /** Per un po' si disegna a ritmo pieno: qualcosa si è mosso. */
  sveglia(ms = 1400) { this._sveglia = Math.max(this._sveglia || 0, performance.now() + ms); }

  _volaVerso(posto) {
    const d = posto.dati;
    const target = new Vector3(d.x * 0.8, 0, d.z * 0.8);
    const off = this.camera.position.clone().sub(this.controls.target);
    const len = Math.min(off.length(), this.vistaAttuale === "pianta" ? off.length() : 26);
    off.setLength(Math.max(len, 14));
    this._vola(target.clone().add(off), target, 0.9, this.camera.fov, () => {
      this.controls.target.copy(target);
      this.controls.enabled = true;
      this.controls.update();
    }, 0.15);
  }

  _vola(pos, target, durata, fov, poi, arco = 1) {
    const da = { pos: this.camera.position.clone(), target: this._guardaAttuale(), fov: this.camera.fov, scarto: this.scarto };
    const salto = Math.min(14, da.pos.distanceTo(pos) * 0.22) * arco;
    this.controls.enabled = false;
    this.volo = { da, a: { pos: pos.clone(), target: target.clone(), fov, scarto: this._scartoGiusto() }, t0: performance.now(), durata: durata * 1000, salto, poi };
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
    this.sveglia(400);
    this.ora = ore;
    if (dataIso) this.data = dataIso;
    const d = direzioneSole(this.data, ore, this.impostazioni);
    const alt = (d.altezza * 180) / Math.PI;
    const giorno = smooth(-4, 12, alt);
    const tramonto = 1 - smooth(4, 26, alt);
    const notte = 1 - smooth(-8, 2, alt);
    this.uCielo.uSole.value.set(d.x, d.y, d.z).normalize();
    const C = (g, t, n) => new Color(g).lerp(new Color(t), tramonto).lerp(new Color(n), notte);
    const u = this.uCielo;
    u.uCielo.value.copy(C("#8db0c9", "#9db2c8", "#0d1530"));
    u.uOrizzonte.value.copy(C("#f3e9da", "#f5d9bd", "#2b2a40"));
    u.uNuvole.value.copy(C("#fffaf2", "#ffeeda", "#3a3a55"));
    u.uColSole.value.set("#fff1dc").lerp(new Color("#ffcd9c"), tramonto).multiplyScalar(giorno);
    u.uNotte.value = notte;

    /* La luce radente resta un poco più alta del sole vero: la terrazza non va mai al buio. */
    const luna = notte > 0.5;
    const piatto = Math.hypot(d.x, d.z) || 1, y = Math.max(d.y, 0.4 * Math.max(0.25, giorno));
    const c = Math.sqrt(Math.max(0, 1 - Math.min(1, y * y)));
    const dirLuce = luna ? new Vector3(-0.45, 0.8, 0.35).normalize() : new Vector3((d.x / piatto) * c, y, (d.z / piatto) * c).normalize();
    this.sole.position.copy(dirLuce.multiplyScalar(60));
    this.sole.target.position.set(0, 0, 0);
    this.sole.intensity = luna ? 0.35 : (2.7 + 0.7 * tramonto) * giorno;
    this.sole.color.copy(luna ? new Color("#a9b9ee") : new Color("#fff2e0").lerp(new Color("#ffe3c8"), tramonto));
    this.emisfero.intensity = 0.24 + 0.86 * giorno;
    this.emisfero.color.set("#eef0f0").lerp(new Color("#ffe9d2"), tramonto).lerp(new Color("#4a5588"), notte);
    this.emisfero.groundColor.set("#d9c3a4").lerp(new Color("#3a2e2c"), notte);
    this.scene.environmentIntensity = 0.12 + 0.42 * giorno;
    this.uAcqua.uLuce.value = 0.16 + 0.84 * giorno;
    /* Fili di luce, candele e lanterne: appena accennati di giorno, protagonisti la sera. */
    const sera = Math.max(notte, tramonto * 0.42, 0.16);
    for (const m of this.luci) m.material.opacity = Math.min(1, m.userData.forza * (0.12 + 0.88 * sera) * (1 + notte * 0.6) * (m.userData.forza < 0.6 ? sera : 1));
    for (const l of this.lampade) l.intensity = 9 * l.userData.forza * notte;
    this.mat.led.color.set("#ffe3bd").lerp(new Color("#ffc983"), sera);
    this.mat.candela.emissiveIntensity = 0.25 + sera * 1.5;
    this.mat.tela.emissiveIntensity = 0.5 * giorno;
    this.mat.tenda.emissiveIntensity = 0.02 + 0.14 * giorno;
    this.mat.ortensia.emissiveIntensity = 0.04 + 0.22 * giorno;
    this.renderer.toneMappingExposure = 1 + notte * 0.25;
    this._ombreDaRifare = 2;
  }

  /** Sole o ombra (di palme, cabane e altri ombrelloni) su un posto, ora per ora. */
  timelineSole(id, da = 9, a = 19, passo = 0.5) {
    const posto = this.posti.get(id);
    if (!posto) return [];
    this.scene.updateMatrixWorld(true);
    const ray = new THREE.Raycaster();
    ray.far = 80;
    const occ = this.occlusori.slice();
    for (const p of this.posti.values()) if (p !== posto && p.gruppo.visible) occ.push(...p.occlusori);
    for (const o of this.ombrelloni) if (o.g.visible && !o.ids.includes(id)) occ.push(o.tela);
    const d = posto.dati;
    const origine = new Vector3(d.x, 0.6, d.z);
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
    return this.proietta(d.x, ALTEZZA_PIN[p.tipo], d.z);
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
    this._aggiornaOmbrelloni();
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
    const mat = new THREE.MeshBasicMaterial({ color: "#e0b85a", transparent: true, opacity: 0.5, depthWrite: false, depthTest: false, toneMapped: false });
    for (const geo of mod.parti.values()) { const m = new THREE.Mesh(geo, mat); m.renderOrder = 29; g.add(m); }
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
    c.minDistance = 7;
    c.maxDistance = 110;
    c.maxPolarAngle = 1.42;
    c.target.set(0, 0, 0);
    c.cursor.set(0, 0, 0);
    c.maxTargetRadius = 15;
    c.autoRotateSpeed = 0.7;
    c.zoomToCursor = true;
    c.enabled = false;
    this.controls = c;
    c.addEventListener("change", () => this.sveglia());

    /* Ingresso: dall'alto verso la vista 3D. */
    const v = this._vista3d();
    this.camera.position.copy(v.pos).multiplyScalar(1.35).add(new Vector3(0, 16, 0));
    this.camera.lookAt(0, 0, 0);
    this._vola(v.pos, v.target, 2.4, CAMPO, () => {
      c.target.copy(v.target);
      c.enabled = true;
      c.update();
      this.emetti("pronta", {});
    }, 0.2);

    const el = this.renderer.domElement;
    this.raycaster = new THREE.Raycaster();
    this.ndc = new Vector2();
    let giu = null, pizzico = null;
    const dita = new Map();
    const fraDita = () => { const [a, b] = [...dita.values()]; return Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)); };

    const aggiornaNdc = (e) => {
      const r = el.getBoundingClientRect();
      this.ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    };

    el.addEventListener("pointerdown", (e) => {
      aggiornaNdc(e);
      this.sveglia();
      dita.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (this.pov && dita.size === 2) { pizzico = { d: fraDita(), fov: this.pov.fovT }; giu = null; return; }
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
      if (dita.has(e.pointerId)) { dita.set(e.pointerId, { x: e.clientX, y: e.clientY }); this.sveglia(); }
      if (pizzico) {
        if (this.pov && dita.size === 2) this.pov.fovT = Math.max(28, Math.min(84, (pizzico.fov * pizzico.d) / fraDita()));
        return;
      }
      if (this.trascina) { this._trascinamento(e); return; }
      if (this.inserimento) { this._muoviFantasma(); return; }
      if (this.pov && giu && giu.id === e.pointerId) {
        const k = (this.camera.fov / 54) * (e.pointerType === "touch" ? 0.008 : 0.0055);
        this.pov.yawT = Math.max(-1.9, Math.min(1.9, giu.yaw + (e.clientX - giu.x) * k));
        this.pov.pitchT = Math.max(-0.7, Math.min(0.55, giu.pitch + (e.clientY - giu.y) * k));
        return;
      }
      if (!giu && e.pointerType !== "touch") this._sopra(this._colpito(), e);
    });
    const fine = (e) => {
      dita.delete(e.pointerId);
      if (pizzico) { if (!dita.size) pizzico = null; giu = null; return; }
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
      this.sveglia();
      this.pov.fovT = Math.max(24, Math.min(78, this.pov.fovT + e.deltaY * 0.03));
    }, { passive: false });
    el.addEventListener("keydown", (e) => {
      this.sveglia();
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
    for (const o of this.ombrelloni) if (o.g.visible && this.carta.k < 1 && !this.modificabile && !this.pov) hits.push(o.hit);
    const r = this.raycaster.intersectObjects(hits, false);
    if (!r.length) return null;
    const primo = r[0], o = this.ombrelloni.find((q) => q.hit === primo.object);
    if (!o) return primo.object.userData.posto;
    /* Sulla tela: il più vicino fra i posti che divide. */
    const lontano = (id) => { const d = this.posti.get(id).dati; return Math.hypot(d.x - primo.point.x, d.z - primo.point.z); };
    return o.ids.slice().sort((a, b) => lontano(a) - lontano(b))[0] || null;
  }

  _sopra(id, e) {
    if (id === this.sopra) {
      if (id && e) this.emetti("sopra", { id, x: e.clientX, y: e.clientY });
      return;
    }
    this.sopra = id;
    this.sveglia(300);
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
    this._aggiornaOmbrelloni();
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
    f.position.set(x, 0, z);
    f.rotation.y = versoLaVasca(x, z);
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
    const w = this.larg, h = this.alt;
    const inPianta = this.carta.k > 0.5;
    const v = new Vector3();
    for (const p of this.posti.values()) {
      const d = p.dati;
      let mostra = !this.pov && !this.volo && p.gruppo.visible;
      if (mostra) {
        if (inPianta) v.set(d.x, 0, d.z); else v.set(d.x, ALTEZZA_PIN[p.tipo], d.z);
        v.project(this.camera);
        mostra = v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05;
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
    if (this._distrutta) return;
    requestAnimationFrame(this._ciclo);
    if (!this.attiva || this.pausa || document.hidden) { this._ultimo = ora; return; }
    if (!this._compilati) { this._compila(); return; }
    /* Il ritmo: pieno mentre qualcosa si muove, la metà quando si guarda e basta (l'acqua resta viva
       e il telefono non si scalda), un soffio sulla pianta disegnata, che da ferma non cambia. */
    const mosso = !!(this.volo || this.trascina || this.inserimento || this.controls.autoRotate) || this.carta.k !== this.carta.verso || ora < this._sveglia;
    const passato = ora - this._ultimo;
    if (passato < (mosso ? 10 : this.carta.k === 1 ? 240 : this.mobile || ora - this._sveglia > 20000 ? 30 : 10)) return;
    this._ultimo = ora;
    this._bada(passato, mosso);
    const dt = Math.min(0.05, passato / 1000);
    this.t += dt;
    this.uAcqua.uT.value = this.t;
    this.fotogramma++;
    this._aggiornaCarta(dt);

    /* Un filo di vento fra le palme e sulle tele. */
    for (const o of this.ombrelloni) o.tela.rotation.z = Math.sin(this.t * 1.1 + o.fase) * 0.006;
    for (const c of this.chiome) c.mesh.rotation.set(Math.sin(this.t * 0.9 + c.fase) * 0.022, Math.sin(this.t * 0.5 + c.fase) * 0.03, Math.cos(this.t * 0.75 + c.fase) * 0.022);

    /* Volo della camera. */
    if (this.volo) {
      const v = this.volo;
      const k = Math.min(1, (ora - v.t0) / v.durata);
      const e = easeInOut(k);
      this.camera.position.lerpVectors(v.da.pos, v.a.pos, e);
      this.camera.position.y += Math.sin(Math.PI * e) * v.salto;
      const tg = new Vector3().lerpVectors(v.da.target, v.a.target, e);
      this.camera.fov = lerp(v.da.fov, v.a.fov, e);
      this.scarto = lerp(v.da.scarto, v.a.scarto, e);
      this._applicaScarto();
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
    this.segnaposto.visible = !!sel && !this.pov && !this.modificabile && this.carta.k < 0.5;
    if (this.segnaposto.visible) {
      const d = sel.dati;
      this.segnaposto.position.set(d.x, ALTEZZA_PIN[sel.tipo] + 0.42 + Math.sin(this.t * 2.4) * 0.07, d.z);
      this.segnaposto.rotation.y = this.t * 1.5;
    }
    this.anello.visible = !!sel && this.modificabile;
    if (this.anello.visible) {
      const d = sel.dati, r = TIPI[sel.tipo].raggio * 1.35;
      this.anello.position.set(d.x, 0.09, d.z);
      this.anello.rotation.y = d.rot || 0;
      this.anelloRing.scale.setScalar(r);
      this.maniglia.position.set(0, 0.25, r);
      this.freccia.position.set(0, 0.12, r - 0.45);
    }
    for (const p of this.posti.values()) {
      const s = p.id === this.selezionato ? 1.03 + Math.sin(this.t * 3.4) * 0.02 : p.id === this.sopra ? 1.05 : 1;
      p.alone.scale.setScalar(s);
      p.alone.material.opacity = (p.stato === "filtrato" ? 0.25 : p.id === this.sopra || p.id === this.selezionato ? 1 : 0.85);
      /* Dal posto si guarda la piscina, non la mappa: i fili di stato spariscono. */
      p.alone.visible = !this.pov || (p.id === this.sopra && p.id !== this.pov.id);
    }

    this._aggiornaEtichette();
    /* Le ombre: quando qualcosa cambia. Sui computer anche ogni tanto, per seguire le palme al vento. */
    if (this._ombreDaRifare > 0 || (!this.mobile && this.fotogramma % 4 === 0)) {
      this.renderer.shadowMap.needsUpdate = this.carta.k < 1;
      this._ombreDaRifare = Math.max(0, (this._ombreDaRifare || 0) - 1);
    }
    /* Il riflesso serve quando si guarda di taglio: dal posto, o girando in basso. */
    const basso = this.camera.position.y < 7 && this.carta.k < 1;
    this.uAcqua.uForzaRifl.value += ((basso ? 1 : 0) - this.uAcqua.uForzaRifl.value) * Math.min(1, dt * 5);
    if (basso && (!this.mobile || this.volo || this.fotogramma % (mosso ? 2 : 4) === 0)) this.riflesso.disegna(this.scene, this.camera, this.sottoSpecchio);
    this.renderer.render(this.scene, this.camera);
    if (!this._visto) { this._visto = true; this.emetti("visibile", {}); }
    this.emetti("frame", null);
  }

  /** Prima di partire si preparano gli shader, senza bloccare la pagina dove il browser lo permette. */
  _compila() {
    if (this._compilando) return;
    this._compilando = true;
    const via = () => {
      if (this._compilati) return;
      this._compilati = true;
      this._ultimo = performance.now();
      if (this.volo) this.volo.t0 = this._ultimo;
    };
    setTimeout(via, 4000);
    this.renderer.compileAsync(this.scene, this.camera).then(via, via);
  }

  /** Gli shader del riflesso si preparano in anticipo: così sedersi al primo posto non fa scatti. */
  scalda() {
    if (this._distrutta) return;
    const r = this.renderer, prima = r.getRenderTarget();
    r.setRenderTarget(this.riflesso.rt);
    r.compile(this.scene, this.camera);
    r.setRenderTarget(prima);
  }

  /** Se i fotogrammi arrivano in ritardo, la scena si disegna un poco meno nitida e torna fluida. */
  _bada(ms, mosso) {
    if (!this.adatta || this.carta.k > 0 || ms > 250 || performance.now() - this._nato < 4500) return;
    const q = this._conto = this._conto || { n: 0, tempo: 0 };
    q.n++; q.tempo += ms / (mosso || !this.mobile ? 27 : 46);
    if (q.n < 45) return;
    const media = q.tempo / q.n, prima = this._mediaPrima;
    this._conto = null;
    this._mediaPrima = 0;
    /* Meno nitida ma non più veloce? Il freno è altrove (per esempio il risparmio energetico, che
       ferma tutto a 30 fotogrammi): si torna alla nitidezza di prima e non si tocca più niente. */
    if (prima && media > prima * 0.88) { this._livello--; this.adatta = false; }
    else if (media > 1 && this._livello < this._livelli.length - 1) { this._livello++; this._mediaPrima = media; }
    else return;
    this.renderer.setPixelRatio(this._livelli[this._livello]);
    this._ridimensiona();
    try { sessionStorage.setItem("piscina-nitidezza", String(this._livello)); } catch (e) { /* pazienza */ }
  }

  distruggi() {
    this._distrutta = true;
    this._ro.disconnect();
    if (this._io) this._io.disconnect();
    this.controls.dispose();
    if (this._rtAmbiente) this._rtAmbiente.dispose();
    this.riflesso.butta();
    this.renderer.dispose();
    this.renderer.domElement.remove();
    this.livello.remove();
  }
}
