"use client";

import { useEffect, useRef } from "react";
import { CORONA_IMG, EPILOGO, FICHA } from "@/content/corona";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const FRASES = EPILOGO.texto.split(/(?<=\.)\s+/);
const REMATE = FRASES[FRASES.length - 1];
const CUERPO = FRASES.slice(0, -1).join(" ");

export function CierreHero() {
  const monRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = window.setTimeout(() => {
      if (monRef.current) monRef.current.dataset.visible = "";
    }, 150);
    return () => window.clearTimeout(id);
  }, []);

  const srcSet = CORONA_IMG.anchos
    .map((w) => `${BASE}${CORONA_IMG.base}-${w}.webp ${w}w`)
    .join(", ");

  return (
    <section className="co-portada" aria-labelledby="co-portada-t">
      <div className="co-portada__izq">
        <h1 id="co-portada-t" className="co-titulo">
          <span className="co-titulo__obra">{FICHA.titulo}</span>
        </h1>
        <dl className="co-ficha co-ficha--pila">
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
      </div>

      <div ref={monRef} className="co-cierre__monumento co-portada__imagen">
        <img
          src={`${BASE}${CORONA_IMG.base}-1200.webp`}
          srcSet={srcSet}
          sizes="(min-width: 54rem) 38vw, 85vw"
          width={CORONA_IMG.width}
          height={CORONA_IMG.height}
          alt={CORONA_IMG.alt}
          loading="eager"
          fetchPriority="high"
          decoding="async"
        />
      </div>

      <div className="co-portada__der">
        <h2 className="co-portada__der-t">{EPILOGO.titulo}</h2>
        <p className="co-portada__der-p">{CUERPO}</p>
        <p className="co-portada__der-remate">{REMATE}</p>
      </div>
    </section>
  );
}

export function Cierre() {
  const secRef = useRef<HTMLElement>(null);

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
      { threshold: 0.35 },
    );
    items.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  const srcSet = CORONA_IMG.anchos
    .map((w) => `${BASE}${CORONA_IMG.base}-${w}.webp ${w}w`)
    .join(", ");

  return (
    <section
      ref={secRef}
      className="co-cierre"
      aria-label="Lo que permanece"
    >
      <div className="co-cierre__monumento" data-reveal>
        <img
          src={`${BASE}${CORONA_IMG.base}-1200.webp`}
          srcSet={srcSet}
          sizes="(min-width: 64rem) 34vw, 78vw"
          width={CORONA_IMG.width}
          height={CORONA_IMG.height}
          alt={CORONA_IMG.alt}
          loading="lazy"
          decoding="async"
        />
      </div>
    </section>
  );
}
