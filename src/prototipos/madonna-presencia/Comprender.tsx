/**
 * La Madona de Portlligat · «Comprender la obra» (V3.3 «Siete revelaciones») — sección documental
 * fuera del recorrido cinematográfico. Siete capítulos: historia, Gala, ciencia y misticismo,
 * símbolos, herencia renacentista, Portlligat y procedencia/legado. Cada capítulo separa
 * DOCUMENTADO (fuentes primarias citadas) de INTERPRETACIÓN (lectura de MANIFESTO).
 *
 * Cada capítulo se lee en tres niveles, todos sin JS (CSS puro, `:target` + `:has()` para marcar
 * el capítulo activo en el índice): REVELACIÓN (numeración, título, frase editorial — la `entrada`
 * ya existente), LECTURA ESENCIAL (el primer párrafo documentado en voz alta, el resto a su ritmo,
 * siempre visible) y PROFUNDIZACIÓN (cita/interpretación y fuentes, con un solo clic cuando aplica).
 *
 * No depende de la instalación 3D ni de `reproduccion.ts`: es contenido estático, sin JS de
 * animación propio. Enlazada desde el «Ficha e interpretación» de `Presencia.tsx` (ancla #comprender).
 */
import { CAPITULOS, FUENTES, type Fuente, type Capitulo } from "./comprenderDatos";
import { lora } from "@/lib/fonts/lora";
import "./comprender.css";

function Motivo({ tipo }: { tipo: Capitulo["motivo"] }) {
  const comun = { width: 44, height: 44, viewBox: "0 0 44 44", "aria-hidden": true as const, className: "cp-motivo__svg" };
  switch (tipo) {
    case "aureola":
      return (
        <svg {...comun}>
          <circle cx="22" cy="22" r="7" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
            const rad = (a * Math.PI) / 180;
            const x1 = 22 + Math.cos(rad) * 11;
            const y1 = 22 + Math.sin(rad) * 11;
            const x2 = 22 + Math.cos(rad) * 19;
            const y2 = 22 + Math.sin(rad) * 19;
            return <line key={a} x1={x1} y1={y1} x2={x2} y2={y2} />;
          })}
        </svg>
      );
    case "corona":
      return (
        <svg {...comun}>
          <path d="M6 28 A16 16 0 0 1 38 28" />
          <circle cx="22" cy="10" r="1.6" fill="currentColor" stroke="none" />
          <circle cx="10" cy="16" r="1.2" fill="currentColor" stroke="none" />
          <circle cx="34" cy="16" r="1.2" fill="currentColor" stroke="none" />
        </svg>
      );
    case "atomo":
      return (
        <svg {...comun}>
          <circle cx="22" cy="22" r="2.2" fill="currentColor" stroke="none" />
          <ellipse cx="22" cy="22" rx="18" ry="7" />
          <ellipse cx="22" cy="22" rx="18" ry="7" transform="rotate(60 22 22)" />
          <ellipse cx="22" cy="22" rx="18" ry="7" transform="rotate(120 22 22)" />
        </svg>
      );
    case "concha":
      return (
        <svg {...comun}>
          <path d="M22 36 C10 36 6 24 9 16 C12 9 32 9 35 16 C38 24 34 36 22 36 Z" />
          {[-14, -7, 0, 7, 14].map((x) => (
            <line key={x} x1="22" y1="34" x2={22 + x} y2="12" />
          ))}
        </svg>
      );
    case "huevo":
      return (
        <svg {...comun}>
          <line x1="22" y1="4" x2="22" y2="14" />
          <ellipse cx="22" cy="27" rx="9" ry="12" />
        </svg>
      );
    case "horizonte":
      return (
        <svg {...comun}>
          <line x1="4" y1="26" x2="40" y2="26" />
          <path d="M8 26 L17 13 L24 26" />
          <path d="M4 33 Q11 30 18 33 T32 33 T40 33" />
        </svg>
      );
    case "sello":
      return (
        <svg {...comun}>
          <circle cx="22" cy="22" r="15" />
          <circle cx="22" cy="22" r="9" />
          <path d="M22 7 V13 M22 31 V37 M7 22 H13 M31 22 H37" />
        </svg>
      );
    default:
      return null;
  }
}

function Fuentes({ claves }: { claves: Fuente[] }) {
  const unicas = Array.from(new Set(claves));
  if (!unicas.length) return null;
  return (
    <div className="cp-fuentes">
      <p className="cp-fuentes__k">Fuentes</p>
      <ul>
        {unicas.map((k) => (
          <li key={k}>
            <a href={FUENTES[k].url} target="_blank" rel="noopener noreferrer">{FUENTES[k].nombre}</a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function CapituloArt({ c, indice }: { c: Capitulo; indice: number }) {
  const par = indice % 2 === 1;
  const esApertura = indice === 0;
  const esCierre = indice === CAPITULOS.length - 1;
  // Ritmo editorial: un capítulo con cita o interpretación gana la columna lateral asimétrica;
  // uno que sea solo documentación corre a todo el ancho de lectura, sin partir la columna en dos.
  const tieneLateral = Boolean(c.cita || c.interpretacion);
  const fuentesCap: Fuente[] = [
    ...c.documentado.flatMap((p) => p.fuentes ?? []),
    ...(c.cita?.fuentes ?? []),
  ];
  // Lectura esencial: el primer párrafo documentado lleva más peso tipográfico (la idea central,
  // en voz alta); el resto sostiene la profundización al mismo ritmo de siempre.
  const [lead, ...resto] = c.documentado;

  return (
    <article
      id={`cp-${c.id}`}
      className={[
        "cp-cap",
        par && "cp-cap--b",
        !tieneLateral && "cp-cap--pleno",
        esApertura && "cp-cap--apertura",
        esCierre && "cp-cap--cierre",
      ].filter(Boolean).join(" ")}
      aria-labelledby={`cp-${c.id}-t`}
    >
      {/* Nivel 1 — Revelación: numeración, título, idea central en una frase. */}
      <header className="cp-cap__revelacion">
        <div className="cp-cap__motivo" aria-hidden="true"><Motivo tipo={c.motivo} /></div>
        <p className="cp-cap__serie" aria-hidden="true">
          {c.numero}<span className="cp-cap__serie-total"> / {String(CAPITULOS.length).padStart(2, "0")}</span>
        </p>
        <h3 id={`cp-${c.id}-t`} className="cp-cap__t">{c.titulo}</h3>
        <p className="cp-cap__entrada">{c.entrada}</p>
      </header>

      <div className="cp-cap__cuerpo">
        {/* Nivel 2 — Lectura esencial: siempre visible, sin clics. */}
        <section aria-label="Documentado" className="cp-cap__esencial">
          <p className="cp-rotulo">Documentado</p>
          <p className="cp-p cp-p--lead">{lead.texto}</p>
          {/* Nivel 3 — Profundización: el resto del texto histórico, igual de accesible. */}
          {resto.map((p, i) => (
            <p className="cp-p" key={i}>{p.texto}</p>
          ))}
          {!tieneLateral && <Fuentes claves={fuentesCap} />}
        </section>

        {tieneLateral && (
          <aside className="cp-cap__lateral">
            {c.cita && (
              <blockquote className="cp-cita">
                <p>“{c.cita.texto}”</p>
                <cite>— {c.cita.atribucion}</cite>
              </blockquote>
            )}

            {c.interpretacion && (
              esCierre ? (
                // Capítulo de cierre: la interpretación es la última palabra de la sección, a la
                // vista — no tiene sentido guardar el cierre detrás de un clic.
                <div className="cp-cierre">
                  <p className="cp-rotulo cp-rotulo--int">Interpretación</p>
                  {c.interpretacion.map((p, i) => (
                    <p className="cp-p cp-cierre__texto" key={i}>{p.texto}</p>
                  ))}
                </div>
              ) : (
                <details className="cp-interp">
                  <summary>
                    <span className="cp-rotulo cp-rotulo--int">Interpretación</span> Lectura de MANIFESTO
                  </summary>
                  <div className="cp-interp__cuerpo">
                    {c.interpretacion.map((p, i) => (
                      <p className="cp-p" key={i}>{p.texto}</p>
                    ))}
                  </div>
                </details>
              )
            )}

            <Fuentes claves={fuentesCap} />
          </aside>
        )}
      </div>

      {!esCierre && (
        <a className="cp-cap__volver" href="#comprender">↑ Volver al índice</a>
      )}
    </article>
  );
}

export function Comprender() {
  return (
    <section id="comprender" className={`cp ${lora.variable}`} aria-labelledby="cp-titulo">
      <header className="cp-intro">
        <p className="cp-intro__k">MANIFESTO · Fuera del recorrido</p>
        <h2 id="cp-titulo" className="cp-intro__t">Comprender la obra</h2>
        <p className="cp-intro__lead">
          La instalación interpreta; esto documenta. Siete revelaciones sobre La Madona de Portlligat
          (primera versión, 1949), con fuentes primarias citadas en cada capítulo.
        </p>
        <nav className="cp-indice" aria-label="Capítulos">
          <ol>
            {CAPITULOS.map((c) => (
              <li key={c.id}>
                <a href={`#cp-${c.id}`}><span className="cp-indice__n">{c.numero}</span> {c.titulo}</a>
              </li>
            ))}
          </ol>
        </nav>
      </header>

      <div className="cp-capitulos">
        {CAPITULOS.map((c, i) => <CapituloArt c={c} indice={i} key={c.id} />)}
      </div>
    </section>
  );
}
