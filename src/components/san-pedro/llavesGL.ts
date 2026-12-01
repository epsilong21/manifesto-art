/**
 * llavesGL — motor WebGL2 del epílogo «Las llaves de Pedro».
 *
 * Dos siluetas (SDF 2D) en una capilla oscura: una llave dorada y una plateada,
 * separadas al descubrirlas y cruzadas en aspa al converger (la disposición del
 * escudo de la Santa Sede). Sin texturas ni mapa de alturas: el relieve sale del
 * gradiente de la propia SDF cerca del contorno (bisel), con una veta diagonal
 * fija (metal cepillado) y una sombra de contacto por llave.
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
float sdCircle(vec2 p, float r) { return length(p) - r; }

/**
 * Silueta de una llave: aro (bow), vástago, collarín y dos dientes del
 * paletón, centrada en (0,0). Alto total 1,32 unidades propias.
 */
float sdLlave(vec2 p) {
  float aro = abs(sdCircle(p - vec2(0.0, 0.385), 0.21)) - 0.065;
  float vastago = sdBox(p - vec2(0.0, -0.115), vec2(0.042, 0.40));
  float collar = sdBox(p - vec2(0.0, 0.135), vec2(0.078, 0.032));
  float barra = sdBox(p - vec2(0.085, -0.545), vec2(0.125, 0.045));
  float d1 = sdBox(p - vec2(0.16, -0.615), vec2(0.04, 0.045));
  float d2 = sdBox(p - vec2(0.02, -0.615), vec2(0.032, 0.045));
  float d = min(aro, vastago);
  d = min(d, collar);
  d = min(d, barra);
  d = min(d, d1);
  return min(d, d2);
}

/** La misma silueta a escala s (para caber con margen en el visor). */
float sdLlaveEsc(vec2 p, float s) { return sdLlave(p / s) * s; }

mat2 rot(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, -s, s, c);
}

float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec3 sombrear(vec2 p, float s, vec3 base, vec3 brillo, float sel) {
  float d = sdLlaveEsc(p, s);
  float masa = 1.0 - smoothstep(0.0, 0.006, d);
  if (masa <= 0.0) return vec3(0.0);

  // bisel: normal perturbada solo en una banda angosta junto al contorno
  vec2 e = vec2(0.0015, 0.0);
  vec2 g = vec2(sdLlaveEsc(p + e.xy, s) - sdLlaveEsc(p - e.xy, s), sdLlaveEsc(p + e.yx, s) - sdLlaveEsc(p - e.yx, s));
  float glen = length(g);
  vec2 gn = glen > 1e-6 ? g / glen : vec2(0.0);
  float banda = smoothstep(0.0, 0.09, -d) * (1.0 - smoothstep(0.0, 0.02, -d));
  vec3 n = normalize(vec3(gn * banda * 1.4, 1.0));

  vec3 luz = normalize(vec3(-0.5, 0.65, 0.7));
  float difusa = max(dot(n, luz), 0.0);
  vec3 refl = reflect(-luz, n);
  float espec = pow(max(dot(refl, vec3(0.0, 0.0, 1.0)), 0.0), 24.0);

  // veta diagonal fija (metal cepillado), no animada
  float veta = dot(p, normalize(vec2(0.6, 1.0)));
  float brilloVeta = (1.0 - smoothstep(0.0, 0.08, abs(veta - 0.08))) * 0.5;

  float desgaste = 0.92 + 0.08 * hash(floor(p * 220.0));

  vec3 col = mix(base, brillo, clamp(difusa * 0.6 + brilloVeta + sel * 0.35, 0.0, 1.0));
  col += brillo * espec * (0.5 + sel * 0.8);
  col *= desgaste;

  float rim = 1.0 - smoothstep(0.0, 0.022, abs(d));
  col += brillo * rim * 0.18;

  return col * masa;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  vec3 col = vec3(0.012, 0.011, 0.014) * (1.0 - 0.5 * length(uv));

  // separadas y rectas al descubrirlas; cruzadas (aspa) al converger;
  // una inclinación leve y sostenida responde a la selección (reacción espacial suave)
  const float ESC = 0.6;
  float angO = mix(0.0, -0.4, u_converge) + u_selOro * 0.05;
  vec2 posO = mix(vec2(-0.52, 0.0), vec2(0.0, 0.0), u_converge);
  vec2 pO = rot(angO) * (uv - posO);

  float angP = mix(0.0, 0.4, u_converge) - u_selPlata * 0.05;
  vec2 posP = mix(vec2(0.52, 0.0), vec2(0.0, 0.0), u_converge);
  vec2 pP = rot(angP) * (uv - posP);

  vec2 dO = uv - posO - vec2(0.0, -0.46);
  vec2 dP = uv - posP - vec2(0.0, -0.46);
  float sO = exp(-dot(dO, dO) * 16.0) * 0.18;
  float sP = exp(-dot(dP, dP) * 16.0) * 0.18;
  col -= vec3(sO + sP);

  vec3 oro = sombrear(pO, ESC, vec3(0.42, 0.30, 0.10), vec3(0.95, 0.78, 0.42), u_selOro);
  vec3 plata = sombrear(pP, ESC, vec3(0.28, 0.29, 0.31), vec3(0.88, 0.90, 0.95), u_selPlata);

  // la llave no seleccionada se atenúa un poco cuando la otra sí lo está
  float atenO = mix(1.0, 0.82, clamp(u_selPlata - u_selOro, 0.0, 1.0));
  float atenP = mix(1.0, 0.82, clamp(u_selOro - u_selPlata, 0.0, 1.0));
  col += oro * atenO + plata * atenP;

  // destello suave al converger (sin bloom agresivo)
  float flare = smoothstep(0.75, 1.0, u_converge) * exp(-dot(uv, uv) * 6.0) * 0.35;
  col += vec3(1.0, 0.92, 0.78) * flare;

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
