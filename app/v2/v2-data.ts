export type Lang = "en" | "es";

export interface FolderItem {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  tag: string;
  color: string;
  colorDark: string;
  slot: string;
  href?: string;
  external?: boolean;
  summary: string;
  detail: string;
  chips: string[];
  sheets: [string, string, string];
}

export interface AccordionRow {
  id: string;
  year: string;
  title: string;
  meta: string;
  body: string;
}

export interface V2Copy {
  nav: {
    home: string;
    about: string;
    work: string;
    field: string;
    academics: string;
    contact: string;
  };
  themeDay: string;
  themeNight: string;
  beats: string[];
  nextCue: {
    about: string;
    work: string;
    field: string;
    academics: string;
    contact: string;
    top: string;
  };
  hero: {
    kicker: string;
    name: string;
    script: string;
    lede: string;
    ctaPrimary: string;
    ctaResume: string;
    scrollHint: string;
  };
  about: {
    scriptTitle: string;
    subLabel: string;
    nameLine: string;
    roleLine: string;
    bio1: string;
    bio2: string;
    locTag: string;
    focusTag: string;
    col1Title: string;
    scores: { k: string; v: string }[];
    col2Title: string;
    pills: string[];
    col3Title: string;
    bullets: string[];
  };
  work: {
    scriptTop: string;
    scriptBot: string;
    subLabel: string;
    openLabel: string;
    closeLabel: string;
    folders: FolderItem[];
  };
  field: {
    scriptTitle: string;
    subLabel: string;
    lead: string;
    disciplines: { title: string; years: string; note: string }[];
    photos: { thumb: string; src: string; year: string; caption: string }[];
  };
  academics: {
    scriptTitle: string;
    subLabel: string;
    playfulNote: string;
    rows: AccordionRow[];
  };
  contact: {
    scriptTitle: string;
    subLabel: string;
    lead: string;
    envelopeFront: string;
    copyEmail: string;
    copied: string;
    sendMail: string;
    backTop: string;
    resumeBtn: string;
    footerNote: string;
  };
}

export const V2_COPY: Record<Lang, V2Copy> = {
  en: {
    nav: {
      home: "Home",
      about: "About",
      work: "Works",
      field: "Field",
      academics: "Academics",
      contact: "Contact",
    },
    themeDay: "Sunlit",
    themeNight: "Dusk",
    beats: [
      "01 · Calm Hello",
      "02 · Curious Thinking",
      "03 · Study Desk Coding",
      "04 · Eureka Smile",
      "05 · Go / Weiqi Strategy",
      "06 · Morning Pitch",
      "07 · Puffed Cheeks",
      "08 · Wink & Peace ✌️",
      "09 · Happy Chuckle",
      "10 · Warm Goodbye Wave",
    ],
    nextCue: {
      about: "Scroll · About Me",
      work: "Scroll · Selected Works",
      field: "Scroll · On the Field",
      academics: "Scroll · Academics",
      contact: "Scroll · Get in Touch",
      top: "Back to Surface",
    },
    hero: {
      kicker: "GRADE 10 (CLASS OF 2029) · PROVIDENCE SENIOR HIGH · CHARLOTTE, NC",
      name: "Kainuo Li",
      script: "Alfred",
      lede: "Quantitative business × computer science. Six schools across three cities — quiet execution at the desk, steady defense on the field.",
      ctaPrimary: "Selected Works",
      ctaResume: "1-Page Resume PDF",
      scrollHint: "Scroll down — watch every chapter animate",
    },
    about: {
      scriptTitle: "About Me",
      subLabel: "PROFILE",
      nameLine: "Kainuo (Alfred) Li",
      roleLine: "Class of 2029 · Quantitative Business × CS",
      bio1: "Grew up in Changzhou along the Yangtze, moved to Sacramento, and now attend Providence Senior High School in Charlotte, North Carolina.",
      bio2: "Six schools across three cities taught me to observe quietly, keep zero missed assignments, and let empirical data and clean code speak louder than volume.",
      locTag: "Charlotte, NC · CEEB 340688",
      focusTag: "U.S. Permanent Resident",
      col1Title: "Testing",
      scores: [
        { k: "ACT", v: "34" },
        { k: "STEM", v: "35" },
        { k: "Sci", v: "35" },
        { k: "Math", v: "34" },
        { k: "Read", v: "34" },
        { k: "Q1", v: "0 Late" },
      ],
      col2Title: "Focus",
      pills: [
        "Quantitative Business",
        "Python & Next.js",
        "Claude · Muse · Codex",
        "GB10 & RTX 5090 Local AI",
        "BLS & FRED Data",
        "AP CSP → CS A",
      ],
      col3Title: "Path",
      bullets: [
        "6 Schools · Changzhou, Sacramento, Charlotte",
        "Mandarin (Native) · English (Fluent) · Spanish",
        "AMC 8 Mathematics Competition (2023)",
        "BISC IGCSE (9th) → Providence APs (10th)",
      ],
    },
    work: {
      scriptTop: "Selected",
      scriptBot: "Works",
      subLabel: "PORTFOLIO & RESEARCH",
      openLabel: "Open live ↗",
      closeLabel: "Close",
      folders: [
        {
          id: "pricing-lab",
          index: "01",
          title: "01. Pricing Lab",
          subtitle: "BLS & FRED Markets Study",
          tag: "Nov 2026 – Present",
          color: "#ffd043",
          colorDark: "#e68200",
          slot: "tl",
          href: "/lab",
          summary: "Independent empirical Python & interactive study comparing nominal digital prices vs. local median work-hour affordability across six countries.",
          detail: "Sparked by AP Macroeconomics and Marketing: the same zero-shipping digital download can be discounted ~38% in USD in lower-wage markets and still cost 2× to 6× more local median work hours. Expanding with open BLS & FRED public datasets.",
          chips: ["Python", "BLS / FRED", "AP Macro", "6 Markets"],
          sheets: ["BLS & FRED", "Work-Hour Ratio", "6-Country Lab"],
        },
        {
          id: "likainuo-site",
          index: "02",
          title: "02. likainuo.com",
          subtitle: "Scroll-Driven Portfolio",
          tag: "Jul 2026 – Present",
          color: "#47b5ff",
          colorDark: "#0066e6",
          slot: "ml",
          href: "https://github.com/likainuo/likainuo-site",
          external: true,
          summary: "Bilingual (English, Spanish) personal site built with Next.js, TypeScript, and 60fps scroll-driven character transitions on Vercel & Cloudflare R2.",
          detail: "Engineered with Nano Banana × MiniMax-H3 First-Last-Frame continuity across ten character states, all-keyframe wheel scrubbing, keyboard-accessible lightboxes, and privacy-focused search controls.",
          chips: ["Next.js", "TypeScript", "Cloudflare R2", "EN / ES"],
          sheets: ["60fps Scrub", "Cloudflare R2", "EN/ES i18n"],
        },
        {
          id: "ap-csp",
          index: "03",
          title: "03. AP CS Principles",
          subtitle: "Algorithms & Abstraction",
          tag: "Aug 2026 – Present",
          color: "#34ebb9",
          colorDark: "#059669",
          slot: "bl",
          summary: "Modular program design, algorithmic problem-solving, collaboration, and data abstraction at Providence Senior High — advancing to AP CS A (Java).",
          detail: "Building clean modular logic, spreadsheet/Python modeling, and edge-case testing while preparing for 11th-grade AP Computer Science A (Java), NC Math 3 & 4 Honors, and Chemistry I Honors.",
          chips: ["Python", "Algorithms", "AP CSP → CS A"],
          sheets: ["Algorithms", "Data Flow", "Java Prep"],
        },
        {
          id: "amc-math",
          index: "04",
          title: "04. Quantitative Notes",
          subtitle: "AMC 8 & Market Essays",
          tag: "2023 – Present",
          color: "#ff8c5a",
          colorDark: "#e04819",
          slot: "bc",
          href: "/catalog",
          summary: "AMC 8 Mathematics Competition problem-solving archive plus written essays on cross-border price elasticity and adapting across six schools.",
          detail: "Combining structured mathematical competition practice with empirical economic observation between Charlotte and Changzhou.",
          chips: ["AMC 8 Math", "Elasticity", "Catalog"],
          sheets: ["AMC 8", "6 Prices Essay", "Full Catalog"],
        },
        {
          id: "github-code",
          index: "05",
          title: "05. Open Source",
          subtitle: "GitHub @likainuo",
          tag: "Code & Data",
          color: "#8f8bff",
          colorDark: "#4f46e5",
          slot: "tr",
          href: "https://github.com/likainuo",
          external: true,
          summary: "Public code repositories for Pricing Lab data scripts and the Next.js bilingual personal site.",
          detail: "Reproducible Python scripts, clean commit history, and transparent data sources.",
          chips: ["GitHub", "Python", "Open Data"],
          sheets: ["pricing-lab", "likainuo-site", "README"],
        },
        {
          id: "resume-cv",
          index: "06",
          title: "06. Resume CV",
          subtitle: "Verified 1-Page PDF",
          tag: "Official CV",
          color: "#38def8",
          colorDark: "#0284c7",
          slot: "mr",
          href: "/kainuo/Kainuo_Li_Resume.pdf",
          external: true,
          summary: "Complete one-page English PDF resume covering Providence Senior High (CEEB 340688), BISC IGCSE, ACT 34 (STEM 35), projects, and athletics.",
          detail: "Ready to view or download on a single clean sheet.",
          chips: ["1-Page PDF", "ACT 34", "CEEB 340688"],
          sheets: ["Resume.pdf", "ACT 34 / 35", "Activities"],
        },
      ],
    },
    field: {
      scriptTitle: "On the Field",
      subLabel: "ATHLETICS & STRATEGY",
      lead: "Five seasons of soccer defense, ENCORE basketball champion, registered junior tennis, and youth Go (Weiqi) — anticipating two moves early.",
      disciplines: [
        { title: "Soccer & Futsal Defender", years: "2017 – 2022 · 5 Seasons", note: "One-ge Soccer Club (Changzhou) & Charlotte Futsal — positioning and calm back-line reading." },
        { title: "ENCORE Basketball", years: "Fall 2022 Champion", note: "League team champion in Sacramento; ongoing weekly basketball training." },
        { title: "Competitive Tennis", years: "2021 – Present", note: "Former registered junior player, Changzhou Tennis Association; steady weekend match play." },
        { title: "Go (Weiqi)", years: "Registered Youth", note: "Changzhou Go Association — long-horizon spatial strategy and tournament composure." },
      ],
      photos: [
        { thumb: "/kainuo/img/thumbs/alpine.webp", src: "/kainuo/img/life/alpine.jpg", year: "Sierra", caption: "High sierra, cold water." },
        { thumb: "/kainuo/img/thumbs/coast.webp", src: "/kainuo/img/life/coast.jpg", year: "Pacific", caption: "Volcanic rock, open Pacific." },
        { thumb: "/kainuo/img/thumbs/2017.webp", src: "/kainuo/img/years/2017.jpg", year: "2017", caption: "The soccer years in Changzhou." },
        { thumb: "/kainuo/img/thumbs/2022.webp", src: "/kainuo/img/years/2022.jpg", year: "2022", caption: "Apple Park, Cupertino." },
        { thumb: "/kainuo/img/thumbs/2025-sq.webp", src: "/kainuo/img/years/2025.jpg", year: "2025", caption: "Biltmore Estate at dusk." },
        { thumb: "/kainuo/img/thumbs/sierra-meadow.webp", src: "/kainuo/img/life/sierra-meadow.jpg", year: "Tahoe", caption: "Morning pines, clear mountain air." },
      ],
    },
    academics: {
      scriptTitle: "Academics",
      subLabel: "COURSEWORK & NOTES",
      playfulNote: "Keep scrolling — even quiet defenders aren't 100% serious all day.",
      rows: [
        {
          id: "act",
          year: "Sept 2026",
          title: "ACT Composite 34 (99th Percentile) · STEM 35",
          meta: "Sci 35 · Math 34",
          body: "Science 35 · Math 34 · Reading 34 · English 33. First sitting in sophomore fall; keeping daily GPA and coursework rigor ahead of retesting.",
        },
        {
          id: "g10",
          year: "2026 – 2029",
          title: "Providence Senior High School · Grade 10",
          meta: "5 A's · 0 Late",
          body: "AP Computer Science Principles, AP Macroeconomics, NC Math 2 (Q1 91 A → Q2 96), English II (Q1 93 A → Q2 98), Marketing (Q1 90 A → Q2 96), Civic Literacy (Q1 89 → Q2 93), ELD (Q1 96 A). Zero missed or late assignments.",
        },
        {
          id: "g11",
          year: "2027 – 2028",
          title: "Planned 11th-Grade Rigor (6 Honors / AP)",
          meta: "CS + Quant Track",
          body: "AP Computer Science A (Java), NC Math 3 Honors, NC Math 4 Honors, Chemistry I Honors, American History Honors, Marketing II Honors, English III, and Spanish.",
        },
        {
          id: "bisc",
          year: "2025 – 2026",
          title: "British International School of Charlotte · Grade 9",
          meta: "IGCSE Year 10",
          body: "IGCSE Math I, IGCSE Science Double Award & Lab, IGCSE History I (A–), IT & Business Systems, Performing & Visual Arts (A–), and Health & PE (A).",
        },
      ],
    },
    contact: {
      scriptTitle: "Get in Touch",
      subLabel: "CONTACT",
      lead: "Happy to share my resume, talk about quantitative markets or code, or connect on a project.",
      envelopeFront: "Dear friend,",
      copyEmail: "Copy Email",
      copied: "Copied!",
      sendMail: "Write Email ↗",
      backTop: "Back to Top ↑",
      resumeBtn: "Resume PDF ↓",
      footerNote: "Kainuo (Alfred) Li · Charlotte, NC · Class of 2029",
    },
  },
  es: {
    nav: {
      home: "Inicio",
      about: "Perfil",
      work: "Proyectos",
      field: "Cancha",
      academics: "Estudios",
      contact: "Contacto",
    },
    themeDay: "Luz",
    themeNight: "Tarde",
    beats: [
      "01 · Calma Inicial",
      "02 · Pensando",
      "03 · Código en Escritorio",
      "04 · Sonrisa Eureka",
      "05 · Estrategia Go",
      "06 · Cancha de Mañana",
      "07 · Mueca Inflada",
      "08 · Guiño y Paz ✌️",
      "09 · Risa Sincera",
      "10 · Saludo Final",
    ],
    nextCue: {
      about: "Desliza · Sobre mí",
      work: "Desliza · Proyectos",
      field: "Desliza · Deporte",
      academics: "Desliza · Estudios",
      contact: "Desliza · Contacto",
      top: "Volver arriba",
    },
    hero: {
      kicker: "10.º GRADO (PROMOCIÓN 2029) · PROVIDENCE SENIOR HIGH · CHARLOTTE, NC",
      name: "Kainuo Li",
      script: "Alfred",
      lede: "Negocios cuantitativos × ciencias de la computación. Seis escuelas en tres ciudades — constancia en el escritorio, calma en la defensa.",
      ctaPrimary: "Ver Proyectos",
      ctaResume: "CV en PDF (1 pág.)",
      scrollHint: "Desliza hacia abajo — cada capítulo cobra vida",
    },
    about: {
      scriptTitle: "About Me",
      subLabel: "SOBRE MÍ",
      nameLine: "Kainuo (Alfred) Li",
      roleLine: "Promoción 2029 · Negocios Cuantitativos × CS",
      bio1: "Crecí en Changzhou junto al Yangtsé, viví en Sacramento y ahora curso 10.º grado en Providence Senior High School en Charlotte, Carolina del Norte.",
      bio2: "Seis escuelas en tres ciudades me enseñaron a observar con calma, entregar cada tarea a tiempo y dejar que los datos y el código hablen.",
      locTag: "Charlotte, NC · CEEB 340688",
      focusTag: "Residente Permanente EE. UU.",
      col1Title: "Pruebas",
      scores: [
        { k: "ACT", v: "34" },
        { k: "STEM", v: "35" },
        { k: "Cien", v: "35" },
        { k: "Mat", v: "34" },
        { k: "Lect", v: "34" },
        { k: "Q1", v: "0 Atrasos" },
      ],
      col2Title: "Enfoque",
      pills: [
        "Economía Cuantitativa",
        "Python y Next.js",
        "Claude · Muse · Codex",
        "IA Local GB10 / 5090",
        "BLS y FRED",
        "AP CSP → CS A",
      ],
      col3Title: "Camino",
      bullets: [
        "6 escuelas · Changzhou, Sacramento, Charlotte",
        "Mandarín (Nativo) · Inglés (Fluido) · Español",
        "Competencia de Matemáticas AMC 8 (2023)",
        "BISC IGCSE (9.º) → Providence APs (10.º)",
      ],
    },
    work: {
      scriptTop: "Selected",
      scriptBot: "Works",
      subLabel: "PROYECTOS",
      openLabel: "Abrir en vivo ↗",
      closeLabel: "Cerrar",
      folders: [
        {
          id: "pricing-lab",
          index: "01",
          title: "01. Pricing Lab",
          subtitle: "Estudio BLS y FRED",
          tag: "Nov 2026 – Hoy",
          color: "#ffd043",
          colorDark: "#e68200",
          slot: "tl",
          href: "/lab",
          summary: "Estudio empírico en Python que compara precios digitales frente a horas de trabajo locales en seis países.",
          detail: "Nacido de AP Macroeconomía y Marketing usando datos abiertos BLS y FRED.",
          chips: ["Python", "BLS / FRED", "AP Macro", "6 Países"],
          sheets: ["BLS y FRED", "Horas de trabajo", "6 Países"],
        },
        {
          id: "likainuo-site",
          index: "02",
          title: "02. likainuo.com",
          subtitle: "Web guiada por scroll",
          tag: "Jul 2026 – Hoy",
          color: "#47b5ff",
          colorDark: "#0066e6",
          slot: "ml",
          href: "https://github.com/likainuo/likainuo-site",
          external: true,
          summary: "Sitio bilingüe (EN/ES) con Next.js, TypeScript y película continua de 10 animaciones controlada por la rueda del ratón.",
          detail: "Desplegado en Vercel con entrega multimedia en Cloudflare R2.",
          chips: ["Next.js", "TypeScript", "Cloudflare R2", "EN / ES"],
          sheets: ["60fps Scroll", "Cloudflare R2", "EN/ES"],
        },
        {
          id: "ap-csp",
          index: "03",
          title: "03. AP CS Principles",
          subtitle: "Algoritmos y código",
          tag: "Ago 2026 – Hoy",
          color: "#34ebb9",
          colorDark: "#059669",
          slot: "bl",
          summary: "Diseño modular, algoritmos y abstracción de datos en Providence High — preparando AP CS A (Java).",
          detail: " Rumbo a AP CS A, Matemáticas NC 3 y 4 Honors y Química I Honors en 11.º grado.",
          chips: ["Python", "Algoritmos", "AP CSP → CS A"],
          sheets: ["Algoritmos", "Flujo de datos", "Java"],
        },
        {
          id: "amc-math",
          index: "04",
          title: "04. Notas y AMC 8",
          subtitle: "Matemáticas y ensayos",
          tag: "2023 – Hoy",
          color: "#ff8c5a",
          colorDark: "#e04819",
          slot: "bc",
          href: "/catalog",
          summary: "Competencia AMC 8 y ensayos breves sobre elasticidad de precios digitales y adaptación en seis escuelas.",
          detail: "Práctica matemática estructurada y observación económica real.",
          chips: ["AMC 8", "Elasticidad", "Catálogo"],
          sheets: ["AMC 8", "6 Precios", "Catálogo"],
        },
        {
          id: "github-code",
          index: "05",
          title: "05. Código Abierto",
          subtitle: "GitHub @likainuo",
          tag: "Repositorios",
          color: "#8f8bff",
          colorDark: "#4f46e5",
          slot: "tr",
          href: "https://github.com/likainuo",
          external: true,
          summary: "Repositorios públicos en GitHub para Pricing Lab y likainuo-site.",
          detail: "Scripts reproducibles en Python y código limpio.",
          chips: ["GitHub", "Python", "Datos"],
          sheets: ["pricing-lab", "likainuo-site", "README"],
        },
        {
          id: "resume-cv",
          index: "06",
          title: "06. Currículum PDF",
          subtitle: "CV oficial de 1 página",
          tag: "CV Verificado",
          color: "#38def8",
          colorDark: "#0284c7",
          slot: "mr",
          href: "/kainuo/Kainuo_Li_Resume.pdf",
          external: true,
          summary: "Currículum oficial de una página en PDF con trayectoria académica, ACT 34 (STEM 35), proyectos y deportes.",
          detail: "Providence Senior High School (CEEB 340688) y BISC IGCSE.",
          chips: ["PDF 1 pág.", "ACT 34", "CEEB 340688"],
          sheets: ["Resume.pdf", "ACT 34 / 35", "Deportes"],
        },
      ],
    },
    field: {
      scriptTitle: "On the Field",
      subLabel: "DEPORTE Y ESTRATEGIA",
      lead: "Cinco temporadas de defensa en fútbol, campeón de baloncesto ENCORE, tenis júnior registrado y Go (Weiqi).",
      disciplines: [
        { title: "Defensa de Fútbol", years: "2017 – 2022 · 5 Temp.", note: "One-ge Soccer Club y Charlotte Futsal — anticipación y orden atrás." },
        { title: "Baloncesto ENCORE", years: "Campeón Otoño 2022", note: "Campeón de liga en Sacramento; entrenamiento constante." },
        { title: "Tenis Competitivo", years: "2021 – Hoy", note: "Exjugador júnior registrado en Changzhou; partidos cada semana." },
        { title: "Go (Weiqi)", years: "Juvenil Registrado", note: "Asociación de Go de Changzhou — visión espacial a largo plazo." },
      ],
      photos: [
        { thumb: "/kainuo/img/thumbs/alpine.webp", src: "/kainuo/img/life/alpine.jpg", year: "Sierra", caption: "Lago alpino en la sierra." },
        { thumb: "/kainuo/img/thumbs/coast.webp", src: "/kainuo/img/life/coast.jpg", year: "Pacífico", caption: "Roca volcánica y mar abierto." },
        { thumb: "/kainuo/img/thumbs/2017.webp", src: "/kainuo/img/years/2017.jpg", year: "2017", caption: "Los años de fútbol en Changzhou." },
        { thumb: "/kainuo/img/thumbs/2022.webp", src: "/kainuo/img/years/2022.jpg", year: "2022", caption: "Apple Park, Cupertino." },
        { thumb: "/kainuo/img/thumbs/2025-sq.webp", src: "/kainuo/img/years/2025.jpg", year: "2025", caption: "Biltmore al atardecer." },
        { thumb: "/kainuo/img/thumbs/sierra-meadow.webp", src: "/kainuo/img/life/sierra-meadow.jpg", year: "Tahoe", caption: "Pinos de mañana y aire de montaña." },
      ],
    },
    academics: {
      scriptTitle: "Academics",
      subLabel: "ESTUDIOS Y NOTAS",
      playfulNote: "Sigue deslizando — ni el defensa más tranquilo está serio todo el día.",
      rows: [
        {
          id: "act",
          year: "Sept 2026",
          title: "ACT Compuesto 34 (Percentil 99) · STEM 35",
          meta: "Cien 35 · Mat 34",
          body: "Ciencias 35 · Matemáticas 34 · Lectura 34 · Inglés 33. Prioridad total al promedio escolar diario.",
        },
        {
          id: "g10",
          year: "2026 – 2029",
          title: "Providence Senior High School · 10.º Grado",
          meta: "5 A · 0 atrasos",
          body: "AP CSP, AP Macro, NC Math 2 (Q1 91 A → Q2 96), English II (Q1 93 A → Q2 98), Marketing (Q1 90 A → Q2 96), Civic Literacy (Q1 89 → Q2 93) y ELD (Q1 96 A). Cero entregas tardías.",
        },
        {
          id: "g11",
          year: "2027 – 2028",
          title: "Plan de 11.º Grado (6 cursos Honors / AP)",
          meta: "Rigor CS + Cuant",
          body: "AP Computer Science A (Java), NC Math 3 Honors, NC Math 4 Honors, Chemistry I Honors, American History Honors, Marketing II Honors, English III y Español.",
        },
        {
          id: "bisc",
          year: "2025 – 2026",
          title: "British International School of Charlotte · 9.º Grado",
          meta: "IGCSE Año 10",
          body: "IGCSE Math I, Science Double Award & Lab, History I (A–), IT & Business Systems, Performing & Visual Arts (A–) y Health & PE (A).",
        },
      ],
    },
    contact: {
      scriptTitle: "Get in Touch",
      subLabel: "CONTACTO",
      lead: "Con gusto comparto mi currículum o conversamos sobre mercados cuantitativos, datos o código.",
      envelopeFront: "Dear friend,",
      copyEmail: "Copiar Correo",
      copied: "¡Copiado!",
      sendMail: "Escribir Correo ↗",
      backTop: "Volver Arriba ↑",
      resumeBtn: "CV PDF ↓",
      footerNote: "Kainuo (Alfred) Li · Charlotte, NC · Promoción 2029",
    },
  },
};
