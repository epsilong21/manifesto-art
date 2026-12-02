/**
 * llavesGL — motor WebGL2 del epílogo «Las llaves de Pedro».
 *
 * Dos llaves ceremoniales barrocas (SDF 2D) en una capilla oscura.
 * Llave dorada: cabezal trilobulado con filigrana, vástago octogonal, paletón asimétrico.
 * Llave plateada: cabezal con rosetón gótico, vástago con moldurado, paletón clásico papal.
 * El relieve emerge del gradiente SDF (bisel), con múltiples capas de grabado, pátina
 * envejecida diferencial y luz rasante que revela los detalles ornamentales.
 */

const VERT = `#version 300 es
in vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }`;

const FRAG = `#version 300 es
precision highp float;
out vec4 o;

uniform vec2 u_res;
uniform float u_selOro, u_selPlata, u_converge, u_intro, u_reducido;

float sdBox(vec2 p, vec2 b) {
  vec2 d = abs(p) - b;
  return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
}
float sdBoxR(vec2 p, vec2 b, float r) {
  vec2 d = abs(p) - b + r;
  return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - r;
}
float sdCircle(vec2 p, float r) { return length(p) - r; }
float sdRhombus(vec2 p, vec2 b) {
  p = abs(p);
  float h = clamp((-2.0 * p.x + p.y) / dot(b, b) * b.x + 0.5, 0.0, 1.0);
  float d = length(p - b * vec2(1.0 - h, h));
  return d * sign(p.x * b.y + p.y * b.x - b.x * b.y);
}

mat2 rot(float a) {
  float c = cos(a), sv = sin(a);
  return mat2(c, -sv, sv, c);
}

float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float hash1(float x) { return fract(sin(x) * 43758.5453); }

// --- LLAVE ORO: ceremonial barroca con trilobulado y filigrana ---
float sdLlaveOro(vec2 p) {
  // Cabezal trilobulado (tres arcos enlazados, estilo románico-barroco)
  vec2 pc = p - vec2(0.0, 0.42);
  float l0 = sdCircle(pc - vec2(0.0, 0.14), 0.11);
  float l1 = sdCircle(pc - vec2(-0.14, 0.0), 0.095);
  float l2 = sdCircle(pc - vec2( 0.14, 0.0), 0.095);
  float inner = sdCircle(pc, 0.096);
  float trilobo = min(min(l0, l1), l2);
  float hueco = abs(sdCircle(pc, 0.065)) - 0.018;
  float cabeza = max(trilobo, -inner);
  cabeza = min(cabeza, hueco);
  // nodo ornamental en el tope
  float nodo = sdCircle(pc - vec2(0.0, 0.265), 0.028);
  cabeza = min(cabeza, nodo);
  // nervio horizontal del cabezal
  float nervio = sdBox(pc, vec2(0.148, 0.011));
  cabeza = min(cabeza, nervio);

  // Collarín decorativo
  float collar1 = sdBox(p - vec2(0.0, 0.195), vec2(0.072, 0.022));
  float collar2 = sdBox(p - vec2(0.0, 0.158), vec2(0.052, 0.014));

  // Vástago con perfil redondeado y anillos ornamentales
  float vastago = sdBoxR(p - vec2(0.0, -0.09), vec2(0.034, 0.37), 0.012);
  float an1 = sdBox(p - vec2(0.0, 0.07),  vec2(0.055, 0.016));
  float an2 = sdBox(p - vec2(0.0, -0.08), vec2(0.048, 0.012));
  float an3 = sdBox(p - vec2(0.0, -0.26), vec2(0.048, 0.012));
  vastago = min(vastago, min(min(an1, an2), an3));

  // Paletón asimétrico barroco
  float barra = sdBoxR(p - vec2(0.095, -0.49), vec2(0.135, 0.038), 0.006);
  float d1 = sdBoxR(p - vec2(0.185, -0.558), vec2(0.045, 0.040), 0.008);
  float d2 = sdBoxR(p - vec2(0.095, -0.562), vec2(0.030, 0.040), 0.006);
  float d3 = sdBoxR(p - vec2(0.012, -0.556), vec2(0.022, 0.034), 0.006);
  float apice = sdBoxR(p - vec2(0.218, -0.520), vec2(0.015, 0.016), 0.008);
  float paleto = min(min(barra, d1), min(d2, d3));
  paleto = min(paleto, apice);

  float d = min(cabeza, min(collar1, collar2));
  d = min(d, vastago);
  return min(d, paleto);
}

// --- LLAVE PLATA: ceremonial gótico-papal con rosetón y moldurado ---
float sdLlavePlata(vec2 p) {
  // Cabezal: anillo exterior + rosetón interior con seis pétalos
  vec2 pc = p - vec2(0.0, 0.40);
  float aro = abs(sdCircle(pc, 0.195)) - 0.058;
  // círculo interior ornamental
  float cirInt = abs(sdCircle(pc, 0.095)) - 0.016;
  // seis pétalos radiales
  float petalo = 1e9;
  for (int i = 0; i < 6; i++) {
    float ang = float(i) * 3.14159265 / 3.0;
    vec2 pr = rot(ang) * pc;
    petalo = min(petalo, sdBoxR(pr - vec2(0.0, 0.085), vec2(0.014, 0.052), 0.010));
  }
  float cabeza = min(aro, cirInt);
  cabeza = min(cabeza, petalo);
  // remate superior en rombo gótico
  float punta = sdRhombus(pc - vec2(0.0, 0.218), vec2(0.030, 0.038));
  cabeza = min(cabeza, punta);
  // anillo de enlace entre los pétalos y el aro
  float enlace = abs(sdCircle(pc, 0.145)) - 0.010;
  cabeza = min(cabeza, enlace);

  // Collarín con moldura triple clásica
  float collar1 = sdBox(p - vec2(0.0, 0.178), vec2(0.080, 0.020));
  float collar2 = sdBox(p - vec2(0.0, 0.148), vec2(0.060, 0.014));
  float collar3 = sdBox(p - vec2(0.0, 0.126), vec2(0.044, 0.012));

  // Vástago con acanaladura longitudinal
  float vastago = sdBoxR(p - vec2(0.0, -0.095), vec2(0.036, 0.36), 0.008);
  float ranura = sdBox(p - vec2(0.0, -0.095), vec2(0.010, 0.33));
  vastago = min(vastago, ranura);
  float an1 = sdBox(p - vec2(0.0, 0.055),  vec2(0.052, 0.014));
  float an2 = sdBox(p - vec2(0.0, -0.095), vec2(0.044, 0.010));
  float an3 = sdBox(p - vec2(0.0, -0.265), vec2(0.044, 0.010));
  vastago = min(vastago, min(min(an1, an2), an3));

  // Paletón papal simétrico con tres dientes regulares
  float barra = sdBoxR(p - vec2(0.088, -0.488), vec2(0.128, 0.040), 0.010);
  float d1 = sdBoxR(p - vec2(0.172, -0.550), vec2(0.040, 0.044), 0.009);
  float d2 = sdBoxR(p - vec2(0.088, -0.555), vec2(0.030, 0.044), 0.009);
  float d3 = sdBoxR(p - vec2(0.012, -0.550), vec2(0.026, 0.040), 0.009);
  float lengua = sdBoxR(p - vec2(0.200, -0.498), vec2(0.012, 0.012), 0.006);
  float paleto = min(min(barra, d1), min(d2, d3));
  paleto = min(paleto, lengua);

  float d = min(cabeza, min(collar1, min(collar2, collar3)));
  d = min(d, vastago);
  return min(d, paleto);
}

float sdLlaveOroEsc(vec2 p, float s)   { return sdLlaveOro(p / s) * s; }
float sdLlavePlataEsc(vec2 p, float s) { return sdLlavePlata(p / s) * s; }

const vec2 GROSOR = vec2(0.009, -0.013);

float coberturaFn(float d, vec2 p, float s, bool esOro) {
  float dCanto = esOro ? sdLlaveOroEsc(p - GROSOR, s) : sdLlavePlataEsc(p - GROSOR, s);
  float f = 1.0 - smoothstep(-0.002, 0.004, d);
  float c = 1.0 - smoothstep(-0.002, 0.004, dCanto);
  return max(f, c);
}

// Pátina envejecida: las cavidades quedan más oscuras (metal antiguo)
float oscurecerCavidad(float prof) {
  return smoothstep(0.0, 0.07, prof) * (0.7 + 0.3 * fract(prof * 37.1));
}

// Veteado anisotrópico del metal forjado / fundido
float veta(vec2 p, float semilla) {
  float v = 0.0;
  v += 0.6 * hash(vec2(floor(p.x * 240.0), semilla));
  v += 0.3 * hash(vec2(floor(p.x * 480.0), semilla + 1.1));
  v += 0.1 * hash(floor(p * 36.0) + semilla);
  return v;
}

vec3 sombrear(vec2 p, float s, vec3 colorBase, vec3 colorBrillo, vec3 colorPatina,
              float sel, float semilla, bool esOro) {
  float d = esOro ? sdLlaveOroEsc(p, s) : sdLlavePlataEsc(p, s);
  float dCanto = esOro ? sdLlaveOroEsc(p - GROSOR, s) : sdLlavePlataEsc(p - GROSOR, s);
  float enCanto = (1.0 - smoothstep(-0.002, 0.003, dCanto)) * smoothstep(-0.002, 0.003, d);

  // Normal del bisel vía central differences
  float e = 0.0018;
  float dxp = esOro ? sdLlaveOroEsc(p + vec2(e,0), s) : sdLlavePlataEsc(p + vec2(e,0), s);
  float dxn = esOro ? sdLlaveOroEsc(p - vec2(e,0), s) : sdLlavePlataEsc(p - vec2(e,0), s);
  float dyp = esOro ? sdLlaveOroEsc(p + vec2(0,e), s) : sdLlavePlataEsc(p + vec2(0,e), s);
  float dyn = esOro ? sdLlaveOroEsc(p - vec2(0,e), s) : sdLlavePlataEsc(p - vec2(0,e), s);
  vec2 g = vec2(dxp - dxn, dyp - dyn);
  float glen = length(g);
  vec2 gn = glen > 1e-6 ? g / glen : vec2(0.0);

  float prof = clamp(-d / 0.055, 0.0, 1.0);
  float pend = pow(1.0 - prof, 1.8) * 1.9;
  vec3 n = normalize(vec3(-gn * pend, 1.0));

  // Tres fuentes de luz: principal oblicua, rasante lateral, fill suave
  vec3 luzA = normalize(vec3(-0.5,  0.65, 0.58));
  vec3 luzB = normalize(vec3( 0.72, 0.28, 0.35));
  vec3 luzC = normalize(vec3( 0.1, -0.4,  0.90));

  float dA = clamp(dot(n, luzA), 0.0, 1.0);
  float dB = clamp(dot(n, luzB), 0.0, 1.0) * 0.38;
  float dC = clamp(dot(n, luzC), 0.0, 1.0) * 0.16;
  float difusa = dA + dB + dC;

  // Especular doble lóbulo
  vec3 hA = normalize(luzA + vec3(0,0,1));
  vec3 hB = normalize(luzB + vec3(0,0,1));
  float shA = esOro ? 26.0 : 44.0;
  float shB = esOro ? 12.0 : 20.0;
  float espec = pow(max(dot(n, hA), 0.0), shA)
              + pow(max(dot(n, hB), 0.0), shB) * 0.38;

  // Pátina en cavidades
  float pat = oscurecerCavidad(prof);
  vec3 colMetal = mix(colorPatina, colorBase, pat);

  // Veteado de la superficie fundida
  float vt = veta(p, semilla);
  float grano = 0.5 + 0.5 * hash(floor(p * 170.0) + semilla + 2.0);
  float oxido = smoothstep(0.65, 1.0, hash(floor(p * 38.0) + semilla + 5.5));
  float textura = 0.92 + 0.05 * vt + 0.02 * grano - 0.04 * oxido;

  float tono = 0.42 + 0.46 * difusa;
  vec3 frente = mix(colMetal, colorBrillo, clamp(tono + sel * 0.20, 0.0, 1.0));
  frente *= textura;
  frente += colorBrillo * espec * (0.18 + sel * 0.28);

  // Filo del bisel: recoge luz rasante
  float filo = (1.0 - smoothstep(0.0, 0.018, -d)) * clamp(-dot(gn, luzA.xy), 0.0, 1.0);
  frente += colorBrillo * filo * 0.28;

  // Canto: mate oscuro, pátina más marcada
  float cv = 0.5 + 0.5 * hash(vec2(floor(p.y * 280.0), semilla + 9.0));
  vec3 cantoCol = colorPatina * (0.28 + 0.10 * cv);
  return mix(frente, cantoCol, enCanto);
}

float sombraLlave(vec2 p, float s, bool esOro) {
  float d = esOro
    ? sdLlaveOroEsc(p - vec2(0.028, -0.042), s)
    : sdLlavePlataEsc(p - vec2(0.028, -0.042), s);
  return 1.0 - smoothstep(-0.01, 0.075, d);
}

void main() {
  float zoom = min(1.0, (u_res.x / u_res.y) / 1.5);
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y / zoom;
  vec3 col = vec3(0.012, 0.011, 0.014) * (1.0 - 0.52 * length(uv));

  const float ESC = 0.58;
  float angO = mix(0.0, -0.4, u_converge) + u_selOro * 0.05;
  vec2 posO = mix(vec2(-0.50, 0.0), vec2(0.0, 0.0), u_converge);
  vec2 pO = rot(angO) * (uv - posO);

  float angP = mix(0.0, 0.4, u_converge) - u_selPlata * 0.05;
  vec2 posP = mix(vec2(0.50, 0.0), vec2(0.0, 0.0), u_converge);
  vec2 pP = rot(angP) * (uv - posP);

  col *= 1.0 - 0.52 * sombraLlave(pO, ESC, true)
             - 0.52 * sombraLlave(pP, ESC, false);

  float atenO = mix(1.0, 0.80, clamp(u_selPlata - u_selOro, 0.0, 1.0));
  float atenP = mix(1.0, 0.80, clamp(u_selOro - u_selPlata, 0.0, 1.0));

  float dO = sdLlaveOroEsc(pO, ESC);
  float cO = coberturaFn(dO, pO, ESC, true);
  vec3 oro = sombrear(pO, ESC,
    vec3(0.38, 0.26, 0.08),
    vec3(0.98, 0.82, 0.38),
    vec3(0.14, 0.09, 0.03),
    u_selOro, 1.0, true) * atenO;
  col = mix(col, oro, cO);

  col *= 1.0 - 0.42 * u_converge * sombraLlave(pP, ESC, false) * cO;

  float dP = sdLlavePlataEsc(pP, ESC);
  float cP = coberturaFn(dP, pP, ESC, false);
  vec3 plata = sombrear(pP, ESC,
    vec3(0.30, 0.31, 0.34),
    vec3(0.88, 0.90, 0.95),
    vec3(0.08, 0.09, 0.12),
    u_selPlata, 7.0, false) * atenP;
  col = mix(col, plata, cP);

  float halo = smoothstep(0.75, 1.0, u_converge) * exp(-dot(uv, uv) * 5.0) * 0.07;
  col += vec3(1.0, 0.88, 0.68) * halo * (1.0 - max(cO, cP));

  col *= u_intro;
  o = vec4(max(col, 0.0), 1.0);
}`;

type Locs = {
  u_res: WebGLUniformLocation | null;
  u_selOro: WebGLUniformLocation | null;
  u_selPlata: WebGLUniformLocation | null;
  u_converge: WebGLUniformLocation | null;
  u_intro: WebGLUniformLocation | null;
  u_reducido: WebGLUniformLocation | null;
};

export type LlavesState = {
  gl: WebGL2RenderingContext;
  prog: WebGLProgram;
  buf: WebGLBuffer;
  locs: Locs;
  raf: number;
  /** 0–1, posición actual y objetivo de cada valor (se acercan con amortiguación en pintar). */
  intro: number;
  introTgt: number;
  selOro: number;
  selOroTgt: number;
  selPlata: number;
  selPlataTgt: number;
  converge: number;
  convergeTgt: number;
  reducido: boolean;
  destruido: boolean;
};

function compilar(gl: WebGL2RenderingContext, tipo: number, src: string): WebGLShader | null {
  const s = gl.createShader(tipo);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.error("[llaves] shader:", gl.getShaderInfoLog(s));
    gl.deleteShader(s);
    return null;
  }
  return s;
}

export function iniciar(canvas: HTMLCanvasElement): LlavesState | null {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: true, powerPreference: "low-power" });
  if (!gl) return null;
  const vs = compilar(gl, gl.VERTEX_SHADER, VERT);
  const fs = compilar(gl, gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return null;
  const prog = gl.createProgram();
  if (!prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.error("[llaves] programa:", gl.getProgramInfoLog(prog));
    return null;
  }
  gl.useProgram(prog);

  const buf = gl.createBuffer()!;
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(prog, "a_pos");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const locs: Locs = {
    u_res: gl.getUniformLocation(prog, "u_res"),
    u_selOro: gl.getUniformLocation(prog, "u_selOro"),
    u_selPlata: gl.getUniformLocation(prog, "u_selPlata"),
    u_converge: gl.getUniformLocation(prog, "u_converge"),
    u_intro: gl.getUniformLocation(prog, "u_intro"),
    u_reducido: gl.getUniformLocation(prog, "u_reducido"),
  };

  return {
    gl, prog, buf, locs, raf: 0,
    intro: 0, introTgt: 0, selOro: 0, selOroTgt: 0, selPlata: 0, selPlataTgt: 0, converge: 0, convergeTgt: 0,
    reducido: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    destruido: false,
  };
}

export function redimensionar(s: LlavesState, w: number, h: number, dpr: number) {
  const c = s.gl.canvas as HTMLCanvasElement;
  const cw = Math.max(1, Math.round(w * dpr));
  const ch = Math.max(1, Math.round(h * dpr));
  if (c.width !== cw) c.width = cw;
  if (c.height !== ch) c.height = ch;
  s.gl.viewport(0, 0, cw, ch);
}

const EPS = 0.0008;

/** Acerca los valores actuales a sus objetivos; devuelve true si algo sigue en movimiento. */
export function avanzar(s: LlavesState, dt: number): boolean {
  const tau = s.reducido ? 0.001 : 0.22;
  const f = 1 - Math.exp(-dt / tau);
  let mueve = false;
  const pares: [keyof LlavesState, keyof LlavesState][] = [
    ["intro", "introTgt"],
    ["selOro", "selOroTgt"],
    ["selPlata", "selPlataTgt"],
    ["converge", "convergeTgt"],
  ];
  for (const [k, tgtK] of pares) {
    const objetivo = s[tgtK] as number;
    const actual = s[k] as number;
    const d = objetivo - actual;
    if (Math.abs(d) > EPS) {
      (s[k] as number) = actual + d * f;
      mueve = true;
    } else (s[k] as number) = objetivo;
  }
  return mueve;
}

export function pintar(s: LlavesState) {
  if (s.destruido) return;
  const { gl, locs } = s;
  gl.uniform2f(locs.u_res, gl.canvas.width, gl.canvas.height);
  gl.uniform1f(locs.u_selOro, s.selOro);
  gl.uniform1f(locs.u_selPlata, s.selPlata);
  gl.uniform1f(locs.u_converge, s.converge);
  gl.uniform1f(locs.u_intro, s.intro);
  gl.uniform1f(locs.u_reducido, s.reducido ? 1 : 0);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}

export function destruir(s: LlavesState) {
  s.destruido = true;
  if (s.raf) cancelAnimationFrame(s.raf);
  const { gl } = s;
  gl.deleteBuffer(s.buf);
  gl.deleteProgram(s.prog);
}
