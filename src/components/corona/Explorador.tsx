"use client";

import { useCallback, useEffect, useRef, useState } from "react";
<<<<<<< HEAD
import { CORONA_IMG, DESCUBRIMIENTOS, EPILOGO, FICHA } from "@/content/corona";
import {
  DURACIONES_MS,
  dibujarEfecto,
  limpiar,
  redimensionarCanvas,
} from "./iluminacionLocal";

const FRASES = EPILOGO.texto.split(/(?<=\.)\s+/);
const REMATE = FRASES[FRASES.length - 1];
const CUERPO = FRASES.slice(0, -1).join(" ");

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

type Foco = { s: number; px: number; py: number; mx: number; my: number };

const FOCOS: Foco[] = [
  { s: 1.8, px: 42, py: 36, mx: 29, my: 39 },
  { s: 1.9, px: 42, py: 32, mx: 45, my: 18 },
  { s: 2.0, px: 62, py: 60, mx: 86, my: 82 },
];

const FOCOS_D03: Foco[] = [
  { s: 2.0, px: 62, py: 60, mx: 86, my: 82 },
  { s: 2.0, px: 25, py: 72, mx: 50, my: 76 },
];

const PAUSA_CONJUNTO_MS = 280;

function camaraCSS(f: Foco): string {
  return `translate(${(50 - f.px * f.s).toFixed(2)}%,${(50 - f.py * f.s).toFixed(2)}%) scale(${f.s})`;
}

function camaraConjunto(): string {
  return "translate(0%,0%) scale(1)";
}

function claveEfecto(d: number, sub: number): string {
  if (d === 0) return "d01";
  if (d === 1) return "d02";
  if (d === 2) return sub === 1 ? "d03b" : "d03a";
  return "";
}

export function Explorador() {
  const [activo, setActivo] = useState(-1);
  const [camara, setCamara] = useState(-1);
  const [subMomento, setSubMomento] = useState(0);
  const secRef = useRef<HTMLElement>(null);
  const luzRef = useRef<HTMLCanvasElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const animRef = useRef<number>(0);
  const animStartRef = useRef(0);
  const animKeyRef = useRef("");

  useEffect(() => {
    const sec = secRef.current;
    if (!sec) return;
    const items = sec.querySelectorAll<HTMLElement>("[data-reveal]");
    if (!items.length) return;
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            (e.target as HTMLElement).dataset.visible = "";
            obs.unobserve(e.target);
          }
        }
      },
      { threshold: 0.1 },
    );
    items.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
      if (animRef.current) cancelAnimationFrame(animRef.current);
    },
    [],
  );

  const pararAnim = useCallback(() => {
    if (animRef.current) {
      cancelAnimationFrame(animRef.current);
      animRef.current = 0;
    }
    animKeyRef.current = "";
    const cv = luzRef.current;
    if (cv) {
      const ctx = cv.getContext("2d");
      if (ctx) limpiar(ctx, cv.width, cv.height);
    }
  }, []);

  const iniciarAnim = useCallback((key: string) => {
    pararAnim();
    const cv = luzRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const dur = DURACIONES_MS[key] ?? 1600;
    const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    animKeyRef.current = key;
    animStartRef.current = performance.now();

    const rect = cv.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio ?? 1, 2);
    redimensionarCanvas(cv, rect.width, rect.height, dpr);

    const loop = () => {
      if (animKeyRef.current !== key) return;
      const t = reducido ? 1 : Math.min(1, (performance.now() - animStartRef.current) / dur);
      dibujarEfecto(ctx, key, t, cv.width, cv.height);
      if (t < 1 && !reducido) {
        animRef.current = requestAnimationFrame(loop);
      } else {
        animRef.current = 0;
      }
    };
    animRef.current = requestAnimationFrame(loop);
  }, [pararAnim]);

  const efectoActivo = activo >= 0 && camara === activo;
  const efectoAnterior = useRef(false);
  useEffect(() => {
    if (efectoActivo && !efectoAnterior.current) {
      const key = claveEfecto(activo, subMomento);
      if (key) iniciarAnim(key);
    } else if (!efectoActivo && efectoAnterior.current) {
      pararAnim();
    }
    efectoAnterior.current = efectoActivo;
  }, [efectoActivo, activo, subMomento, iniciarAnim, pararAnim]);

  const ir = useCallback(
    (i: number, sub = 0) => {
      window.clearTimeout(timer.current);
      const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      setActivo(i);
      if (i < 0) {
        setCamara(-1);
        setSubMomento(0);
        return;
      }
      setSubMomento(sub);
      setCamara((prev) => {
        if (prev >= 0 && prev !== i && !reducido) {
          timer.current = window.setTimeout(() => setCamara(i), PAUSA_CONJUNTO_MS);
          return -1;
        }
        return i;
      });
    },
    [],
  );

  const irSub = useCallback(
    (sub: number) => {
      window.clearTimeout(timer.current);
      const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      setSubMomento(sub);
      if (!reducido) {
        setCamara(-1);
        timer.current = window.setTimeout(() => setCamara(2), PAUSA_CONJUNTO_MS);
      } else {
        setCamara(2);
      }
    },
    [],
  );

  const alternar = useCallback(
    (i: number) => ir(activo === i ? -1 : i),
    [activo, ir],
  );

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape" && activo >= 0) ir(-1);
  };

  const srcSet = CORONA_IMG.anchos
    .map((w) => `${BASE}${CORONA_IMG.base}-${w}.webp ${w}w`)
    .join(", ");

  const desc = activo >= 0 ? DESCUBRIMIENTOS[activo] : null;
  const sub = activo === 2 && desc?.subMomentos ? desc.subMomentos[subMomento] : null;

  const foco: Foco | null =
    camara >= 0 ? (camara === 2 ? FOCOS_D03[subMomento] : FOCOS[camara]) : null;
  const transformStyle = foco ? camaraCSS(foco) : camaraConjunto();

  return (
    <section
      ref={secRef}
      className="co-explorador"
      data-d={activo >= 0 ? String(activo) : undefined}
      aria-labelledby="co-explorador-t"
      onKeyDown={onKey}
    >
      <header className="co-explorador__intro" data-reveal>
        <h1 id="co-explorador-t" className="co-titulo">
          <span className="co-titulo__obra">{FICHA.titulo}</span>
        </h1>
        <dl className="co-ficha">
          <div>
            <dt className="sr-only">Autor</dt>
            <dd className="co-ficha__autor">{FICHA.autor}</dd>
          </div>
          <div>
            <dt className="sr-only">Fecha</dt>
            <dd className="co-ficha__dato">{FICHA.fecha}</dd>
          </div>
          <div>
            <dt className="sr-only">Técnica</dt>
            <dd className="co-ficha__dato">{FICHA.tecnica}</dd>
          </div>
          <div>
            <dt className="sr-only">Colección</dt>
            <dd className="co-ficha__dato">{FICHA.coleccion}</dd>
          </div>
        </dl>
        <p className="co-explorador__sub">
          Tres decisiones que Reni escondió a simple vista.
          <br />
          Toca un punto de la pintura para descubrirlas.
        </p>
      </header>

      <div className="co-explorador__escena" data-reveal>
        <figure className="co-explorador__fig" aria-hidden="true">
          <div className="co-explorador__visor">
            <img
              className="co-explorador__pintura"
              style={{ transform: transformStyle, transformOrigin: "0 0" }}
              src={`${BASE}${CORONA_IMG.base}-2100.webp`}
              srcSet={srcSet}
              sizes="(min-width: 56rem) 55vw, 90vw"
              width={CORONA_IMG.width}
              height={CORONA_IMG.height}
              alt=""
              loading="lazy"
              decoding="async"
            />

            {/* Canvas de iluminación localizada — mismo transform que la pintura */}
            <canvas
              ref={luzRef}
              className="co-explorador__luz"
              style={{ transform: transformStyle, transformOrigin: "0 0" }}
              aria-hidden="true"
            />

            {activo < 0 &&
              FOCOS.map((f, i) => (
                <button
                  key={i}
                  type="button"
                  className="co-explorador__marca"
                  style={
                    { left: `${f.mx}%`, top: `${f.my}%`, "--i": i } as React.CSSProperties
                  }
                  onClick={() => ir(i)}
                  aria-label={`Descubrir ${DESCUBRIMIENTOS[i].titulo}`}
                >
                  <span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                </button>
              ))}

            {activo >= 0 && (
              <button
                type="button"
                className="co-explorador__retorno"
                onClick={() => ir(-1)}
                aria-label="Volver a la vista de conjunto"
              >
                <span aria-hidden="true">↩</span> Conjunto
              </button>
            )}
          </div>
        </figure>

        <div className="co-explorador__panel">
          <nav
            className="co-explorador__nav"
            aria-label="Regiones de la pintura"
          >
            {DESCUBRIMIENTOS.map((d, i) => (
              <button
                key={d.id}
                className="co-explorador__btn"
                data-active={activo === i ? "" : undefined}
                onClick={() => alternar(i)}
                aria-pressed={activo === i}
                aria-controls="co-lectura"
              >
                <span className="co-explorador__num" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="co-explorador__btn-t">{d.titulo}</span>
              </button>
            ))}
          </nav>

          <div
            id="co-lectura"
            className="co-explorador__lectura"
            role="region"
            aria-live="polite"
          >
            {desc ? (
              <div className="co-explorador__texto" key={`${activo}-${subMomento}`}>
                <h3 className="co-explorador__dt">
                  {sub ? sub.titulo : desc.titulo}
                </h3>

                <p className="co-explorador__dd">
                  {sub ? sub.observacion : desc.observacion}
                </p>

                {!sub && desc.contexto && (
                  <p className="co-explorador__ctx">{desc.contexto}</p>
                )}

                <div className="co-explorador__interp-bloque">
                  <span className="co-explorador__tipo">
                    Interpretación de MANIFESTO
                  </span>
                  <p className="co-explorador__interp">{desc.interpretacion}</p>
                </div>

                {activo === 2 && desc.subMomentos && (
                  <div className="co-explorador__sub-nav">
                    <button
                      type="button"
                      className="co-explorador__sub-btn"
                      data-active={subMomento === 0 ? "" : undefined}
                      onClick={() => irSub(0)}
                      aria-pressed={subMomento === 0}
                    >
                      La caña
                    </button>
                    <button
                      type="button"
                      className="co-explorador__sub-btn"
                      data-active={subMomento === 1 ? "" : undefined}
                      onClick={() => irSub(1)}
                      aria-pressed={subMomento === 1}
                    >
                      El manto
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <p className="co-explorador__invita">
                Elige un punto numerado de la pintura — o selecciona una región de la lista.
                Cada detalle esconde una decisión de Reni.
              </p>
            )}
          </div>

          <div className="co-explorador__acciones">
            {activo >= 0 ? (
              <>
                {activo > 0 && (
                  <button
                    type="button"
                    className="co-explorador__accion co-explorador__accion--prev"
                    onClick={() => ir(activo - 1)}
                  >
                    ← {DESCUBRIMIENTOS[activo - 1].titulo}
                  </button>
                )}
                {activo < DESCUBRIMIENTOS.length - 1 && (
                  <button
                    type="button"
                    className="co-explorador__accion co-explorador__accion--next"
                    onClick={() => ir(activo + 1)}
                  >
                    {DESCUBRIMIENTOS[activo + 1].titulo} →
                  </button>
                )}
                <button
                  type="button"
                  className="co-explorador__accion co-explorador__accion--volver"
                  onClick={() => ir(-1)}
                >
                  Ver el conjunto
                </button>
              </>
            ) : null}
          </div>
        </div>
      </div>

      <div className="co-explorador__fin" data-reveal>
        <h2 className="co-cierre__h">{EPILOGO.titulo}</h2>
        <p className="co-cierre__texto">{CUERPO}</p>
        <p className="co-cierre__remate">{REMATE}</p>
      </div>

      <p className="sr-only">{CORONA_IMG.alt}</p>
    </section>
  );
}
