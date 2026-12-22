/* =============================================================================
   Piscina: i materiali speciali della scena 3D. L'acqua (fondo con la rete di
   luce e superficie che riflette), il cielo al tramonto con le nuvole, e il
   riflesso vero della terrazza nell'acqua e sulla pietra lucida.
   ============================================================================= */
import * as THREE from "../vendor/three.min.js";

const { Vector3, Vector4, Matrix4, Plane } = THREE;

const VERTICE = /* glsl */`
  varying vec3 vW;
  varying vec3 vN;
  varying vec4 vR;
  uniform mat4 uMatRifl;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vW = w.xyz;
    vN = normalize(mat3(modelMatrix) * normal);
    vR = uMatRifl * w;
    gl_Position = projectionMatrix * viewMatrix * w;
  }`;

/* La rete di luce sul fondo: i bordi fra celle irregolari che si muovono piano. */
const RETE = /* glsl */`
  vec2 caso(vec2 p) {
    p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
    return fract(sin(p) * 43758.5453);
  }
  float bordi(vec2 p, float t) {
    p += 0.24 * vec2(sin(p.y * 1.9 + t * 0.62), cos(p.x * 1.6 - t * 0.5)) + 0.1 * vec2(sin(p.y * 4.3 - t * 0.8), cos(p.x * 3.9 + t * 0.7));
    vec2 n = floor(p), f = fract(p);
    float a = 8.0, b = 8.0;
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j));
      vec2 o = 0.5 + 0.42 * sin(t * 0.5 + 6.2831 * caso(n + g));
      float d = length(g + o - f);
      if (d < a) { b = a; a = d; } else if (d < b) b = d;
    }
    return b - a;
  }
  float nebbia(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = caso(i).x, b = caso(i + vec2(1.0, 0.0)).x, c = caso(i + vec2(0.0, 1.0)).x, d = caso(i + vec2(1.0, 1.0)).x;
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }
`;

/** Pareti, fondo e gradini della vasca. */
export function materialeVasca(u) {
  return new THREE.ShaderMaterial({
    uniforms: u,
    vertexShader: VERTICE,
    fragmentShader: /* glsl */`
      uniform float uT, uLuce, uNotte;
      uniform vec3 uFondo, uChiaro, uRete;
      varying vec3 vW;
      varying vec3 vN;
      varying vec4 vR;
      ${RETE}
      void main() {
        bool fondo = abs(vN.y) > 0.5;
        vec2 p = fondo ? vW.xz : vec2(vW.x + vW.z, vW.y * 1.3);
        float prof = clamp(-vW.y / 1.4, 0.0, 1.0);
        float macchie = nebbia(p * 0.55 + uT * 0.03) * 0.6 + nebbia(p * 1.7 - uT * 0.05) * 0.4;
        vec3 col = mix(uChiaro, uFondo, 0.35 + 0.65 * prof);
        col *= (0.8 + 0.42 * macchie) * (0.8 + 0.42 * nebbia(p * 0.24 + 5.0 - uT * 0.012));
        /* Due reti sovrapposte: una larga e nitida, una fine e appena visibile. */
        float larga = bordi(p * vec2(1.12, 1.72), uT);
        float fine = bordi(p * vec2(2.3, 3.5) + 7.3, uT * 1.25);
        float viva = smoothstep(0.25, 0.75, macchie);
        float rete = pow(1.0 - smoothstep(0.0, 0.09 + 0.09 * viva, larga), 1.7) * (0.2 + 0.66 * viva)
                   + pow(1.0 - smoothstep(0.0, 0.34, larga), 2.0) * 0.1
                   + pow(1.0 - smoothstep(0.0, 0.16, fine), 2.0) * 0.2 * viva;
        /* Guardando di taglio comandano i riflessi: la rete si attenua. */
        rete *= mix(0.3, 1.0, smoothstep(0.08, 0.62, normalize(cameraPosition - vW).y));
        col += uRete * rete * (fondo ? 0.8 : 0.36) * uLuce;
        col *= 0.16 + 0.9 * uLuce;
        /* Di notte i fari sommersi scaldano appena il turchese. */
        col += uNotte * vec3(0.022, 0.13, 0.15) * (0.5 + 0.5 * macchie) + uNotte * vec3(0.3, 0.5, 0.48) * rete * 0.22;
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}

/** La superficie: trasparente guardando in giù, a specchio guardando lontano. */
export function materialeAcqua(u) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: u,
    vertexShader: VERTICE,
    fragmentShader: /* glsl */`
      uniform float uT, uLuce, uNotte, uForzaRifl;
      uniform vec3 uSole, uColSole, uCielo, uOrizzonte, uAcqua;
      uniform sampler2D tRifl;
      varying vec3 vW;
      varying vec3 vN;
      varying vec4 vR;
      vec2 onda(vec2 p, vec2 d, float f, float v, float a) { return d * f * a * cos(dot(p, d) * f + uT * v); }
      void main() {
        vec2 p = vW.xz;
        vec2 g = onda(p, normalize(vec2(1.0, 0.35)), 1.7, 1.1, 0.016)
               + onda(p, normalize(vec2(-0.45, 1.0)), 2.6, 1.4, 0.013)
               + onda(p + 1.3 * sin(p.yx * 0.7), normalize(vec2(0.7, -0.8)), 4.7, 2.0, 0.0085)
               + onda(p + 0.4 * sin(p.yx * 0.9), normalize(vec2(-1.0, -0.25)), 8.3, 2.8, 0.0034)
               + onda(p, normalize(vec2(0.2, 1.0)), 12.1, 3.7, 0.0018);
        vec3 v = cameraPosition - vW;
        float dist = length(v);
        v /= dist;
        /* Lontano le onde si appiattiscono: niente sfarfallio. */
        g *= mix(1.0, 0.45, smoothstep(6.0, 34.0, dist));
        vec3 n = normalize(vec3(-g.x, 1.0, -g.y));
        float cv = max(dot(n, v), 0.0);
        float fres = 0.03 + 0.97 * pow(1.0 - cv, 3.4);
        vec3 r = reflect(-v, n);
        r.y = abs(r.y);
        vec3 cielo = mix(uOrizzonte, uCielo, smoothstep(0.0, 0.6, r.y));
        vec2 uv = vR.xy / vR.w + g * vec2(0.3, 0.85) * mix(0.4, 1.0, smoothstep(0.5, 9.0, dist)) * mix(1.0, 0.5, smoothstep(9.0, 26.0, dist));
        vec3 specchio = texture2D(tRifl, clamp(uv, 0.002, 0.998)).rgb;
        vec3 rifl = mix(cielo, specchio, uForzaRifl);
        float su = step(0.0, uSole.y);
        float spec = pow(max(dot(r, uSole), 0.0), 320.0) * 3.0 * su;
        float velo = pow(max(dot(r, uSole), 0.0), 24.0) * 0.18 * su;
        vec3 col = mix(uAcqua * (0.25 + 0.75 * uLuce), rifl, clamp(fres, 0.0, 0.78)) + uColSole * (spec + velo);
        col += uNotte * vec3(0.012, 0.075, 0.085) * (1.0 - fres);
        float alpha = clamp(0.2 + fres * 0.8 + spec, 0.0, 0.97);
        gl_FragColor = vec4(col, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}

/** Il cielo: azzurro polvere in alto, pesca all'orizzonte, velature di nuvole, stelle di notte. */
export function materialeCielo(u) {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: u,
    vertexShader: /* glsl */`
      varying vec3 vD;
      void main() {
        vD = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uCielo, uOrizzonte, uSole, uColSole, uNuvole;
      uniform float uNotte, uT;
      varying vec3 vD;
      float hash(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 45.164))) * 43758.5453); }
      float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float ru(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y);
      }
      float fbm(vec2 p) {
        float s = 0.0, a = 0.5;
        for (int k = 0; k < 5; k++) { s += ru(p) * a; p = mat2(1.6, 1.2, -1.2, 1.6) * p; a *= 0.5; }
        return s;
      }
      void main() {
        vec3 d = normalize(vD);
        float h = max(d.y, 0.0);
        vec3 col = mix(uOrizzonte, uCielo, smoothstep(0.0, 0.62, pow(h, 0.82)));
        float s = max(dot(d, uSole), 0.0);
        float vis = smoothstep(-0.12, 0.05, uSole.y);
        /* Il chiarore attorno al sole, più largo vicino all'orizzonte. */
        col += uColSole * pow(s, 5.0) * 0.2 * vis * (1.0 - h * 0.7);
        if (d.y > 0.0) {
          vec2 q = d.xz / (h + 0.14);
          float n = fbm(q * vec2(0.85, 1.25) + vec2(uT * 0.004, 3.7));
          float f = fbm(q * vec2(2.2, 3.4) + 11.0 + uT * 0.006);
          float nube = smoothstep(0.47, 0.8, n * 0.76 + f * 0.27) * smoothstep(0.015, 0.16, h) * (1.0 - smoothstep(0.55, 0.95, h) * 0.6);
          vec3 tinta = mix(uNuvole, uColSole, 0.25 * pow(s, 3.0) * vis);
          col = mix(col, tinta, nube * 0.8 * (1.0 - uNotte * 0.75));
          col += uColSole * (pow(s, 1500.0) * 7.0 + pow(s, 60.0) * 0.22) * vis;
          if (uNotte > 0.01 && h > 0.06) col += vec3(step(0.9988, hash(floor(d * 520.0)))) * uNotte * 0.8 * (1.0 - nube);
        }
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}

/** Il piano di sabbia attorno alla terrazza: lontano si scioglie nel colore dell'orizzonte. */
export function sfumaNellOrizzonte(mat, uOrizzonte, r0, r1) {
  mat.onBeforeCompile = (s) => {
    s.uniforms.uOrizzonte = uOrizzonte;
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec2 vPiano;")
      .replace("#include <project_vertex>", "#include <project_vertex>\nvPiano = (modelMatrix * vec4(transformed, 1.0)).xz;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec2 vPiano;\nuniform vec3 uOrizzonte;")
      .replace("#include <opaque_fragment>", `outgoingLight = mix(outgoingLight, uOrizzonte, smoothstep(${r0.toFixed(1)}, ${r1.toFixed(1)}, length(vPiano)));\n#include <opaque_fragment>`);
  };
  return mat;
}

/** La pietra lucida: sopra al materiale normale, un velo del riflesso (sfocato con la distanza dall'oggetto). */
export function lucida(mat, u, forza) {
  mat.customProgramCacheKey = () => "lucida" + forza;
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uMatRifl: u.uMatRifl, tRifl: u.tRifl, uForzaRifl: u.uForzaRifl });
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec4 vRifl;\nuniform mat4 uMatRifl;")
      .replace("#include <project_vertex>", "#include <project_vertex>\nvRifl = uMatRifl * modelMatrix * vec4(transformed, 1.0);");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec4 vRifl;\nuniform sampler2D tRifl;\nuniform float uForzaRifl;")
      .replace("#include <opaque_fragment>", /* glsl */`
        if (uForzaRifl > 0.0) {
          vec2 uvR = vRifl.xy / vRifl.w;
          vec3 somma = vec3(0.0);
          for (int k = 0; k < 7; k++) {
            float a = float(k) * 2.4, q = 0.0021 * float(k);
            somma += texture2D(tRifl, clamp(uvR + vec2(cos(a) * q, sin(a) * q * 2.2), 0.002, 0.998)).rgb;
          }
          float cosV = clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0);
          float frR = (0.05 + 0.95 * pow(1.0 - cosV, 4.0)) * ${forza.toFixed(2)} * uForzaRifl;
          outgoingLight = mix(outgoingLight, somma / 7.0, frR);
        }
        #include <opaque_fragment>`);
  };
  return mat;
}

/**
 * Il riflesso piano: la stessa scena vista da sotto l'acqua, in una texture.
 * È la tecnica di Reflector di three.js, qui ridotta a un piano orizzontale.
 */
export class Riflesso {
  constructor(renderer, y, u) {
    this.r = renderer;
    this.y = y;
    this.u = u;
    this.cam = new THREE.PerspectiveCamera();
    this.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 0 });
    u.tRifl.value = this.rt.texture;
  }
  misura(l, a) { this.rt.setSize(Math.max(4, Math.round(l)), Math.max(4, Math.round(a))); }
  /** nascosti: gli oggetti sotto o sul piano, che coprirebbero la vista da sotto. */
  disegna(scena, camera, nascosti) {
    const cam = this.cam, y = this.y;
    camera.updateMatrixWorld();
    const pos = new Vector3().setFromMatrixPosition(camera.matrixWorld);
    if (pos.y <= y) return;
    const m = new Matrix4().extractRotation(camera.matrixWorld);
    const guarda = new Vector3(0, 0, -1).applyMatrix4(m).add(pos);
    const su = new Vector3(0, 1, 0).applyMatrix4(m);
    cam.position.set(pos.x, 2 * y - pos.y, pos.z);
    cam.up.set(su.x, -su.y, su.z);
    cam.lookAt(guarda.x, 2 * y - guarda.y, guarda.z);
    cam.near = camera.near; cam.far = camera.far;
    cam.updateMatrixWorld();
    cam.projectionMatrix.copy(camera.projectionMatrix);
    this.u.uMatRifl.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1)
      .multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
    /* Il piano di taglio coincide con l'acqua: ciò che sta sotto non si riflette. */
    const piano = new Plane().setFromNormalAndCoplanarPoint(new Vector3(0, 1, 0), new Vector3(0, y + 0.02, 0)).applyMatrix4(cam.matrixWorldInverse);
    const c = new Vector4(piano.normal.x, piano.normal.y, piano.normal.z, piano.constant);
    const e = cam.projectionMatrix.elements;
    const q = new Vector4((Math.sign(c.x) + e[8]) / e[0], (Math.sign(c.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]);
    c.multiplyScalar(2 / c.dot(q));
    e[2] = c.x; e[6] = c.y; e[10] = c.z + 1; e[14] = c.w;

    const visti = nascosti.map((o) => o.visible);
    nascosti.forEach((o) => { o.visible = false; });
    const prima = this.r.getRenderTarget(), ombre = this.r.shadowMap.needsUpdate, auto = this.r.shadowMap.autoUpdate;
    this.r.shadowMap.autoUpdate = false; this.r.shadowMap.needsUpdate = false;
    this.r.setRenderTarget(this.rt);
    this.r.clear();
    this.r.render(scena, cam);
    this.r.setRenderTarget(prima);
    this.r.shadowMap.autoUpdate = auto; this.r.shadowMap.needsUpdate = ombre;
    nascosti.forEach((o, i) => { o.visible = visti[i]; });
  }
  butta() { this.rt.dispose(); }
}
