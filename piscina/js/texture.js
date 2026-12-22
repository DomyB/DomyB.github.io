/* =============================================================================
   Piscina: le texture della scena 3D, disegnate dal codice (nessuna immagine da
   scaricare): pietra della terrazza, cemento delle fioriere, teak, lino.
   ============================================================================= */
import * as THREE from "../vendor/three.min.js";

/** Numeri casuali sempre uguali per lo stesso seme. */
export function casuale(seme) {
  let s = (seme >>> 0) || 1;
  return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
}

export function texCanvas(larg, alt, disegna, { srgb = true, ripeti = true } = {}) {
  const c = document.createElement("canvas");
  c.width = larg; c.height = alt;
  disegna(c.getContext("2d"), larg, alt);
  const t = new THREE.CanvasTexture(c);
  if (ripeti) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** Nuvole morbide (rumore a più ottave) che si ripetono senza giunte: n × n valori fra 0 e 1. */
function nuvole(n, celle, ottave, seme) {
  const R = casuale(seme);
  const out = new Float32Array(n * n);
  let peso = 1, somma = 0;
  for (let o = 0; o < ottave; o++) {
    const c = celle << o;
    const g = new Float32Array(c * c);
    for (let i = 0; i < g.length; i++) g[i] = R();
    for (let y = 0; y < n; y++) {
      const fy = (y / n) * c, iy = Math.floor(fy), ty = fy - iy, sy = ty * ty * (3 - 2 * ty);
      const r0 = (iy % c) * c, r1 = ((iy + 1) % c) * c;
      for (let x = 0; x < n; x++) {
        const fx = (x / n) * c, ix = Math.floor(fx), tx = fx - ix, sx = tx * tx * (3 - 2 * tx);
        const a = ix % c, b = (ix + 1) % c;
        const alto = g[r0 + a] + (g[r0 + b] - g[r0 + a]) * sx;
        const basso = g[r1 + a] + (g[r1 + b] - g[r1 + a]) * sx;
        out[y * n + x] += (alto + (basso - alto) * sy) * peso;
      }
    }
    somma += peso;
    peso *= 0.5;
  }
  for (let i = 0; i < out.length; i++) out[i] /= somma;
  return out;
}

/** Colora ogni punto con una funzione (i, x, y) → [r, g, b]. */
function dipingi(g, n, colore) {
  const img = g.createImageData(n, n);
  for (let y = 0, i = 0; y < n; y++) {
    for (let x = 0; x < n; x++, i++) {
      const c = colore(i, x, y);
      img.data[i * 4] = c[0]; img.data[i * 4 + 1] = c[1]; img.data[i * 4 + 2] = c[2]; img.data[i * 4 + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
}

/** Lastre di pietra chiara 120 × 80 cm posate a correre (la trama copre 4,8 × 4,8 m). */
export function texPietra(n) {
  return texCanvas(n, n, (g) => {
    const macchie = nuvole(n, 5, 5, 7), vene = nuvole(n, 4, 5, 19), grana = nuvole(n, 64, 2, 31);
    const colonne = 4, righe = 6, sw = n / colonne, sh = n / righe;
    const R = casuale(3);
    const toni = Array.from({ length: righe * colonne }, () => (R() - 0.5) * 13);
    dipingi(g, n, (i, x, y) => {
      const r = Math.floor(y / sh);
      const k = Math.floor(((x + (r % 2) * (sw / 2)) % n) / sw);
      const m = (macchie[i] - 0.5) * 44 + (grana[i] - 0.5) * 11 + toni[r * colonne + k];
      /* Le venature: dove il rumore passa per la metà, una linea sottile più calda. */
      const v = Math.max(0, 1 - Math.abs(vene[i] - 0.5) * 34) * 13;
      return [229 + m - v * 0.8, 220 + m - v, 206 + m - v * 1.2];
    });
    /* Fughe sottili, appena più scure della pietra. */
    g.fillStyle = "rgba(150, 131, 106, 0.5)";
    const l = Math.max(1, n / 640);
    for (let r = 0; r < righe; r++) {
      g.fillRect(0, r * sh, n, l);
      for (let k = 0; k <= colonne; k++) g.fillRect(k * sw - (r % 2) * (sw / 2), r * sh, l, sh);
    }
  });
}

/** Cemento chiaro a vista: fioriere, tavolini, bancone. */
export function texCemento(n) {
  return texCanvas(n, n, (g) => {
    const macchie = nuvole(n, 4, 5, 57), grana = nuvole(n, 48, 2, 61);
    dipingi(g, n, (i) => {
      const m = (macchie[i] - 0.5) * 46 + (grana[i] - 0.5) * 22;
      return [232 + m, 220 + m, 206 + m];
    });
    const R = casuale(67);
    for (let k = 0; k < n * 1.4; k++) {
      g.fillStyle = R() > 0.4 ? "rgba(120, 104, 84, 0.24)" : "rgba(255, 248, 234, 0.24)";
      g.beginPath(); g.arc(R() * n, R() * n, 0.4 + R() * 1.1, 0, 7); g.fill();
    }
  });
}

/** Intonaco sabbia del piano attorno alla terrazza: quasi uniforme. */
export function texIntonaco(n) {
  return texCanvas(n, n, (g) => {
    const macchie = nuvole(n, 3, 5, 83), grana = nuvole(n, 64, 1, 89);
    dipingi(g, n, (i) => {
      const m = (macchie[i] - 0.5) * 20 + (grana[i] - 0.5) * 6;
      return [242 + m * 0.55, 233 + m * 0.55, 221 + m * 0.55];
    });
  });
}

/** Teak: la fibra corre lungo u. */
export function texLegno(n) {
  return texCanvas(n, n, (g) => {
    const R = casuale(97), larghe = nuvole(n, 4, 3, 101);
    const righe = Float32Array.from({ length: n }, () => (R() - 0.5) * 26);
    dipingi(g, n, (i, x, y) => {
      const m = (larghe[i] - 0.5) * 34 + righe[(y + Math.round((larghe[i] - 0.5) * 14) + n) % n];
      return [172 + m, 140 + m * 0.88, 108 + m * 0.76];
    });
  });
}

/** Trama del lino, in grigio: serve come rilievo per cuscini e tende. */
export function texLino(n) {
  return texCanvas(n, n, (g) => {
    const macchie = nuvole(n, 8, 3, 113), R = casuale(127);
    const tr = Float32Array.from({ length: n }, () => R() * 30), or = Float32Array.from({ length: n }, () => R() * 30);
    dipingi(g, n, (i, x, y) => {
      const v = 128 + ((x >> 1) + (y >> 1)) % 2 * 34 + tr[x] + or[y] + (macchie[i] - 0.5) * 60 - 40;
      return [v, v, v];
    });
  }, { srgb: false });
}

/** Un'ombra morbida di contatto a forma di rettangolo stondato, per l'arredo e i vasi. */
export function texContatto(n = 128) {
  return texCanvas(n, n, (g) => {
    const img = g.createImageData(n, n);
    for (let y = 0, i = 3; y < n; y++) {
      for (let x = 0; x < n; x++, i += 4) {
        /* Distanza dal bordo di un quadrato stondato che occupa i due terzi della texture. */
        const dx = Math.abs((x + 0.5) / n - 0.5) - 0.2, dy = Math.abs((y + 0.5) / n - 0.5) - 0.2;
        const d = Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0);
        const t = Math.min(1, Math.max(0, (0.29 - d) / 0.4));
        img.data[i] = 255 * t * t * (3 - 2 * t);
      }
    }
    g.putImageData(img, 0, 0);
  }, { ripeti: false });
}

/** Il filo di luce attorno a un posto (libero, occupato…): larg × prof sono in metri. */
export function texFilo(larg, prof) {
  const px = 72, w = Math.round(larg * px), h = Math.round(prof * px);
  return texCanvas(w, h, (g) => {
    const m = px * 0.2, r = px * 0.12;
    const forma = () => { g.beginPath(); g.roundRect(m, m, w - 2 * m, h - 2 * m, r); };
    /* Prima l'alone: tratti sempre più sottili e più pieni. */
    for (let k = 7; k >= 1; k--) { g.strokeStyle = "rgba(255,255,255,0.045)"; g.lineWidth = k * px * 0.052; forma(); g.stroke(); }
    g.strokeStyle = "rgba(255,255,255,1)"; g.lineWidth = px * 0.05; forma(); g.stroke();
  }, { ripeti: false });
}

/** La luce calda che una striscia LED getta a terra: piena sul bordo, poi sfuma. */
export function texLuce() {
  return texCanvas(8, 64, (g, l, a) => {
    const gr = g.createLinearGradient(0, 0, 0, a);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(0.35, "rgba(255,255,255,0.34)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, l, a);
  }, { ripeti: false });
}

/** Asciugamano steso: color crema con le righe bordeaux. */
export function texAsciugamano() {
  return texCanvas(64, 128, (g, l, a) => {
    g.fillStyle = "#f4efe6"; g.fillRect(0, 0, l, a);
    g.fillStyle = "#6f1a26";
    for (const y of [0.07, 0.12, 0.86, 0.91]) g.fillRect(0, y * a, l, a * 0.025);
  });
}
