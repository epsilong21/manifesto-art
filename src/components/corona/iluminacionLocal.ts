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
const HALO: Elipse = { cx: 42, cy: 34, rx: 25, ry: 22 };
const CORONA: Elipse = { cx: 42, cy: 24, rx: 16, ry: 9 };

type Punto = [number, number];
const CANA: Punto[] = [
  [72, 42], [80, 44], [84, 54], [88, 66], [86, 78],
  [82, 86], [76, 86], [72, 78], [68, 66], [66, 54],
];
const MANTO: Punto[] = [
  [14, 52], [28, 48], [40, 54], [42, 64], [38, 76],
  [30, 84], [18, 82], [10, 72], [10, 60],
];

/* ── Helpers ──────────────────────────────────────────────── */

function pct(v: number, dim: number): number { return v * dim * 0.01; }

function elipse(ctx: CanvasRenderingContext2D, e: Elipse, w: number, h: number, ccw = false) {
  ctx.ellipse(pct(e.cx, w), pct(e.cy, h), pct(e.rx, w), pct(e.ry, h), 0, 0, Math.PI * 2, ccw);
}

function poligono(ctx: CanvasRenderingContext2D, pts: Punto[], w: number, h: number) {
  if (!pts.length) return;
  ctx.moveTo(pct(pts[0][0], w), pct(pts[0][1], h));
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pct(pts[i][0], w), pct(pts[i][1], h));
  ctx.closePath();
}

function ease(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function phase(t: number, s: number, e: number): number {
  if (t <= s) return 0;
  if (t >= e) return 1;
  return ease((t - s) / (e - s));
}

function lerp(a: number, b: number, t: number): number { return a + (b - a) * t; }

/* ── D01 — La luz que modela ─────────────────────────────── */

function dibujarD01(ctx: CanvasRenderingContext2D, w: number, h: number, p: number) {
  const amb = phase(p, 0, 0.15);
  const halo = phase(p, 0.12, 0.5);
  const exp = phase(p, 0.35, 0.8);
  const settle = phase(p, 0.6, 1.0);

  /* Viñeta ambiental suave */
  if (amb > 0) {
    ctx.save();
    ctx.globalAlpha = amb * 0.12;
    const vig = ctx.createRadialGradient(
      pct(42, w), pct(40, h), pct(18, w),
      pct(42, w), pct(40, h), pct(60, w),
    );
    vig.addColorStop(0, "transparent");
    vig.addColorStop(1, "rgba(0,0,0,1)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  /* Halo interior: luz detrás de la cabeza */
  if (halo > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, w, h);
    elipse(ctx, { ...CABEZA, rx: CABEZA.rx + 1, ry: CABEZA.ry + 1 }, w, h, true);
    ctx.clip("evenodd");

    const rExt = pct(HALO.rx, w) * lerp(0.25, 1.0, halo);
    ctx.globalAlpha = halo * 0.45;
    const g = ctx.createRadialGradient(
      pct(HALO.cx, w), pct(HALO.cy, h), 0,
      pct(HALO.cx, w), pct(HALO.cy, h), rExt,
    );
    g.addColorStop(0, "rgba(235,180,55,0.7)");
    g.addColorStop(0.35, "rgba(210,145,35,0.35)");
    g.addColorStop(0.7, "rgba(180,110,20,0.12)");
    g.addColorStop(1, "transparent");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  /* Expansión ambiental */
  if (exp > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, w, h);
    elipse(ctx, CABEZA, w, h, true);
    ctx.clip("evenodd");

    const rOuter = pct(HALO.rx, w) * lerp(1.0, 2.0, exp);
    ctx.globalAlpha = exp * 0.22;
    const g2 = ctx.createRadialGradient(
      pct(HALO.cx, w), pct(HALO.cy, h), pct(HALO.rx, w) * 0.5,
      pct(HALO.cx, w), pct(HALO.cy, h), rOuter,
    );
    g2.addColorStop(0, "rgba(195,135,30,0.4)");
    g2.addColorStop(0.5, "rgba(170,105,20,0.14)");
    g2.addColorStop(1, "transparent");
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  /* Haces suaves volumétricos: dos líneas de luz hacia arriba-izquierda y arriba-derecha */
  if (exp > 0.3) {
    const beamP = phase(p, 0.5, 0.85);
    if (beamP > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      elipse(ctx, { ...CABEZA, rx: CABEZA.rx - 1, ry: CABEZA.ry - 1 }, w, h, true);
      ctx.clip("evenodd");

      ctx.globalAlpha = beamP * 0.08;
      ctx.globalCompositeOperation = "screen";

      /* Haz izquierdo */
      const hx = pct(38, w), hy = pct(30, h);
      const g3 = ctx.createRadialGradient(hx, hy, 0, hx, hy, pct(32, w));
      g3.addColorStop(0, "rgba(255,210,100,1)");
      g3.addColorStop(0.3, "rgba(220,160,40,0.3)");
      g3.addColorStop(1, "transparent");
      ctx.fillStyle = g3;
      ctx.fillRect(0, 0, w, h);

      /* Haz derecho */
      const hx2 = pct(48, w), hy2 = pct(28, h);
      const g4 = ctx.createRadialGradient(hx2, hy2, 0, hx2, hy2, pct(28, w));
      g4.addColorStop(0, "rgba(245,195,80,0.8)");
      g4.addColorStop(0.4, "rgba(200,140,30,0.2)");
      g4.addColorStop(1, "transparent");
      ctx.fillStyle = g4;
      ctx.fillRect(0, 0, w, h);

      ctx.restore();
    }
  }

  /* Iluminación suave del rostro (screen, muy sutil) */
  if (settle > 0) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.globalAlpha = settle * 0.05;
    const gf = ctx.createRadialGradient(
      pct(41, w), pct(44, h), 0,
      pct(41, w), pct(44, h), pct(14, w),
    );
    gf.addColorStop(0, "rgba(255,225,150,1)");
    gf.addColorStop(1, "transparent");
    ctx.fillStyle = gf;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
}

/* ── D02 — La corona sin sangre ──────────────────────────── */

function dibujarD02(ctx: CanvasRenderingContext2D, w: number, h: number, p: number) {
  const prep = phase(p, 0, 0.2);
  const sweep = phase(p, 0.15, 0.7);
  const settle = phase(p, 0.6, 1.0);

  /* Oscurecimiento sutil fuera de la corona */
  if (prep > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, w, h);
    elipse(ctx, { ...CORONA, rx: CORONA.rx + 8, ry: CORONA.ry + 10 }, w, h, true);
    ctx.clip("evenodd");
    ctx.globalAlpha = prep * 0.18;
    ctx.fillStyle = "rgba(0,0,0,1)";
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  /* Barrido de luz rasante sobre la corona: de izquierda a derecha */
  if (sweep > 0) {
    ctx.save();
    ctx.beginPath();
    elipse(ctx, { ...CORONA, rx: CORONA.rx + 4, ry: CORONA.ry + 5 }, w, h);
    ctx.clip();

    const sweepX = lerp(pct(CORONA.cx - CORONA.rx - 5, w), pct(CORONA.cx + CORONA.rx + 5, w), sweep);
    const beamW = pct(16, w);

    ctx.globalAlpha = 0.35 * Math.sin(sweep * Math.PI);
    const gs = ctx.createLinearGradient(sweepX - beamW, 0, sweepX + beamW, 0);
    gs.addColorStop(0, "transparent");
    gs.addColorStop(0.3, "rgba(230,185,70,0.5)");
    gs.addColorStop(0.5, "rgba(245,200,90,0.6)");
    gs.addColorStop(0.7, "rgba(230,185,70,0.5)");
    gs.addColorStop(1, "transparent");
    ctx.fillStyle = gs;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  /* Estado final: luz direccional asentada sobre la corona */
  if (settle > 0) {
    ctx.save();
    ctx.beginPath();
    elipse(ctx, { ...CORONA, rx: CORONA.rx + 3, ry: CORONA.ry + 4 }, w, h);
    ctx.clip();

    ctx.globalAlpha = settle * 0.28;
    const gDir = ctx.createLinearGradient(
      pct(CORONA.cx - CORONA.rx, w), pct(CORONA.cy - CORONA.ry, h),
      pct(CORONA.cx + CORONA.rx * 0.6, w), pct(CORONA.cy + CORONA.ry, h),
    );
    gDir.addColorStop(0, "rgba(240,195,75,0.5)");
    gDir.addColorStop(0.5, "rgba(220,170,55,0.25)");
    gDir.addColorStop(1, "transparent");
    ctx.fillStyle = gDir;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();

    /* Contraluz suave debajo de la corona para separar de la frente */
    ctx.save();
    ctx.globalAlpha = settle * 0.1;
    const gSub = ctx.createRadialGradient(
      pct(42, w), pct(CORONA.cy + CORONA.ry + 2, h), 0,
      pct(42, w), pct(CORONA.cy + CORONA.ry + 2, h), pct(12, w),
    );
    gSub.addColorStop(0, "rgba(200,145,40,0.4)");
    gSub.addColorStop(1, "transparent");
    ctx.fillStyle = gSub;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
}

/* ── D03a — La caña ──────────────────────────────────────── */

function dibujarD03a(ctx: CanvasRenderingContext2D, w: number, h: number, p: number) {
  const prep = phase(p, 0, 0.2);
  const sweep = phase(p, 0.15, 0.65);
  const settle = phase(p, 0.5, 1.0);

  /* Oscurecimiento fuera de la zona de la caña */
  if (prep > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, w, h);
    poligono(ctx, CANA, w, h);
    ctx.clip("evenodd");
    ctx.globalAlpha = prep * 0.16;
    ctx.fillStyle = "rgba(0,0,0,1)";
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  /* Recorrido vertical de luz descendente */
  if (sweep > 0) {
    ctx.save();
    ctx.beginPath();
    poligono(ctx, CANA, w, h);
    ctx.clip();

    const sweepY = lerp(pct(40, h), pct(88, h), sweep);
    const beamH = pct(20, h);

    ctx.globalAlpha = 0.3 * Math.sin(sweep * Math.PI);
    const gs = ctx.createLinearGradient(0, sweepY - beamH, 0, sweepY + beamH);
    gs.addColorStop(0, "transparent");
    gs.addColorStop(0.3, "rgba(220,170,55,0.4)");
    gs.addColorStop(0.5, "rgba(235,185,70,0.5)");
    gs.addColorStop(0.7, "rgba(220,170,55,0.4)");
    gs.addColorStop(1, "transparent");
    ctx.fillStyle = gs;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  /* Foco asentado sobre caña y manos */
  if (settle > 0) {
    ctx.save();
    ctx.beginPath();
    poligono(ctx, CANA, w, h);
    ctx.clip();

    ctx.globalAlpha = settle * 0.25;
    const gf = ctx.createRadialGradient(
      pct(76, w), pct(62, h), 0,
      pct(76, w), pct(62, h), pct(18, w),
    );
    gf.addColorStop(0, "rgba(225,175,60,0.5)");
    gf.addColorStop(0.6, "rgba(195,140,35,0.2)");
    gf.addColorStop(1, "transparent");
    ctx.fillStyle = gf;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
}

/* ── D03b — El manto ─────────────────────────────────────── */

function dibujarD03b(ctx: CanvasRenderingContext2D, w: number, h: number, p: number) {
  const prep = phase(p, 0, 0.2);
  const reveal = phase(p, 0.1, 0.6);
  const settle = phase(p, 0.5, 1.0);

  /* Oscurecimiento fuera de la zona del manto */
  if (prep > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, w, h);
    poligono(ctx, MANTO, w, h);
    ctx.clip("evenodd");
    ctx.globalAlpha = prep * 0.16;
    ctx.fillStyle = "rgba(0,0,0,1)";
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  /* Revelación del tejido: luz que sigue los pliegues (diagonal) */
  if (reveal > 0) {
    ctx.save();
    ctx.beginPath();
    poligono(ctx, MANTO, w, h);
    ctx.clip();

    ctx.globalAlpha = reveal * 0.3;
    const gRev = ctx.createLinearGradient(
      pct(10, w), pct(50, h),
      pct(42, w), pct(84, h),
    );
    const revP = reveal;
    gRev.addColorStop(Math.max(0, revP - 0.4), "transparent");
    gRev.addColorStop(revP, "rgba(200,145,65,0.5)");
    gRev.addColorStop(Math.min(1, revP + 0.15), "transparent");
    ctx.fillStyle = gRev;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  /* Foco asentado: iluminación localizada del tejido */
  if (settle > 0) {
    ctx.save();
    ctx.beginPath();
    poligono(ctx, MANTO, w, h);
    ctx.clip();

    ctx.globalAlpha = settle * 0.25;
    const gf = ctx.createRadialGradient(
      pct(28, w), pct(68, h), 0,
      pct(28, w), pct(68, h), pct(20, w),
    );
    gf.addColorStop(0, "rgba(195,140,55,0.45)");
    gf.addColorStop(0.5, "rgba(170,115,35,0.18)");
    gf.addColorStop(1, "transparent");
    ctx.fillStyle = gf;
    ctx.fillRect(0, 0, w, h);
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
  d01: 2000,
  d02: 1600,
  d03a: 1400,
  d03b: 1400,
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
