/**
 * La Madona de Portlligat · «Comprender la obra» — contenido documental (V2.8.1).
 *
 * Fuentes primarias (no Wikipedia):
 *  - Catálogo razonado, Fundació Gala-Salvador Dalí: ficha P 643 (CATALOGO)
 *  - Haggerty Museum of Art, Marquette University: ficha de colección + texto de sala (MUSEO)
 *  - Fundació Gala-Salvador Dalí, microsite dedicado: historia, simbología, itinerario (MICROSITIO)
 *  - Fundació Gala-Salvador Dalí: página general sobre la pintura de Dalí (PINTURA)
 *
 * Cada capítulo distingue DOCUMENTADO (lo que dice la fuente) de INTERPRETACIÓN (lectura de
 * MANIFESTO). Ninguna cita de Dalí se inventa: las que aparecen están tomadas de las fuentes
 * citadas, que a su vez las atribuyen a textos o entrevistas concretos.
 *
 * Aviso de versión: el microsite de la Fundació documenta sobre todo la SEGUNDA versión (c. 1950,
 * de gran formato, hoy en el Fukuoka Art Museum, Japón) — la que viajó, la que subieron con cuerdas
 * por la fachada de una galería de Nueva York, la que prestaron a Figueres en 2025. La obra que esta
 * página presenta es la PRIMERA versión (1949, P 643, Haggerty Museum, Milwaukee): mucho más pequeña,
 * la que Dalí llevó al Vaticano. Ningún dato de procedencia, exposición o viaje de la segunda versión
 * se traslada aquí a la primera: el capítulo 07 las separa con cuidado.
 */

export const FUENTES = {
  catalogo: { nombre: "Catálogo razonado, Fundació Gala-Salvador Dalí (P 643)", url: "https://catalogues.salvador-dali.org/catalogues/es/heritageobject/333-bc25/" },
  museo: { nombre: "Haggerty Museum of Art, Marquette University", url: "https://haggerty.zetcom.net/en/collection/item/943/" },
  micrositio: { nombre: "Fundació Gala-Salvador Dalí · microsite de la obra", url: "https://madona.salvador-dali.org/es/" },
  ampliada: { nombre: "Fundació Gala-Salvador Dalí · «La Madona ampliada»", url: "https://madona.salvador-dali.org/es/la-madona-ampliada/" },
  itinerario: { nombre: "Fundació Gala-Salvador Dalí · itinerario visual", url: "https://madona.salvador-dali.org/es/viatge/itinerario-visual/" },
  pintura: { nombre: "Fundació Gala-Salvador Dalí · Dalí, artista total: la pintura", url: "https://www.salvador-dali.org/es/dali-y-gala/dali-artista-total/pintura/" },
} as const;

export type Fuente = keyof typeof FUENTES;

export type Parrafo = { texto: string; fuentes?: Fuente[] };
export type Cita = { texto: string; atribucion: string; fuentes: Fuente[] };

export type Capitulo = {
  id: string;
  numero: string;
  titulo: string;
  entrada: string;
  documentado: Parrafo[];
  interpretacion?: Parrafo[];
  cita?: Cita;
  motivo: "aureola" | "corona" | "atomo" | "concha" | "huevo" | "horizonte" | "sello";
};

export const CAPITULOS: Capitulo[] = [
  {
    id: "nacimiento",
    numero: "01",
    titulo: "El nacimiento de la Madona",
    entrada: "En 1949 Dalí lleva a Roma una Madona diminuta. No busca solo admiración: busca un permiso.",
    documentado: [
      {
        texto:
          "El 23 de noviembre de 1949 el papa Pío XII recibe a Dalí en audiencia privada en el Vaticano. El pintor le presenta esta primera versión de La Madona de Portlligat, recién terminada. La prensa internacional —el Herald Tribune y otros diarios— cubre la visita esos mismos días; son las crónicas más antiguas que registra el catálogo razonado de la obra.",
        fuentes: ["catalogo", "micrositio"],
      },
      {
        texto:
          "Según la Fundació Gala-Salvador Dalí, con esa visita Dalí buscaba el permiso de la Iglesia para casarse con Gala, de quien aún no era marido religioso.",
        fuentes: ["micrositio"],
      },
      {
        texto:
          "Esta primera versión es pequeña: 49,5 × 38,3 cm. Solo un año después, en el verano de 1950, Dalí se encierra cinco meses en su estudio de Portlligat para ampliarla a una versión monumental, de formato mucho mayor. Son dos cuadros distintos con la misma composición: la segunda versión —hoy en el Fukuoka Art Museum, Japón— no es la que el papa vio en 1949, y no es la que documenta esta página. Esta ficha y su instalación interpretan la que conserva el Haggerty Museum of Art de Milwaukee, con el número de catálogo P 643.",
        fuentes: ["catalogo", "micrositio", "museo"],
      },
      {
        texto:
          "El contexto es el del giro clásico de Dalí en estos años: instalado en Estados Unidos desde 1940, ya en 1941 se presentaba, en el catálogo de su exposición en la Julien Levy Gallery de Nueva York, como defensor del clasicismo renacentista. En 1951 publicará su Manifiesto místico, que explica la entrada de Vírgenes, Niños y crucifixiones en su pintura de estos años.",
        fuentes: ["pintura"],
      },
    ],
    interpretacion: [
      {
        texto:
          "Esta precisión temporal importa: casi todas las fotografías célebres asociadas a esta Madona —la que sube por una grúa en Nueva York, la que cruza el Atlántico, la que viajó a Japón— pertenecen a la segunda versión, no a la que aquí se presenta.",
      },
    ],
    motivo: "aureola",
  },
  {
    id: "gala",
    numero: "02",
    titulo: "Gala y la imagen de la Virgen",
    entrada: "La modelo no es anónima. Es su mujer.",
    documentado: [
      {
        texto:
          "Dalí conoce a Gala en el verano de 1929, en Cadaqués. El propio pintor reconoció en varias ocasiones que fue decisiva en su giro hacia la pintura clásica de los años cuarenta.",
        fuentes: ["pintura"],
      },
      {
        texto:
          "Según la Fundació, en esta etapa mística Gala adopta el arquetipo de la Virgen María en la obra de Dalí.",
        fuentes: ["micrositio"],
      },
    ],
    cita: {
      texto: "cuyo modelo ha sido mi mujer […] virtud, fuerza espiritual, color, geología",
      atribucion: "Salvador Dalí, entrevista en Destino, 1950",
      fuentes: ["micrositio"],
    },
    interpretacion: [
      {
        texto:
          "La Fundació describe este proceso como una «santificación» de Gala, elevada al estatus de madona: es una lectura de la Fundació sobre la intención de Dalí, no una declaración documentada del propio pintor sobre esta pintura en concreto.",
      },
      {
        texto:
          "La instalación de esta página deja vacío el lugar exacto donde la pintura sitúa a Gala como Virgen. Convertir a una persona real en imagen sagrada es, precisamente, el gesto que la obra pone en juego — y el que MANIFESTO decide no rellenar.",
      },
    ],
    motivo: "corona",
  },
  {
    id: "atomo",
    numero: "03",
    titulo: "Ciencia, átomos y espiritualidad",
    entrada: "Los cuerpos se abren como si una explosión los atravesara. Dalí tenía un nombre para eso.",
    documentado: [
      {
        texto:
          "Dalí llamó a esta etapa «misticismo nuclear». Según el propio pintor, recogido por Alain Bosquet en sus Entretiens (1966) y por Louis Pauwels/André Parinaud en Confesiones inconfesables (1973), tras Hiroshima y Nagasaki (1945) el átomo se convirtió en su principal foco de interés artístico y filosófico.",
        fuentes: ["micrositio"],
      },
      {
        texto:
          "El texto de sala del Haggerty Museum (exposición «HMA DNA: Collection Highlights», 2016) describe la fragmentación de las figuras y la arquitectura de esta pintura como una evocación de una explosión atómica, que Dalí asocia a la transformación física y espiritual de la Virgen con el Niño.",
        fuentes: ["museo"],
      },
      {
        texto:
          "La Fundació añade que los objetos que levitan en la composición —las piezas de arquitectura, la concha, el huevo— aluden a la desmaterialización de la materia y a la discontinuidad atómica. En 1951 Dalí publicó su Manifiesto místico, donde desarrolla este cruce entre religión, ciencia y clasicismo.",
        fuentes: ["micrositio", "pintura"],
      },
    ],
    motivo: "atomo",
  },
  {
    id: "simbolos",
    numero: "04",
    titulo: "Un lenguaje de símbolos",
    entrada: "Nada flota por casualidad. Cada objeto suspendido tiene, para Dalí o para quien lo documenta, un porqué.",
    documentado: [
      {
        texto:
          "Según el Haggerty Museum, la obra usa iconografía cristiana tradicional: el pez remite a Cristo, las conchas aluden a la peregrinación o al bautismo, y los limones simbolizan la fidelidad en el amor. El mismo museo señala que la concha y el huevo remiten al Retablo de Montefeltro de Piero della Francesca.",
        fuentes: ["museo"],
      },
      {
        texto:
          "El microsite de la Fundació documenta, además, otros tres elementos: el cesto de pan situado en el pecho del Niño, que Dalí describe como «núcleo vital y místico» y que la Fundació lee como alusión a la Eucaristía; el erizo de mar, «metáfora del cosmos y de la perfección divina» en palabras de Dalí; y la arcada central, que el propio pintor sitúa «en medio de mi paisaje».",
        fuentes: ["micrositio"],
      },
      {
        texto:
          "El huevo suspendido en el casquete absidal es el punto en que ambas fuentes coinciden: las dos lo leen como una referencia directa al retablo de Piero della Francesca (capítulo 05).",
        fuentes: ["museo", "micrositio"],
      },
    ],
    motivo: "concha",
  },
  {
    id: "renacimiento",
    numero: "05",
    titulo: "Herencia del Renacimiento",
    entrada: "Dalí quería ser un clásico con herramientas del siglo veinte.",
    documentado: [
      {
        texto:
          "El huevo suspendido remite al Retablo de Montefeltro (h. 1472) de Piero della Francesca, pintor al que Dalí llamaba «el divino Piero della Francesca».",
        fuentes: ["micrositio"],
      },
      {
        texto:
          "Según la Fundació, las cortinas verdes y rojas que enmarcan la escena evocan la Madonna Sixtina de Rafael.",
        fuentes: ["micrositio"],
      },
      {
        texto:
          "Este regreso al Renacimiento no es solo temático: ya en 1941, en el catálogo de su exposición en la Julien Levy Gallery de Nueva York, Dalí se presentaba como defensor del clasicismo renacentista y de la proporción áurea, varios años antes de pintar esta Madona.",
        fuentes: ["pintura"],
      },
    ],
    cita: {
      texto: "Necesito el localismo de Portlligat como Rafael necesitaba el de Urbino, para llegar a lo universal por el camino de lo particular",
      atribucion: "Salvador Dalí, citado por la Fundació Gala-Salvador Dalí",
      fuentes: ["micrositio"],
    },
    motivo: "huevo",
  },
  {
    id: "portlligat",
    numero: "06",
    titulo: "Portlligat",
    entrada: "El paisaje no es inventado. Se ve desde la ventana de su estudio.",
    documentado: [
      {
        texto:
          "Portlligat es una cala real de la Costa Brava, junto a Cadaqués, donde Dalí y Gala vivieron la mayor parte de su vida adulta, en una casa construida a partir de varias cabañas de pescadores.",
        fuentes: ["micrositio"],
      },
      {
        texto:
          "La Fundació describe el lugar como «un paraíso personal» para Dalí, y recoge una declaración suya de 1957 que lo llama lugar de «realizaciones».",
        fuentes: ["micrositio"],
      },
      {
        texto:
          "El paisaje de la pintura —la bahía, las montañas al fondo— es el que se veía desde su estudio junto al mar; el propio estudio, según la Fundació, se convierte en escenario de la obra.",
        fuentes: ["micrositio"],
      },
    ],
    interpretacion: [
      {
        texto:
          "La arquitectura fragmentada de la instalación flota sobre ese mismo horizonte de bahía y montaña: un lugar real sosteniendo una escena que ya no obedece a la física.",
      },
    ],
    motivo: "horizonte",
  },
  {
    id: "procedencia",
    numero: "07",
    titulo: "Procedencia y legado",
    entrada: "Mientras su gemela mayor viajaba por el mundo, esta se quedó, discreta, en Milwaukee.",
    documentado: [
      {
        texto:
          "Esta primera versión (1949, P 643): óleo sobre tela, 49,5 × 38,3 cm, firmada y fechada «Dalí 1949» en el ángulo inferior derecho. Pertenece al Haggerty Museum of Art, Marquette University, Milwaukee (número de registro 59.9), donación de Mr. y Mrs. Ira Haupt.",
        fuentes: ["catalogo", "museo"],
      },
      {
        texto:
          "El catálogo razonado documenta catorce exposiciones entre 1964 y 2010 —entre ellas Nueva York (1964), el Centre Pompidou de París (1979-1980), Tokio e Hiroshima (1982), Madrid (1983), Stuttgart (1989), Montreal (1990), Barcelona (1996), la Tate Gallery Liverpool (1998-1999), Venecia (2004-2005) y el High Museum of Art de Atlanta (2010-2011)—; el propio Haggerty Museum añade exposiciones más recientes, entre 2011 y 2025, varias de ellas en su propia sede.",
        fuentes: ["catalogo", "museo"],
      },
      {
        texto:
          "La segunda versión (h. 1950) es una pintura distinta, de formato monumental, que Dalí pintó en Portlligat durante cinco meses. Se presentó por primera vez en la Carstairs Gallery de Nueva York en 1950 —tan grande que, según la Fundació, hubo que subirla con cuerdas por la fachada del edificio, episodio fotografiado por Mark Kauffman para la revista Life—, debutó en Europa en la Galerie André Weil de París (1951) y en España en la I Bienal Hispanoamericana de Arte (1952). Una gira italiana de 1954 la llevó a la ruinosa Sala delle Cariatidi del Palazzo Reale de Milán, que la Fundació cita como inspiración para el Teatro-Museo Dalí de Figueres. Japón la adquirió en 1986; hoy pertenece al Fukuoka Art Museum, que la prestó excepcionalmente al Teatro-Museo Dalí de Figueres entre septiembre de 2025 y febrero de 2026 —su primer regreso a España en setenta y tres años.",
        fuentes: ["micrositio"],
      },
    ],
    interpretacion: [
      {
        texto:
          "Esa pintura mayor se volvió una de las obras más viajadas del último Dalí. Esta, la modesta, la que llegó a Roma en 1949, se quedó callada en Milwaukee. Es de esta de la que trata la página.",
      },
    ],
    motivo: "sello",
  },
];
