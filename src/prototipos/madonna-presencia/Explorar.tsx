"use client";
import { useEffect, useState } from "react";
import { resolverReproduccion, type Reproduccion } from "./reproduccion";
import { REGISTRO } from "./correspondencia";
import { cormorant } from "@/lib/fonts/cormorant";
import { lora } from "@/lib/fonts/lora";
import "./explorar.css";

type Lectura = {
  id: string;
  titulo: string;
  entrada: string;
  texto: string;
  capitulo: { id: string; titulo: string };
  region: { x: string; y: string; w: string; h: string };
};

const LECTURAS: Lectura[] = [
  {
    id: "arquitectura",
    titulo: "Arquitectura fragmentada",
    entrada: "Los fragmentos que flotan",
    texto:
      "Nueve piezas de piedra suspendidas sobre el mar. Tras Hiroshima, Dalí declaró el átomo " +
      "como su principal interés artístico: las figuras y la arquitectura se descomponen como si " +
      "una fuerza invisible las atravesara. Lo que parece destrucción es, para él, transformación " +
      "espiritual — el Manifiesto místico de 1951 lo explicará por escrito.",
    capitulo: { id: "atomo", titulo: "Ciencia, átomos y espiritualidad" },
    region: { x: "4%", y: "2%", w: "92%", h: "90%" },
  },
  {
    id: "gala",
    titulo: "Gala y la ausencia",
    entrada: "El centro de la composición",
    texto:
      "En el centro de la pintura, Gala aparece como la Virgen con el Niño. Dalí no la imaginó: " +
      "la pintó como la veía. La instalación de MANIFESTO deja ese lugar deliberadamente vacío — " +
      "lo que has recorrido o recorrerás es el espacio que ella ocupa en la composición original.",
    capitulo: { id: "gala", titulo: "Gala y la imagen de la Virgen" },
    region: { x: "26%", y: "22%", w: "48%", h: "50%" },
  },
  {
    id: "simbolos",
    titulo: "Concha y huevo",
    entrada: "Las referencias renacentistas",
    texto:
      "En la parte superior de la composición, un huevo pende de una concha. Ambas fuentes " +
      "primarias lo leen como una referencia directa al Retablo de Montefeltro de Piero della " +
      "Francesca, a quien Dalí llamaba «el divino Piero». La concha, además, alude a la " +
      "peregrinación o al bautismo.",
    capitulo: { id: "renacimiento", titulo: "Herencia del Renacimiento" },
    region: { x: "22%", y: "0%", w: "56%", h: "28%" },
  },
  {
    id: "paisaje",
    titulo: "Paisaje de Portlligat",
    entrada: "La bahía real",
    texto:
      "El paisaje no es inventado. Es la bahía de Portlligat, junto a Cadaqués, donde Dalí y " +
      "Gala vivieron la mayor parte de su vida. Las montañas, el mar y la luz son los que se " +
      "veían desde su estudio — el propio estudio se convierte en escenario de la obra.",
    capitulo: { id: "portlligat", titulo: "Portlligat" },
    region: { x: "2%", y: "14%", w: "96%", h: "34%" },
  },
];

export function Explorar() {
  const [activa, setActiva] = useState(0);
  const [repro, setRepro] = useState<Reproduccion>(() => ({ estado: "sin" }));

  useEffect(() => {
    resolverReproduccion().then(setRepro);
  }, []);

  const lectura = LECTURAS[activa];
  const conPintura = repro.estado === "integra";

  return (
    <section
      id="explorar"
      className={`ex ${cormorant.variable} ${lora.variable}`}
      aria-labelledby="ex-titulo"
    >
      <header className="ex-intro">
        <p className="ex-kicker">MANIFESTO · Exploración guiada</p>
        <h2 id="ex-titulo" className="ex-titulo">Explorar la obra</h2>
        <p className="ex-lead">
          Cuatro lecturas sobre los elementos de la composición. Cada una conecta lo que ves
          en la pintura con lo que las fuentes documentan.
        </p>
      </header>

      <div className="ex-escena">
        {conPintura && (
          <div className="ex-pintura" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="ex-pintura__img"
              src={repro.src}
              width={REGISTRO.ancho}
              height={REGISTRO.alto}
              alt=""
              draggable={false}
            />
            <div
              className="ex-marco"
              style={{
                left: lectura.region.x,
                top: lectura.region.y,
                width: lectura.region.w,
                height: lectura.region.h,
              }}
            />
          </div>
        )}

        <div className="ex-contenido">
          <nav className="ex-nav" aria-label="Lecturas de la obra">
            {LECTURAS.map((l, i) => (
              <button
                key={l.id}
                type="button"
                className="ex-nav__btn"
                aria-pressed={i === activa}
                onClick={() => setActiva(i)}
              >
                <span className="ex-nav__n" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                {l.titulo}
              </button>
            ))}
          </nav>
          <div className="ex-lectura">
            <p className="ex-lectura__k">{lectura.entrada}</p>
            <h3 className="ex-lectura__t">{lectura.titulo}</h3>
            <p className="ex-lectura__texto">{lectura.texto}</p>
            <a className="ex-lectura__enlace" href={`#cp-${lectura.capitulo.id}`}>
              Leer: {lectura.capitulo.titulo} →
            </a>
          </div>
        </div>
      </div>

      <p className="ex-puente">
        Los siete capítulos que siguen documentan la historia, los símbolos y el contexto
        de esta obra con fuentes primarias citadas en cada afirmación.
      </p>
    </section>
  );
}
