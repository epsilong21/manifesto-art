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

const vec2 GROSOR = vec2(0.010, -0.015);

/** Cobertura (0–1) de la llave: frente más el canto que asoma por el grosor. */
float cobertura(vec2 p, float s) {
  float f = 1.0 - smoothstep(-0.002, 0.004, sdLlaveEsc(p, s));
  float c = 1.0 - smoothstep(-0.002, 0.004, sdLlaveEsc(p - GROSOR, s));
  return max(f, c);
}

/**
 * Metal escultórico: frente (cara con bisel redondeado), canto (el grosor visible
 * hacia abajo-derecha, más oscuro y mate) y veta de cepillado. Devuelve el color;
 * la cobertura se calcula aparte para componer las llaves por capas.
 */
vec3 sombrear(vec2 p, float s, vec3 base, vec3 brillo, float sel, float semilla) {
  float d = sdLlaveEsc(p, s);
  float dCanto = sdLlaveEsc(p - GROSOR, s);
  float enCanto = (1.0 - smoothstep(-0.002, 0.003, dCanto)) * smoothstep(-0.002, 0.003, d);

  // altura redondeada: bisel ancho y suave desde el contorno hacia dentro
  vec2 e = vec2(0.002, 0.0);
  vec2 g = vec2(sdLlaveEsc(p + e.xy, s) - sdLlaveEsc(p - e.xy, s), sdLlaveEsc(p + e.yx, s) - sdLlaveEsc(p - e.yx, s));
  float glen = length(g);
  vec2 gn = glen > 1e-6 ? g / glen : vec2(0.0);
  float prof = clamp(-d / 0.05, 0.0, 1.0);
  float pend = (1.0 - prof) * (1.0 - prof) * 1.6;
  vec3 n = normalize(vec3(-gn * pend, 1.0));

  vec3 luz = normalize(vec3(-0.55, 0.6, 0.62));
  float difusa = clamp(dot(n, luz), 0.0, 1.0);
  vec3 hv = normalize(luz + vec3(0.0, 0.0, 1.0));
  float espec = pow(max(dot(n, hv), 0.0), 38.0);

  // veta cepillada a lo largo del vástago y variación de material muy suave
  float cepillo = 0.5 + 0.5 * hash(vec2(floor(p.x * 520.0), semilla));
  float mancha = 0.5 + 0.5 * hash(floor(p * 38.0) + semilla);
  float veta = 1.0 - smoothstep(0.0, 0.1, abs(dot(p, normalize(vec2(0.6, 1.0))) - 0.08));

  float tono = 0.5 + 0.38 * difusa + 0.12 * veta;
  vec3 frente = mix(base, brillo, clamp(tono + sel * 0.18, 0.0, 1.0));
  frente *= 0.93 + 0.05 * cepillo + 0.04 * mancha;
  frente += brillo * espec * (0.2 + sel * 0.3);
  // el filo del bisel recoge luz solo por el lado de la fuente
  float filo = (1.0 - smoothstep(0.0, 0.016, -d)) * clamp(-dot(gn, luz.xy), 0.0, 1.0);
  frente += brillo * filo * 0.22;

  // canto: mate y más oscuro
  vec3 cantoCol = base * (0.34 + 0.12 * cepillo) + brillo * 0.04;
  return mix(frente, cantoCol, enCanto);
}

/** Sombra de contacto sobre el fondo: la silueta desplazada y difuminada. */
float sombraLlave(vec2 p, float s) {
  return 1.0 - smoothstep(-0.01, 0.07, sdLlaveEsc(p - vec2(0.03, -0.045), s));
}

void main() {
  // en escenas estrechas (móvil) todo se encoge para que quepan las dos llaves completas
  float zoom = min(1.0, (u_res.x / u_res.y) / 1.5);
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y / zoom;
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

  // sombras de contacto sobre el fondo, una por llave
  col *= 1.0 - 0.55 * sombraLlave(pO, ESC) - 0.55 * sombraLlave(pP, ESC);

  // la llave no seleccionada se atenúa un poco cuando la otra sí lo está
  float atenO = mix(1.0, 0.82, clamp(u_selPlata - u_selOro, 0.0, 1.0));
  float atenP = mix(1.0, 0.82, clamp(u_selOro - u_selPlata, 0.0, 1.0));

  // por capas, no aditivo: al cruzarse cada silueta conserva su metal.
  // La plata queda delante y proyecta su sombra sobre el oro.
  float cO = cobertura(pO, ESC);
  vec3 oro = sombrear(pO, ESC, vec3(0.42, 0.30, 0.10), vec3(0.95, 0.78, 0.42), u_selOro, 1.0) * atenO;
  col = mix(col, oro, cO);

  col *= 1.0 - 0.45 * u_converge * sombraLlave(pP, ESC) * cO;
  float cP = cobertura(pP, ESC);
  vec3 plata = sombrear(pP, ESC, vec3(0.28, 0.29, 0.31), vec3(0.84, 0.86, 0.90), u_selPlata, 7.0) * atenP;
  col = mix(col, plata, cP);

  // luz de revelación: un resplandor cálido y bajo al fondo, solemne, sin flash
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
