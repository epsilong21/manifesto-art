"use client";

import { useState } from "react";
import { SP_IMG } from "@/content/san-pedro";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

type Foco = {
  s: number;
  /** Centro del zoom en % de la imagen (0-100) */
  px: number;
  py: number;
  /** Posición del marcador en % del visor (0-100) */
  mx: number;
  my: number;
  titulo: string;
  texto: string;
};

const FOCOS: Foco[] = [
  {
    s: 3.2,
    px: 64,
    py: 21,
    mx: 68,
    my: 23,
    titulo: "El rostro",
    texto:
      "La boca entreabierta y los ojos alzados al cielo. Ribera pinta la culpa después, no durante.",
  },
  {
    s: 2.8,
    px: 60,
    py: 37,
    mx: 62,
    my: 40,
    titulo: "La mano",
    texto:
      "Pedro apoya la cabeza en esta mano. El gesto concentra el peso de lo que acaba de decir.",
  },
  {
    s: 2.8,
    px: 51,
    py: 69,
    mx: 46,
    my: 72,
    titulo: "El objeto",
    texto:
      "Con la otra mano sostiene algo oscuro. Christie's lo menciona; Ribera no lo explica.",
  },
];

function camaraCSS(f: Foco): string {
  return `translate(${(50 - f.px * f.s).toFixed(2)}%,${(50 - f.py * f.s).toFixed(2)}%) scale(${f.s})`;
}

const src = (w: number) => `${BASE}${SP_IMG.base}-${w}.webp`;
const srcset = SP_IMG.anchos.map((w) => `${src(w)} ${w}w`).join(", ");

export function ZoomPintura() {
  const [activo, setActivo] = useState(-1);
  const foco = activo >= 0 ? FOCOS[activo] : null;
  const transformStyle = foco ? camaraCSS(foco) : "translate(0%,0%) scale(1)";

  return (
    <section className="sp-zoom" aria-label="Detalles de la pintura">
      <div className="sp-zoom__escena">
        <figure className="sp-zoom__fig" aria-hidden={activo < 0 ? undefined : "true"}>
          <div className="sp-zoom__visor">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="sp-zoom__pintura"
              style={{ transform: transformStyle, transformOrigin: "0 0" }}
              src={src(1200)}
              srcSet={srcset}
              sizes="(min-width: 900px) 45vw, 90vw"
              width={SP_IMG.width}
              height={SP_IMG.height}
              alt={SP_IMG.alt}
              loading="lazy"
              decoding="async"
            />

            {activo < 0 &&
              FOCOS.map((f, i) => (
                <button
                  key={i}
                  type="button"
                  className="sp-zoom__marca"
                  style={{ left: `${f.mx}%`, top: `${f.my}%` } as React.CSSProperties}
                  onClick={() => setActivo(i)}
                  aria-label={`Ver detalle: ${f.titulo}`}
                >
                  <span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                </button>
              ))}

            {activo >= 0 && (
              <button
                type="button"
                className="sp-zoom__retorno"
                onClick={() => setActivo(-1)}
                aria-label="Volver a la vista de conjunto"
              >
                ↩ Conjunto
              </button>
            )}
          </div>
        </figure>

        <div className="sp-zoom__panel">
          {foco ? (
            <div className="sp-zoom__texto" key={activo}>
              <p className="sp-ojo">{String(activo + 1).padStart(2, "0")}</p>
              <h3 className="sp-h2">{foco.titulo}</h3>
              <p className="sp-p">{foco.texto}</p>
              <div className="sp-zoom__nav">
                {activo > 0 && (
                  <button
                    type="button"
                    className="sp-zoom__accion"
                    onClick={() => setActivo(activo - 1)}
                  >
                    ← {FOCOS[activo - 1].titulo}
                  </button>
                )}
                {activo < FOCOS.length - 1 && (
                  <button
                    type="button"
                    className="sp-zoom__accion"
                    onClick={() => setActivo(activo + 1)}
                  >
                    {FOCOS[activo + 1].titulo} →
                  </button>
                )}
                <button
                  type="button"
                  className="sp-zoom__accion sp-zoom__accion--volver"
                  onClick={() => setActivo(-1)}
                >
                  Ver conjunto
                </button>
              </div>
            </div>
          ) : (
            <p className="sp-zoom__invita">
              Toca un punto numerado para acercarte a la pintura.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
