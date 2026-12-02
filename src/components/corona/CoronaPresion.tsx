"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ACTO_III } from "@/content/corona";
import {
  type PresionState,
  destruir,
  iniciar,
  pintar,
  redimensionar,
} from "./presionGL";

const DPR_MOVIL = 1.25;
const DPR_DESK = 1.5;
const FPS_CAP = 30;
const FRAME_INTERVAL = 1000 / FPS_CAP;
const IDLE_RETURN_DELAY = 5000;
const IDLE_RETURN_SPEED = 0.1;
const DRAG_SENSITIVITY = 2.2;
/* Histéresis para los textos: umbral de subida = techo, bajada = techo - HIST. */
const HIST = 0.04;

function momentoActivo(p: number, prev: number): number {
  const m = ACTO_III.momentos;
  /* subiendo: primer momento cuyo techo > p */
  for (let i = 0; i < m.length; i++) {
    if (p < m[i].techo) {
      /* bajando con histéresis: si ya estábamos en un momento más alto, mantenerlo */
      if (prev > i) {
        for (let j = prev; j > i; j--) {
          if (p >= m[j - 1].techo - HIST) return j;
        }
      }
      return i;
    }
  }
  return m.length - 1;
}

export function CoronaPresion() {
  const seccionRef = useRef<HTMLElement>(null);
  const cajaRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<PresionState | null>(null);
  const visibleRef = useRef(false);
  const lastPaintRef = useRef(0);
  const lastInterRef = useRef(0);
  const restartRef = useRef<(() => void) | null>(null);
  const interactedRef = useRef(false);
  const prevMomentoRef = useRef(0);

  const draggingRef = useRef(false);
  const dragStartYRef = useRef(0);
  const dragStartPressureRef = useRef(0);

  const [presion, setPresion] = useState(0);
  const [fallback, setFallback] = useState(false);
  const [interacted, setInteracted] = useState(false);
  const [momento, setMomento] = useState(0);

  const dpr = useCallback(
    () =>
      typeof window !== "undefined" &&
      (window.innerWidth < 640 || (navigator.hardwareConcurrency ?? 4) <= 2)
        ? DPR_MOVIL
        : DPR_DESK,
    [],
  );

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const s = iniciar(cv);
    if (!s) {
      setFallback(true);
      return;
    }
    stateRef.current = s;

    const resize = () => {
      const el = cajaRef.current;
      if (!el || !stateRef.current) return;
      redimensionar(stateRef.current, el.clientWidth, el.clientHeight, dpr());
      restartRef.current?.();
    };
    resize();

    let prevT = performance.now();
    const loop = (now: number) => {
      const st = stateRef.current;
      if (!st || st.destruido) return;
      if (!visibleRef.current) {
        st.raf = 0;
        return;
      }

      const dt = Math.min((now - prevT) / 1000, 0.05);
      prevT = now;

      const sinceInter = now - lastInterRef.current;
      if (sinceInter > IDLE_RETURN_DELAY && st.presion > 0.001) {
        st.presion = Math.max(0, st.presion - IDLE_RETURN_SPEED * dt);
        const m = momentoActivo(st.presion, prevMomentoRef.current);
        if (m !== prevMomentoRef.current) {
          prevMomentoRef.current = m;
          setMomento(m);
        }
        setPresion(st.presion);
        const el = seccionRef.current;
        if (el) el.style.setProperty("--co-presion", String(st.presion));
      }

      if (st.reducido) st.presionVis = st.presion;
      else if (Math.abs(st.presion - st.presionVis) < 0.002) st.presionVis = st.presion;
      else st.presionVis += (st.presion - st.presionVis) * (1 - Math.exp(-dt * 6));

      if (now - lastPaintRef.current >= FRAME_INTERVAL) {
        pintar(st);
        lastPaintRef.current = now;
      }

      if (st.reducido && st.presion < 0.001) {
        pintar(st);
        st.raf = 0;
        return;
      }

      st.raf = requestAnimationFrame(loop);
    };

    const reiniciar = () => {
      const st = stateRef.current;
      if (!st || st.destruido || !visibleRef.current) return;
      if (!st.raf) {
        prevT = performance.now();
        st.raf = requestAnimationFrame(loop);
      }
    };
    restartRef.current = reiniciar;

    const io = new IntersectionObserver(
      ([e]) => {
        visibleRef.current = e.isIntersecting;
        if (e.isIntersecting) reiniciar();
        else {
          const st = stateRef.current;
          if (st?.raf) { cancelAnimationFrame(st.raf); st.raf = 0; }
        }
      },
      { threshold: 0.05 },
    );
    io.observe(cv);

    const onVis = () => {
      if (document.hidden) {
        const st = stateRef.current;
        if (st?.raf) { cancelAnimationFrame(st.raf); st.raf = 0; }
      } else if (visibleRef.current) {
        reiniciar();
      }
    };
    document.addEventListener("visibilitychange", onVis);

    const ro = new ResizeObserver(resize);
    if (cajaRef.current) ro.observe(cajaRef.current);

    pintar(s);
    visibleRef.current = true;
    prevT = performance.now();
    s.raf = requestAnimationFrame(loop);

    return () => {
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      restartRef.current = null;
      if (stateRef.current) destruir(stateRef.current);
      stateRef.current = null;
    };
  }, [dpr]);

  const applyPressure = useCallback(
    (p: number) => {
      const clamped = Math.max(0, Math.min(1, p));
      const st = stateRef.current;
      if (!st) return;
      st.presion = clamped;
      const m = momentoActivo(clamped, prevMomentoRef.current);
      if (m !== prevMomentoRef.current) {
        prevMomentoRef.current = m;
        setMomento(m);
      }
      setPresion(clamped);
      const el = seccionRef.current;
      if (el) el.style.setProperty("--co-presion", String(clamped));
      lastInterRef.current = performance.now();
      if (!interactedRef.current) {
        interactedRef.current = true;
        setInteracted(true);
      }
      restartRef.current?.();
    },
    [],
  );

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    draggingRef.current = true;
    dragStartYRef.current = e.clientY;
    dragStartPressureRef.current = stateRef.current?.presion ?? 0;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  }, []);

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!draggingRef.current) return;
      const el = cajaRef.current;
      if (!el) return;
      const deltaY = e.clientY - dragStartYRef.current;
      applyPressure(dragStartPressureRef.current - (deltaY / el.clientHeight) * DRAG_SENSITIVITY);
    },
    [applyPressure],
  );

  const onPointerUp = useCallback((e: React.PointerEvent) => {
    draggingRef.current = false;
    try { (e.target as HTMLElement).releasePointerCapture(e.pointerId); } catch {}
  }, []);

  const onSlider = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => applyPressure(parseFloat(e.target.value)),
    [applyPressure],
  );

  const onKey = useCallback(
    (e: React.KeyboardEvent) => {
      const st = stateRef.current;
      if (!st) return;
      if (e.key === "ArrowUp" || e.key === "ArrowRight") applyPressure(st.presion + 0.05);
      else if (e.key === "ArrowDown" || e.key === "ArrowLeft") applyPressure(st.presion - 0.05);
      else return;
      e.preventDefault();
    },
    [applyPressure],
  );

  const liberar = useCallback(() => applyPressure(0), [applyPressure]);

  const presionPct = Math.round(presion * 100);
  const momentoTexto = ACTO_III.momentos[momento].texto;
  const esMáximo = presion >= 0.9;

  if (fallback) {
    return (
      <section className="co-corona" aria-label={ACTO_III.titulo}>
        <header className="co-corona__cab">
          <p className="co-kicker co-kicker--dark" aria-hidden="true">Acto III</p>
          <h2 className="co-corona__h">{ACTO_III.titulo}</h2>
        </header>
        <div className="co-fallback">
          <p>Esta instalación requiere un navegador con WebGL2.</p>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={seccionRef}
      className="co-corona"
      style={{ "--co-presion": presion } as React.CSSProperties}
      aria-label={ACTO_III.titulo}
    >
      <div className="co-corona__composicion">
        {/* ── Zona escultórica: canvas ─────────────── */}
        <div
          ref={cajaRef}
          className="co-corona__lienzo"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onKeyDown={onKey}
          tabIndex={0}
          role="img"
          aria-label={`Corona de espinas tridimensional. Construcción actual: ${presionPct} por ciento. ${momentoTexto} Arrastra hacia arriba para construir.`}
        >
          <canvas ref={canvasRef} aria-hidden="true" />
          {!interacted && (
            <p className="co-corona__pista" aria-hidden="true">
              <span className="co-corona__pista-flecha" aria-hidden="true">↑</span>
              Arrastra la corona
            </p>
          )}
        </div>

        {/* ── Panel narrativo + control ─────────────── */}
        <aside className="co-corona__lateral">
          <header className="co-corona__cab">
            <p className="co-kicker co-kicker--dark" aria-hidden="true">Acto III</p>
            <h2 className="co-corona__h">{ACTO_III.titulo}</h2>
            <span className="co-corona__tipo">Interpretación de MANIFESTO</span>
          </header>

          <p className="co-corona__intro">{ACTO_III.intro}</p>

          {/* Narrativa dinámica */}
          <div
            className="co-corona__narrativa"
            aria-live="polite"
            aria-atomic="true"
          >
            <p className="co-corona__pie" key={momento}>{momentoTexto}</p>
          </div>

          {/* Control de presión */}
          <div className="co-corona__control">
            <div className="co-corona__presion-vis" aria-hidden="true">
              <div
                className="co-corona__presion-relleno"
                style={{ width: `${presionPct}%` }}
              />
              <span className="co-corona__presion-pct">{presionPct}%</span>
            </div>

            <label htmlFor="corona-presion" className="co-corona__label">
              <span className="co-corona__label-izq">Rama suelta</span>
              <span className="co-corona__label-der">Corona completa</span>
            </label>
            <input
              id="corona-presion"
              className="co-corona__slider"
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={presion}
              onChange={onSlider}
              aria-label="Progreso de construcción de la corona"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={presionPct}
              aria-valuetext={`${presionPct} por ciento`}
            />

            {esMáximo && (
              <button
                type="button"
                className="co-corona__liberar"
                onClick={liberar}
              >
                {ACTO_III.liberacion}
              </button>
            )}
          </div>

          <p className="co-corona__instruccion" aria-hidden="true">
            {ACTO_III.instruccion}
          </p>
        </aside>
      </div>
    </section>
  );
}
