import type { Metadata } from "next";
import Link from "next/link";
import { ConceptHeader, KindTag } from "@/components/concepts/ConceptChrome";
import { Cierre, CierreHero } from "@/components/corona/Cierre";
import { Explorador } from "@/components/corona/Explorador";
import { CoronaPresion } from "@/components/corona/CoronaPresion";
import {
  COMPRENDER,
  CREDITOS,
  DOCUMENTADO,
  PUENTE,
} from "@/content/corona";
import { lora } from "@/lib/fonts/lora";
import "./corona.css";

export const metadata: Metadata = {
  title: "Cristo coronado de espinas, de Guido Reni — MANIFESTO",
  description:
    "Exploración visual de la pintura de Guido Reni. Tres descubrimientos en la imagen y una instalación interactiva sobre la presión invisible de la corona.",
  alternates: { canonical: "/conceptos/cristo-coronado" },
  robots: { index: false, follow: false },
  openGraph: {
    type: "article",
    locale: "es_ES",
    siteName: "MANIFESTO",
    title: "Cristo coronado de espinas — Guido Reni",
    description:
      "Contemplación, descubrimiento y presión. MANIFESTO explora la pintura de Reni.",
  },
};

export default function CristoCoronadoPage() {
  return (
    <div className={`mf-theme theme-corona ${lora.variable}`}>
      <ConceptHeader />

      <main>
        {/* ── Portada: pintura con revelación de luz + ficha + epilogo ── */}
        <CierreHero />

        {/* ── La mirada revela: exploración interactiva ──────────────── */}
        <Explorador />

        {/* ── Puente narrativo ────────────────── */}
        <section className="co-puente" aria-label="Puente narrativo">
          <p className="co-puente__antes">{PUENTE.antes}</p>
          <p className="co-puente__despues">{PUENTE.despues}</p>
        </section>

        {/* ── Acto III: El peso ──────────────── */}
        <CoronaPresion />

        {/* ── Acto IV: Lo que permanece ──────── */}
        <Cierre />

        {/* ── Comprender ─────────────────────── */}
        <section className="co-comprender" aria-labelledby="co-comp-t">
          <h2 id="co-comp-t" className="co-comprender__h">
            Comprender
          </h2>
          <dl className="co-comprender__lista">
            {COMPRENDER.map((item, i) => (
              <div key={i} className="co-comprender__item">
                <dt className="co-comprender__q">{item.pregunta}</dt>
                <dd className="co-comprender__a">{item.respuesta}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* ── Documentado (al final) ─────────── */}
        <section className="co-documental" aria-labelledby="co-doc-t">
          <header className="co-documental__cab">
            <KindTag tipo="hecho" />
            <h2 id="co-doc-t" className="co-documental__h">
              Lo que se sabe
            </h2>
          </header>
          <div className="co-documental__texto">
            {DOCUMENTADO.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </section>
      </main>

      {/* ── Créditos y pie ──────────────────── */}
      <footer className="co-footer">
        <div className="co-footer__inner">
          <section className="co-creditos" aria-labelledby="co-cred-t">
            <h2 id="co-cred-t" className="co-creditos__h">
              Imagen y créditos
            </h2>
            <p className="co-creditos__img">{CREDITOS.imagen}</p>
            <p className="co-creditos__nota">{CREDITOS.nota}</p>
            <ul className="co-creditos__fuentes">
              {CREDITOS.fuentes.map((f) => (
                <li key={f.href}>
                  <a href={f.href} target="_blank" rel="noopener noreferrer">
                    {f.label}
                  </a>
                </li>
              ))}
            </ul>
          </section>
          <nav className="co-footer__nav" aria-label="Navegación del sitio">
            <Link href="/" className="co-footer__link">
              MANIFESTO
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
