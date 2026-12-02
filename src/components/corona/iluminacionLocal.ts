/**
 * Motor de iluminación localizada — Acto II «La mirada revela».
 *
 * Composición gráfica mediante Canvas 2D con máscaras independientes
 * ancladas a las coordenadas originales de la pintura de Guido Reni.
 * Coordenadas: porcentaje del ancho/alto de la pintura (0–100).
 *
 * Recurso interpretativo de MANIFESTO — no altera la reproducción original.
 */

/* ── Regiones de la pintura (% del lienzo) ───────────────── */

type Elipse = { cx: number; cy: number; rx: number; ry: number };

const CABEZA: Elipse = { cx: 41, cy: 42, rx: 14, ry: 18 };
const HALO: Elipse   = { cx: 42, cy: 34, rx: 25, ry: 22 };
const CORONA: Elipse = { cx: 42, cy: 24, rx: 16, ry:  9 };

/* ── Helpers ──────────────────────────────────────────────── */

function pct(v: number, dim: number): number { return v * dim * 0.01; }

function ease(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function phase(t: number, s: number, e: number): number {
  if (t <= s) return 0;
  if (t >= e) return 1;
  return ease((t - s) / (e - s));
}

function lerp(a: number, b: number, t: number): number { return a + (b - a) * t; }

/** Canvas auxiliar 2D limpio — mismo tamaño que el principal. */
function aux(w: number, h: number): CanvasRenderingContext2D {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  return cv.getContext("2d")!;
}

/**
 * Aplica una máscara de difuminado radial mediante destination-in.
 * cx/cy/r en píxeles; stops: array de [0–1, alpha 0–1].
 */
function maskRadial(
  octx: CanvasRenderingContext2D,
  cx: number, cy: number,
  rInner: number, rOuter: number,
  stops: [number, number][],
  w: number, h: number,
) {
  const prev = octx.globalCompositeOperation;
  octx.globalCompositeOperation = "destination-in";
  const m = octx.createRadialGradient(cx, cy, rInner, cx, cy, rOuter);
  for (const [pos, a] of stops) {
    m.addColorStop(pos, `rgba(0,0,0,${a})`);
  }
  octx.fillStyle = m;
  octx.fillRect(0, 0, w, h);
  octx.globalCompositeOperation = prev;
}

/* ── D01 — La luz que modela ─────────────────────────────── */
/*
 * Halo detrás de la cabeza: degradado «donut» — transparente en el
 * interior del rostro, opaco en el anillo del halo, transparente fuera.
 * Sin ctx.clip(), sin bordes duros.
 */
function dibujarD01(ctx: CanvasRenderingContext2D, w: number, h: number, p: number) {
  const halo = phase(p, 0.0, 0.65);
  const exp  = phase(p, 0.4, 1.0);

  if (halo > 0) {
    const cx = pct(HALO.cx, w), cy = pct(HALO.cy, h);
    const rInner = pct(CABEZA.rx * 0.75, w);           // núcleo del rostro → transparente
    const rOuter = pct(HALO.rx, w) * lerp(0.5, 1.3, halo);

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.globalAlpha = halo * 0.22;
    const g = ctx.createRadialGradient(cx, cy, rInner, cx, cy, rOuter);
    g.addColorStop(0,    "transparent");
    g.addColorStop(0.12, "rgba(210,165,95,0.55)");
    g.addColorStop(0.35, "rgba(195,145,70,0.40)");
    g.addColorStop(0.65, "rgba(170,120,45,0.14)");
    g.addColorStop(0.88, "rgba(145,100,30,0.04)");
    g.addColorStop(1,    "transparent");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  if (exp > 0) {
    const cx = pct(HALO.cx, w), cy = pct(HALO.cy, h);
    const rInner = pct(CABEZA.rx * 0.85, w);
    const rOuter = pct(HALO.rx, w) * lerp(1.3, 2.6, exp);

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.globalAlpha = exp * 0.07;
    const g2 = ctx.createRadialGradient(cx, cy, rInner, cx, cy, rOuter);
    g2.addColorStop(0,    "transparent");
    g2.addColorStop(0.08, "rgba(185,135,65,0.28)");
    g2.addColorStop(0.4,  "rgba(160,110,40,0.10)");
    g2.addColorStop(0.75, "rgba(135,90,25,0.03)");
    g2.addColorStop(1,    "transparent");
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
}

/* ── D02 — La corona sin sangre ──────────────────────────── */
/*
 * Reflejo de luz rasante sobre las ramas y espinas.
 * Canvas auxiliar + destination-in para máscara difuminada —
 * sin elipse dura, sin circunferencia visible.
 */
function dibujarD02(ctx: CanvasRenderingContext2D, w: number, h: number, p: number) {
  const sweep  = phase(p, 0.0, 0.70);
  const settle = phase(p, 0.5, 1.0);

  const cx = pct(CORONA.cx, w), cy = pct(CORONA.cy, h);
  const maskR = pct(CORONA.rx + 14, w);       // radio de la máscara — más allá de la corona

  if (sweep > 0) {
    const octx = aux(w, h);
    const sweepX = lerp(pct(CORONA.cx - CORONA.rx - 3, w), pct(CORONA.cx + CORONA.rx + 3, w), sweep);
    const beamW = pct(10, w);
    const gs = octx.createLinearGradient(sweepX - beamW, 0, sweepX + beamW, 0);
    gs.addColorStop(0,    "transparent");
    gs.addColorStop(0.3,  "rgba(200,155,75,0.55)");
    gs.addColorStop(0.5,  "rgba(210,165,85,0.70)");
    gs.addColorStop(0.7,  "rgba(200,155,75,0.55)");
    gs.addColorStop(1,    "transparent");
    octx.fillStyle = gs;
    octx.fillRect(0, 0, w, h);

    maskRadial(octx, cx, cy, 0, maskR, [
      [0.0, 1], [0.45, 1], [0.65, 0.75], [0.82, 0.25], [1.0, 0],
    ], w, h);

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.globalAlpha = 0.20 * Math.sin(sweep * Math.PI);
    ctx.drawImage(octx.canvas, 0, 0);
    ctx.restore();
  }

  if (settle > 0) {
    const octx = aux(w, h);
    const gDir = octx.createLinearGradient(
      pct(CORONA.cx - CORONA.rx, w), pct(CORONA.cy - CORONA.ry - 2, h),
      pct(CORONA.cx + CORONA.rx * 0.5, w), pct(CORONA.cy + CORONA.ry + 2, h),
    );
    gDir.addColorStop(0,    "transparent");
    gDir.addColorStop(0.18, "rgba(205,160,80,0.60)");
    gDir.addColorStop(0.52, "rgba(185,140,60,0.35)");
    gDir.addColorStop(0.82, "rgba(160,115,40,0.12)");
    gDir.addColorStop(1,    "transparent");
    octx.fillStyle = gDir;
    octx.fillRect(0, 0, w, h);

    maskRadial(octx, cx, cy, 0, maskR, [
      [0.0, 1], [0.45, 1], [0.65, 0.75], [0.82, 0.25], [1.0, 0],
    ], w, h);

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.globalAlpha = settle * 0.16;
    ctx.drawImage(octx.canvas, 0, 0);
    ctx.restore();
  }
}

/* ── D03a — La caña ──────────────────────────────────────── */
/*
 * Luz que revela la caña: máscara elíptica estrecha (ancho~6 %, alto~24 %)
 * aplicada mediante destination-in — sin polígono duro.
 * Centro aproximado de la caña: (79 %, 63 %).
 */
function dibujarD03a(ctx: CanvasRenderingContext2D, w: number, h: number, p: number) {
  const sweep  = phase(p, 0.0, 0.65);
  const settle = phase(p, 0.5, 1.0);

  /* Centro y radios de la máscara de la caña */
  const cxCana = pct(79, w), cyCana = pct(63, h);
  const rxMask = pct(7, w);     // estrecha en X
  const ryMask = pct(24, h);    // alta en Y

  /** Aplica máscara elíptica difuminada mediante escala + radial. */
  function maskEliptica(octx: CanvasRenderingContext2D) {
    const rMax = Math.max(rxMask, ryMask) + pct(5, w);
    octx.save();
    // Deformar el contexto para convertir un círculo en elipse
    octx.translate(cxCana, cyCana);
    octx.scale(rxMask / ryMask, 1);
    octx.translate(-cxCana * (rxMask / ryMask), -cyCana);

    octx.globalCompositeOperation = "destination-in";
    const m = octx.createRadialGradient(
      cxCana * (rxMask / ryMask), cyCana, 0,
      cxCana * (rxMask / ryMask), cyCana, rMax,
    );
    m.addColorStop(0,    "rgba(0,0,0,1)");
    m.addColorStop(0.42, "rgba(0,0,0,1)");
    m.addColorStop(0.65, "rgba(0,0,0,0.70)");
    m.addColorStop(0.84, "rgba(0,0,0,0.20)");
    m.addColorStop(1,    "rgba(0,0,0,0)");
    octx.fillStyle = m;
    octx.fillRect(0, 0, w * (ryMask / rxMask) + pct(100, w), h + pct(100, h));
    octx.restore();
  }

  if (sweep > 0) {
    const octx = aux(w, h);
    const sweepY = lerp(pct(38, h), pct(90, h), sweep);
    const beamH  = pct(16, h);
    const gs = octx.createLinearGradient(0, sweepY - beamH, 0, sweepY + beamH);
    gs.addColorStop(0,    "transparent");
    gs.addColorStop(0.35, "rgba(195,150,70,0.45)");
    gs.addColorStop(0.5,  "rgba(205,160,80,0.60)");
    gs.addColorStop(0.65, "rgba(195,150,70,0.45)");
    gs.addColorStop(1,    "transparent");
    octx.fillStyle = gs;
    octx.fillRect(0, 0, w, h);

    maskEliptica(octx);

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.globalAlpha = 0.18 * Math.sin(sweep * Math.PI);
    ctx.drawImage(octx.canvas, 0, 0);
    ctx.restore();
  }

  if (settle > 0) {
    const octx = aux(w, h);
    const gf = octx.createRadialGradient(cxCana, cyCana, pct(1, w), cxCana, cyCana, pct(14, w));
    gf.addColorStop(0,    "rgba(200,155,75,0.70)");
    gf.addColorStop(0.4,  "rgba(175,130,50,0.30)");
    gf.addColorStop(0.72, "rgba(150,110,35,0.10)");
    gf.addColorStop(1,    "transparent");
    octx.fillStyle = gf;
    octx.fillRect(0, 0, w, h);

    maskEliptica(octx);

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.globalAlpha = settle * 0.14;
    ctx.drawImage(octx.canvas, 0, 0);
    ctx.restore();
  }
}

/* ── D03b — El manto ─────────────────────────────────────── */
/*
 * Luz que sigue los pliegues del manto carmesí.
 * Máscara radial suave — sin polígono duro ni líneas diagonales visibles.
 * Centro del foco sobre el tejido inferior (≈ 26 %, 74 %).
 */
function dibujarD03b(ctx: CanvasRenderingContext2D, w: number, h: number, p: number) {
  const reveal = phase(p, 0.0, 0.65);
  const settle = phase(p, 0.5, 1.0);

  const cxM = pct(26, w), cyM = pct(74, h);
  const maskR = pct(26, w);

  if (reveal > 0) {
    const octx = aux(w, h);
    /* Luz radial cálida emergiendo del centro del manto */
    const gRev = octx.createRadialGradient(cxM, cyM, pct(2, w), cxM, cyM, maskR);
    gRev.addColorStop(0,    "rgba(190,138,65,0.80)");
    gRev.addColorStop(0.35, "rgba(175,118,48,0.45)");
    gRev.addColorStop(0.65, "rgba(155, 98,32,0.18)");
    gRev.addColorStop(0.85, "rgba(130, 80,20,0.05)");
    gRev.addColorStop(1,    "transparent");
    octx.fillStyle = gRev;
    octx.fillRect(0, 0, w, h);

    maskRadial(octx, cxM, cyM, 0, maskR, [
      [0.0, 1], [0.5, 1], [0.72, 0.65], [0.88, 0.18], [1.0, 0],
    ], w, h);

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.globalAlpha = reveal * 0.17;
    ctx.drawImage(octx.canvas, 0, 0);
    ctx.restore();
  }

  if (settle > 0) {
    const octx = aux(w, h);
    const gf = octx.createRadialGradient(cxM, cyM, pct(2, w), cxM, cyM, maskR);
    gf.addColorStop(0,    "rgba(185,130,60,0.65)");
    gf.addColorStop(0.38, "rgba(165,110,40,0.28)");
    gf.addColorStop(0.68, "rgba(140, 90,25,0.09)");
    gf.addColorStop(1,    "transparent");
    octx.fillStyle = gf;
    octx.fillRect(0, 0, w, h);

    maskRadial(octx, cxM, cyM, 0, maskR, [
      [0.0, 1], [0.5, 1], [0.72, 0.65], [0.88, 0.18], [1.0, 0],
    ], w, h);

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.globalAlpha = settle * 0.14;
    ctx.drawImage(octx.canvas, 0, 0);
    ctx.restore();
  }
}

/* ── API pública ─────────────────────────────────────────── */

const FUNCIONES: Record<string, (ctx: CanvasRenderingContext2D, w: number, h: number, p: number) => void> = {
  d01: dibujarD01,
  d02: dibujarD02,
  d03a: dibujarD03a,
  d03b: dibujarD03b,
};

export const DURACIONES_MS: Record<string, number> = {
  d01: 2200,
  d02: 1800,
  d03a: 1600,
  d03b: 1600,
};

export function dibujarEfecto(
  ctx: CanvasRenderingContext2D,
  efecto: string,
  progreso: number,
  ancho: number,
  alto: number,
) {
  ctx.clearRect(0, 0, ancho, alto);
  const fn = FUNCIONES[efecto];
  if (!fn) return;
  fn(ctx, ancho, alto, Math.max(0, Math.min(1, progreso)));
}

export function limpiar(ctx: CanvasRenderingContext2D, ancho: number, alto: number) {
  ctx.clearRect(0, 0, ancho, alto);
}

export function redimensionarCanvas(canvas: HTMLCanvasElement, cssW: number, cssH: number, dpr: number) {
  const w = Math.round(cssW * dpr);
  const h = Math.round(cssH * dpr);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
}
