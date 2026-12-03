"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LLAVES } from "@/content/san-pedro";
import {
  type LlavesState,
  avanzar,
  destruir,
  iniciar,
  pintar,
  redimensionar,
} from "./llavesGL";

const DPR_MOVIL = 1.25;
const DPR_DESK = 1.5;
const FPS_CAP = 30;
const FRAME_MS = 1000 / FPS_CAP;

const LP_NOJS_CSS = ".lp-interactivo{display:none}.lp-noscript{display:block}";

type Seleccion = "oro" | "plata" | null;

type DragState = {
  key: "oro" | "plata";
  keyStartX: number;
  keyOffset: number;
  active: boolean;
  mode: "unir" | "separar";
};

export function LlavesPedro() {
  const caja = useRef<HTMLDivElement>(null);
  const lienzo = useRef<HTMLCanvasElement>(null);
  const estado = useRef<LlavesState | null>(null);
  const visible = useRef(false);
  const reveladoRef = useRef(false);
  const lastPaint = useRef(0);
  const reiniciarRef = useRef<(() => void) | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const [sinGL, setSinGL] = useState(false);
  const [seleccion, setSeleccion] = useState<Seleccion>(null);
  const [visitado, setVisitado] = useState({ oro: false, plata: false });
  const [convergencia, setConvergencia] = useState(false);

  const ambasDescubiertas = visitado.oro && visitado.plata;

  useEffect(() => {
    const cv = lienzo.current;
    const el = caja.current;
    if (!cv || !el) return;
    const s = iniciar(cv);
    if (!s) {
      setSinGL(true);
      return;
    }
    estado.current = s;

    const dpr = () =>
      typeof window !== "undefined" && (window.innerWidth < 640 || (navigator.hardwareConcurrency ?? 4) <= 2)
        ? DPR_MOVIL
        : DPR_DESK;

    const medir = () => {
      redimensionar(s, el.clientWidth, el.clientHeight, dpr());
      const zoom = Math.min(1, el.clientWidth / Math.max(1, el.clientHeight) / 1.5);
      el.parentElement?.style.setProperty("--lp-zoom", zoom.toFixed(3));
    };
    medir();

    const bucle = (now: number) => {
      const st = estado.current;
      if (!st || st.destruido) return;
      if (!visible.current) { st.raf = 0; return; }
      const sigue = avanzar(st, 1 / FPS_CAP);
      if (now - lastPaint.current >= FRAME_MS) {
        pintar(st);
        lastPaint.current = now;
      }
      if (sigue) st.raf = requestAnimationFrame(bucle);
      else st.raf = 0;
    };
    const reiniciar = () => {
      const st = estado.current;
      if (!st || st.destruido || !visible.current || st.raf) return;
      st.raf = requestAnimationFrame(bucle);
    };
    reiniciarRef.current = reiniciar;

    const io = new IntersectionObserver(
      ([e]) => {
        visible.current = e.isIntersecting;
        if (e.isIntersecting) {
          if (!reveladoRef.current) {
            reveladoRef.current = true;
            s.introTgt = 1;
          }
          reiniciar();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);

    const onVis = () => {
      if (document.hidden) {
        if (s.raf) { cancelAnimationFrame(s.raf); s.raf = 0; }
      } else reiniciar();
    };
    document.addEventListener("visibilitychange", onVis);

    const ro = new ResizeObserver(medir);
    ro.observe(el);

    return () => {
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      reiniciarRef.current = null;
      destruir(s);
      estado.current = null;
    };
  }, []);

  const elegir = useCallback((llave: "oro" | "plata") => {
    const st = estado.current;
    setSeleccion(llave);
    setVisitado((v) => ({ ...v, [llave]: true }));
    if (st) {
      st.selOroTgt = llave === "oro" ? 1 : 0.15;
      st.selPlataTgt = llave === "plata" ? 1 : 0.15;
    }
    reiniciarRef.current?.();
  }, []);

  const unir = useCallback(() => {
    const st = estado.current;
    setConvergencia(true);
    if (st) {
      st.selOroTgt = 1;
      st.selPlataTgt = 1;
      st.convergeTgt = 1;
    }
    reiniciarRef.current?.();
  }, []);

  const separar = useCallback(() => {
    const st = estado.current;
    setConvergencia(false);
    setSeleccion(null);
    if (st) {
      st.selOroTgt = 0.15;
      st.selPlataTgt = 0.15;
      st.convergeTgt = 0;
    }
    reiniciarRef.current?.();
  }, []);

  /* ── Drag para unir o separar las llaves ── */
  const onPointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const el = caja.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const cx = rect.width / 2;
    const zoom = Math.min(1, rect.width / Math.max(1, rect.height) / 1.5);
    const keyOffset = rect.height * 0.52 * zoom;
    if (keyOffset < 5) return;
    const key: "oro" | "plata" = x < cx ? "oro" : "plata";

    if (convergencia) {
      // Desde el centro, arrastra hacia afuera para separar
      dragRef.current = { key, keyStartX: cx, keyOffset, active: false, mode: "separar" };
    } else {
      // Desde la posición de la llave, arrastra hacia el centro para unir
      const keyStartX = cx + (key === "oro" ? -keyOffset : +keyOffset);
      dragRef.current = { key, keyStartX, keyOffset, active: false, mode: "unir" };
    }
    el.setPointerCapture(e.pointerId);
  }, [convergencia]);

  const onPointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const el = caja.current;
    const st = estado.current;
    if (!el || !st) return;

    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const dx = x - drag.keyStartX;

    if (drag.mode === "unir") {
      const movedTowardCenter = drag.key === "oro" ? dx : -dx;
      if (!drag.active && movedTowardCenter > 8) {
        drag.active = true;
        el.setAttribute("data-arrastrando", "1");
        setVisitado((v) => ({ ...v, [drag.key]: true }));
        const st2 = estado.current;
        if (st2) {
          st2.selOroTgt = drag.key === "oro" ? 1 : 0.15;
          st2.selPlataTgt = drag.key === "plata" ? 1 : 0.15;
        }
        reiniciarRef.current?.();
      }
      if (!drag.active) return;
      st.convergeTgt = Math.max(0, Math.min(1, movedTowardCenter / drag.keyOffset));
    } else {
      // separar: desde el centro hacia afuera
      const movedAway = drag.key === "oro" ? -dx : dx;
      if (!drag.active && movedAway > 8) {
        drag.active = true;
        el.setAttribute("data-arrastrando", "1");
        reiniciarRef.current?.();
      }
      if (!drag.active) return;
      st.convergeTgt = Math.max(0, Math.min(1, 1 - movedAway / drag.keyOffset));
    }
    reiniciarRef.current?.();
  }, []);

  const finalizarDrag = useCallback(() => {
    const drag = dragRef.current;
    dragRef.current = null;
    caja.current?.removeAttribute("data-arrastrando");
    if (!drag?.active) return;
    const st = estado.current;
    if (!st) return;

    if (drag.mode === "unir") {
      if (st.convergeTgt >= 0.88) {
        unir();
      } else {
        st.convergeTgt = 0;
        setSeleccion(null);
        st.selOroTgt = 0.15;
        st.selPlataTgt = 0.15;
        reiniciarRef.current?.();
      }
    } else {
      if (st.convergeTgt <= 0.12) {
        separar();
      } else {
        st.convergeTgt = 1;
        reiniciarRef.current?.();
      }
    }
  }, [unir, separar]);

  /* Suprime el click del botón interior cuando fue un drag real */
  const onClickCapture = useCallback((e: React.MouseEvent) => {
    if (dragRef.current?.active) e.stopPropagation();
  }, []);

  const caption = seleccion === "oro" ? LLAVES.oro : seleccion === "plata" ? LLAVES.plata : null;

  return (
    <section className="lp-epilogo" aria-labelledby="lp-h">
      <noscript>
        <style>{LP_NOJS_CSS}</style>
      </noscript>
      <div className="lp-bloque">
        <p className="sp-ojo">{LLAVES.ojo}</p>
        <h2 id="lp-h" className="sp-h2">
          {LLAVES.titulo}
        </h2>
        <p className="sp-p lp-intro">{LLAVES.intro}</p>
      </div>

      <div className="lp-interactivo">
        <div className="lp-vitrina" data-convergencia={convergencia ? "1" : undefined}>
          <div
            ref={caja}
            className="lp-escena"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={finalizarDrag}
            onPointerCancel={finalizarDrag}
            onClickCapture={onClickCapture}
          >
            {!sinGL && <canvas ref={lienzo} className="lp-lienzo" aria-hidden="true" />}
            <div className="lp-llaves">
              <button
                type="button"
                className="lp-llave"
                aria-pressed={seleccion === "oro"}
                aria-label={`${LLAVES.oro.nombre}: ${LLAVES.oro.texto}`}
                onClick={() => elegir("oro")}
              />
              <button
                type="button"
                className="lp-llave"
                aria-pressed={seleccion === "plata"}
                aria-label={`${LLAVES.plata.nombre}: ${LLAVES.plata.texto}`}
                onClick={() => elegir("plata")}
              />
            </div>
            <div className="lp-etiquetas" aria-hidden="true">
              <span data-activa={seleccion === "oro"}>Oro</span>
              <span data-activa={seleccion === "plata"}>Plata</span>
            </div>
            <div className="lp-gloria" aria-hidden="true" />
          </div>

          <div className="lp-caption" role="status" aria-live="polite">
            {caption && (
              <>
                <p className="sp-ojo">{caption.nombre}</p>
                <p className="sp-p">{caption.texto}</p>
              </>
            )}
          </div>

          {ambasDescubiertas && !convergencia && (
            <p className="lp-unir-zona">
              <button type="button" className="sp-btn lp-unir" onClick={unir}>
                Unir las llaves
              </button>
            </p>
          )}
        </div>

        {convergencia && (
          <div className="lp-final" role="status">
            <p className="lp-separar-zona">
              <button type="button" className="sp-btn lp-separar" onClick={separar}>
                Separar las llaves
              </button>
            </p>
            <p className="sp-p">{LLAVES.cordon}</p>
            <p className="sp-ojo">{LLAVES.convergenciaTitulo}</p>
            <span className="sp-tag sp-tag--int">Interpretación de MANIFESTO</span>
            {LLAVES.convergencia.map((p, i) => (
              <p key={i} className="sp-p">{p}</p>
            ))}
            <p className="sp-nota">{LLAVES.convergenciaNota}</p>
          </div>
        )}

        <blockquote className="lp-mateo">
          <p>«{LLAVES.mateo.v19}»</p>
          <cite>{LLAVES.mateo.fuente}</cite>
        </blockquote>

        <ul className="lp-fuentes">
          {LLAVES.fuentes.map((f) => (
            <li key={f.href}>
              <a href={f.href} target="_blank" rel="noopener noreferrer">{f.label}</a>
            </li>
          ))}
        </ul>
      </div>

      {/* sin JS: mismos datos, sin interacción ni canvas */}
      <div className="lp-noscript">
        <blockquote className="lp-mateo">
          <p>«{LLAVES.mateo.v18}» «{LLAVES.mateo.v19}»</p>
          <cite>{LLAVES.mateo.fuente}</cite>
        </blockquote>
        <p className="sp-p">{LLAVES.oro.nombre}: {LLAVES.oro.texto}</p>
        <p className="sp-p">{LLAVES.plata.nombre}: {LLAVES.plata.texto}</p>
        <p className="sp-p">{LLAVES.cordon}</p>
        <ul className="lp-fuentes">
          {LLAVES.fuentes.map((f) => (
            <li key={f.href}>
              <a href={f.href} target="_blank" rel="noopener noreferrer">{f.label}</a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
