export type Lang = "en" | "es";
export type CatalogCategory = "project" | "research" | "note" | "coursework";
export type CatalogStatus = "live" | "active" | "published" | "planned";

export type CatalogItem = {
  id: string;
  number: string;
  year: string;
  category: CatalogCategory;
  status: CatalogStatus;
  href?: string;
  external?: boolean;
  secondaryHref?: string;
  secondaryLabel?: Record<Lang, string>;
  title: Record<Lang, string>;
  summary: Record<Lang, string>;
  tags: string[];
  body?: Record<Lang, string[]>;
};

export const CATALOG_ITEMS: CatalogItem[] = [
  {
    id: "pricing-lab",
    number: "01",
    year: "2026",
    category: "research",
    status: "live",
    href: "/lab",
    title: {
      en: "Pricing & Consumer Markets Lab",
      es: "Laboratorio de precios y mercados",
    },
    summary: {
      en: "Interactive notebook sparked by AP Macroeconomics and Marketing — comparing nominal USD prices vs. local median work-hour burden for identical digital goods across six markets.",
      es: "Cuaderno interactivo nacido de AP Macroeconomía y Marketing: compara precios nominales en USD frente a horas locales de trabajo para los mismos bienes digitales en seis mercados.",
    },
    tags: ["AP Macro", "Interactive", "Data", "Economics"],
  },
  {
    id: "personal-site",
    number: "02",
    year: "2026",
    category: "project",
    status: "live",
    title: {
      en: "likainuo.com — Personal Home & Design System",
      es: "likainuo.com — Sitio personal y sistema visual",
    },
    summary: {
      en: "Hand-built static foundation in HTML, CSS, and vanilla JS integrated into Next.js on Vercel — bilingual EN/ES switching, scroll-driven hero state machine, and privacy-guarded media.",
      es: "Base hecha a mano en HTML, CSS y JavaScript puro integrada en Next.js sobre Vercel: cambio bilingüe EN/ES, héroe interactivo al desplazarse y privacidad para álbumes familiares.",
    },
    tags: ["HTML / CSS / JS", "Next.js", "Vercel", "i18n"],
    secondaryHref: "/",
    secondaryLabel: {
      en: "Visit Home ↗",
      es: "Ir al inicio ↗",
    },
    body: {
      en: [
        "Built from scratch to create a personal home page that sounds honest rather than templated. The static core stays lightweight and dependency-free, while Next.js handles sub-pages like /lab and /catalog.",
        "Key technical pieces: responsive typography tuned across desktop and 390px mobile screens, bilingual English/Spanish translation with persistent preference, keyboard-accessible photo lightboxes, and explicit search-engine privacy rules (robots.txt + noindex) for family photos.",
      ],
      es: [
        "Construido desde cero para tener una página personal honesta en lugar de una plantilla genérica. La base estática se mantiene ligera, mientras Next.js gestiona subpáginas como /lab y /catalog.",
        "Detalles técnicos: tipografía adaptable a escritorio y móvil de 390 px, traducción bilingüe inglés/español con preferencia persistente, galería navegable por teclado y reglas de privacidad (robots.txt + noindex) para fotos familiares.",
      ],
    },
  },
  {
    id: "ap-csp",
    number: "03",
    year: "2026",
    category: "coursework",
    status: "active",
    title: {
      en: "AP Computer Science Principles — Coursework",
      es: "AP Principios de Informática — Trabajo de curso",
    },
    summary: {
      en: "Program design, modular decomposition, edge-case testing, and data abstraction at Providence High School — building toward AP Computer Science A (Java) in 11th grade.",
      es: "Diseño de programas, descomposición modular, pruebas de casos límite y abstracción de datos en Providence High — preparando el salto a AP CS A (Java) en 11.º grado.",
    },
    tags: ["Python", "Algorithms", "AP CSP", "10th Grade"],
    body: {
      en: [
        "My favorite class in 10th grade. Rather than memorizing syntax, the class focuses on breaking open-ended problems into clean modular functions, verifying boundary cases, and documenting how data flows through a program.",
        "For 11th grade (2027–2028), I am continuing directly into AP Computer Science A (Java) alongside NC Math 3 & 4 Honors and Chemistry I Honors.",
      ],
      es: [
        "Mi clase favorita de 10.º grado. En lugar de memorizar sintaxis, se centra en dividir problemas abiertos en funciones modulares claras, comprobar casos límite y documentar cómo fluyen los datos.",
        "Para 11.º grado (2027–2028), continuaré directamente con AP Computer Science A (Java) junto con Matemáticas NC 3 y 4 Honors y Química I Honors.",
      ],
    },
  },
  {
    id: "note-defense",
    number: "04",
    year: "2026",
    category: "note",
    status: "published",
    title: {
      en: "Note 01 — On Playing Defense",
      es: "Nota 01 — Sobre jugar de defensa",
    },
    summary: {
      en: "Five seasons as a defender taught me that the quietest job on the field is reading the whole picture — the same patience I learned on a Go board.",
      es: "Cinco temporadas de defensa me enseñaron que el trabajo más silencioso exige ver todo el campo, la misma paciencia que aprendí en el tablero de Go.",
    },
    tags: ["Essay", "Soccer", "Go / Weiqi"],
    body: {
      en: [
        "Whenever my team scored, the camera followed the striker. I liked staying back near the halfway line — watching who left their space open, cutting off the passing lane before the ball arrived, and letting my teammates play forward without worrying about what was behind them.",
        "Go feels the same way: one board, long silence, looking three moves ahead instead of chasing the loud move right in front of you. Good defense rarely makes the highlight clip, but everything else depends on it.",
      ],
      es: [
        "Cuando el equipo marcaba gol, las cámaras seguían al delantero. A mí me gustaba quedarme cerca del medio campo: ver quién dejaba un espacio abierto, cortar la línea de pase antes de que llegara el balón y dejar que mis compañeros atacaran tranquilos.",
        "El Go se siente igual: un tablero, largos silencios y mirar tres jugadas adelante en lugar de perseguir el movimiento más llamativo. Una buena defensa casi nunca sale en el resumen, pero sostiene todo lo demás.",
      ],
    },
  },
  {
    id: "note-six-prices",
    number: "05",
    year: "2026",
    category: "note",
    status: "published",
    title: {
      en: "Note 02 — One File, Six Prices",
      es: "Nota 02 — Un archivo, seis precios",
    },
    summary: {
      en: "Why a digital game with near-zero marginal cost still demands 2× to 6× more work hours in lower-wage markets.",
      es: "Por qué un videojuego digital con costo marginal casi nulo aún exige entre 2 y 6 veces más horas de trabajo en mercados de menores ingresos.",
    },
    tags: ["Essay", "Economics", "Pricing"],
    secondaryHref: "/lab",
    secondaryLabel: {
      en: "Open Pricing Lab ↗",
      es: "Abrir laboratorio ↗",
    },
    body: {
      en: [
        "In AP Macroeconomics we talk about elasticity and purchasing power as curves on a whiteboard. It clicked for me when I compared digital game stores in Charlotte and Changzhou: the exact same download is discounted roughly 38% in USD terms in China, yet still takes more than twice as many median work hours to earn.",
        "Publishers face a real constraint: cut regional prices too far on tradable keys and gray-market arbitrage drains high-price regions; cut too little and lower-wage players are priced out entirely. That tension is what I am exploring next with historical data.",
      ],
      es: [
        "En AP Macroeconomía la elasticidad y la paridad de poder adquisitivo parecen solo curvas en la pizarra. Todo cobró sentido al comparar tiendas digitales entre Charlotte y Changzhou: la misma descarga cuesta alrededor de un 38 % menos en dólares en China, pero aún exige más del doble de horas medianas de trabajo.",
        "Los editores enfrentan un dilema real: si bajan demasiado el precio en claves transferibles, el arbitraje gris desvía ventas desde mercados caros; si bajan poco, dejan fuera a los jugadores locales. Esa tensión es lo que quiero analizar con datos históricos.",
      ],
    },
  },
  {
    id: "note-six-schools",
    number: "06",
    year: "2026",
    category: "note",
    status: "published",
    title: {
      en: "Note 03 — Six Schools, Three Cities",
      es: "Nota 03 — Seis escuelas, tres ciudades",
    },
    summary: {
      en: "Walking into a new classroom where nobody knows your name, and letting steady, unhurried work do the talking.",
      es: "Entrar en un aula nueva donde nadie sabe tu nombre y dejar que el trabajo constante hable por ti.",
    },
    tags: ["Essay", "Reflection", "Growth"],
    body: {
      en: [
        "Changing schools from Changzhou to Sacramento to Charlotte meant starting from zero more than once. In 9th grade, English literature was my hardest class and my lowest grade.",
        "Instead of pretending it was easy, I showed up every day, turned in every assignment on time, and took the slow route up. By 10th grade, English became an A and my first ACT sitting came back 34 (STEM 35). Slow still counts.",
      ],
      es: [
        "Cambiar de escuela desde Changzhou hasta Sacramento y luego Charlotte significó empezar de cero varias veces. En 9.º grado literatura inglesa fue mi materia más difícil y mi calificación más baja.",
        "En lugar de fingir que era fácil, asistí cada día, entregué cada tarea a tiempo y subí paso a paso. En 10.º grado llegué a A en inglés y saqué 34 en mi primer ACT (STEM 35). Ir despacio también cuenta.",
      ],
    },
  },
  {
    id: "resume-pdf",
    number: "07",
    year: "2026",
    category: "coursework",
    status: "published",
    href: "/kainuo/Kainuo_Li_Resume.pdf",
    external: true,
    title: {
      en: "Academic & Activity Resume (1-Page PDF)",
      es: "Currículum académico y actividades (PDF, 1 pág.)",
    },
    summary: {
      en: "Concise one-page record of education across Providence High and BIS Charlotte, ACT 34 (STEM 35), AP/Honors coursework, projects, and athletics/Go history.",
      es: "Resumen de una página con formación en Providence High y BIS Charlotte, ACT 34 (STEM 35), cursos AP/Honors, proyectos y trayectoria deportiva/Go.",
    },
    tags: ["PDF", "Profile", "ACT 34"],
  },
  {
    id: "ppp-study-2027",
    number: "08",
    year: "2026–2027",
    category: "research",
    status: "planned",
    title: {
      en: "Digital Goods & PPP Convergence Study",
      es: "Estudio de bienes digitales y convergencia PPP",
    },
    summary: {
      en: "Upcoming independent Python research paper collecting multi-year regional storefront price series (2015–2026) and testing divergence against World Bank PPP factors.",
      es: "Próximo trabajo independiente en Python que recopila series históricas de precios regionales (2015–2026) y contrasta la divergencia con factores PPP del Banco Mundial.",
    },
    tags: ["Python", "World Bank PPP", "Independent Research"],
    secondaryHref: "/lab",
    secondaryLabel: {
      en: "See Interactive Prototype ↗",
      es: "Ver prototipo interactivo ↗",
    },
    body: {
      en: [
        "Status: In design. The interactive Pricing Lab (/lab) tests the basic economic intuition with illustrative benchmarks; this follow-up study will replace illustrative snapshots with longitudinal public datasets.",
        "Planned methodology: assemble a 2015–2026 panel of regional digital storefront prices across games and subscriptions, merge World Bank PPP conversion factors and ILO wage series in Python, and measure how regional discounting responds to exchange-rate shocks.",
      ],
      es: [
        "Estado: En diseño. El Laboratorio de Precios (/lab) prueba la intuición básica con referencias ilustrativas; este estudio reemplazará esos ejemplos por series longitudinales públicas.",
        "Metodología prevista: reunir un panel 2015–2026 de precios regionales en tiendas digitales, cruzar factores PPP del Banco Mundial y salarios medianos en Python, y medir cómo responden los descuentos regionales a cambios cambiarios.",
      ],
    },
  },
];
