"use client";

import { useEffect, useMemo, useState } from "react";

type Lang = "en" | "es";
type Metric = "usd" | "hours";
type ItemKey = "aaa" | "indie" | "music";

type CountryRow = {
  code: string;
  name: Record<Lang, string>;
  /** Local price converted to USD (indicative public storefront benchmarks) */
  usd: Record<ItemKey, number>;
  /** Local display string */
  local: Record<ItemKey, string>;
  /** Approximate median hourly wage in USD (World Bank / ILO / BLS order-of-magnitude benchmark) */
  hourlyWageUsd: number;
};

const ITEMS: Record<
  ItemKey,
  {
    label: Record<Lang, string>;
    sub: Record<Lang, string>;
    usRef: number;
  }
> = {
  aaa: {
    label: {
      en: "AAA PC Game",
      es: "Juego AAA de PC",
    },
    sub: {
      en: "Standard launch tier ($59.99 US reference)",
      es: "Edición estándar (referencia EE. UU. $59.99)",
    },
    usRef: 59.99,
  },
  indie: {
    label: {
      en: "Indie PC Game",
      es: "Juego Indie de PC",
    },
    sub: {
      en: "Mid-tier release ($19.99 US reference)",
      es: "Precio medio (referencia EE. UU. $19.99)",
    },
    usRef: 19.99,
  },
  music: {
    label: {
      en: "Music Streaming / mo",
      es: "Música en streaming / mes",
    },
    sub: {
      en: "Individual monthly plan ($11.99 US reference)",
      es: "Plan individual mensual (referencia EE. UU. $11.99)",
    },
    usRef: 11.99,
  },
};

const COUNTRIES: CountryRow[] = [
  {
    code: "US",
    name: { en: "United States", es: "Estados Unidos" },
    usd: { aaa: 59.99, indie: 19.99, music: 11.99 },
    local: { aaa: "$59.99", indie: "$19.99", music: "$11.99" },
    hourlyWageUsd: 24.0,
  },
  {
    code: "UK",
    name: { en: "United Kingdom", es: "Reino Unido" },
    usd: { aaa: 63.5, indie: 21.2, music: 15.2 },
    local: { aaa: "£49.99", indie: "£16.75", music: "£11.99" },
    hourlyWageUsd: 21.5,
  },
  {
    code: "JP",
    name: { en: "Japan", es: "Japón" },
    usd: { aaa: 52.0, indie: 15.4, music: 7.2 },
    local: { aaa: "¥7,920", indie: "¥2,300", music: "¥1,080" },
    hourlyWageUsd: 14.5,
  },
  {
    code: "CN",
    name: { en: "China", es: "China" },
    usd: { aaa: 37.2, indie: 10.6, music: 2.5 },
    local: { aaa: "¥268", indie: "¥76", music: "¥18" },
    hourlyWageUsd: 6.2,
  },
  {
    code: "BR",
    name: { en: "Brazil", es: "Brasil" },
    usd: { aaa: 42.5, indie: 11.2, music: 4.1 },
    local: { aaa: "R$249", indie: "R$60", music: "R$21.90" },
    hourlyWageUsd: 4.4,
  },
  {
    code: "IN",
    name: { en: "India", es: "India" },
    usd: { aaa: 35.8, indie: 10.5, music: 1.5 },
    local: { aaa: "₹2,999", indie: "₹880", music: "₹119" },
    hourlyWageUsd: 2.1,
  },
];

const COPY: Record<
  Lang,
  {
    back: string;
    catalog: string;
    eyebrow: string;
    title: string;
    lede: string;
    productLabel: string;
    metricLabel: string;
    metricUsd: string;
    metricHours: string;
    colCountry: string;
    colLocal: string;
    colUsd: string;
    colHours: string;
    colVsUs: string;
    unitHours: (h: number) => string;
    takeawayTitle: string;
    takeaways: [string, string][];
    methodTitle: string;
    methodBody: string;
  }
> = {
  en: {
    back: "← Back to Kainuo Li",
    catalog: "Catalog ↗",
    eyebrow: "Exploratory Notebook · AP Macroeconomics × Data",
    title: "Why does the exact same file have six different prices?",
    lede: "A digital game or music stream has nearly zero shipping cost and zero marginal cost per copy. In theory, the Law of One Price should equalize prices across borders. In practice, storefronts charge dramatically different prices — yet still feel more expensive in lower-wage markets.",
    productLabel: "Digital Good",
    metricLabel: "View Metric",
    metricUsd: "Nominal Price (USD)",
    metricHours: "Work Hours Needed (Wage-Adjusted)",
    colCountry: "Market",
    colLocal: "Local Tag",
    colUsd: "USD Equiv.",
    colHours: "Est. Work Hours",
    colVsUs: "vs. U.S. Tag",
    unitHours: (h) => `${h.toFixed(1)} hrs`,
    takeawayTitle: "What jumps out when you flip the toggle",
    takeaways: [
      [
        "1. Nominal prices drop, real burden rises",
        "Even when a $59.99 game is discounted ~38–40% in China or India in USD terms, it still takes 2× to 6× more work hours to earn than in the United States.",
      ],
      [
        "2. Subscriptions localize harder than games",
        "Look at music streaming vs. AAA games: recurring subscriptions cut prices up to 80–85% in emerging markets because local elasticity of demand is high and account-sharing / piracy caps willingness to pay.",
      ],
      [
        "3. Why publishers still resist full PPP pricing",
        "If regional discounts go too deep on globally tradable keys, gray-market arbitrage pulls buyers out of high-price markets — so publishers balance elasticity against leakage.",
      ],
    ],
    methodTitle: "2026 Empirical Expansion: 18 Markets × 23 Titles (N = 414 Panel)",
    methodBody:
      "Beyond the 6-country interactive comparison above, I expanded the Python pipeline (github.com/likainuo/pricing-lab) to 414 live non-promotional storefront observations across 18 countries merged with World Bank 2025 PPP data and St. Louis Fed FRED / BLS wage benchmarks ($30.80/hr U.S. median). Log-log OLS regressions show incomplete income pass-through (pooled β = 0.202, R² = 0.55 vs. World Bank PPP β = 0.363), with AAA publishers pricing far more rigidly (β = 0.150) than indie studios (β = 0.260, R² = 0.69) — plus an EU Single-Market wedge in Poland (97.4% of U.S. AAA prices at 31.8% of U.S. GDP/capita).",
  },
  es: {
    back: "← Volver a Kainuo Li",
    catalog: "Catálogo ↗",
    eyebrow: "Cuaderno exploratorio · AP Macroeconomía × Datos",
    title: "¿Por qué el mismo archivo digital tiene seis precios distintos?",
    lede: "Un videojuego digital o una suscripción de música casi no tienen costo marginal ni envío. En teoría, la Ley del Precio Único debería igualar los precios; en la práctica, las tiendas aplican descuentos regionales que aún resultan más costosos en mercados de menores ingresos.",
    productLabel: "Bien digital",
    metricLabel: "Métrica",
    metricUsd: "Precio nominal (USD)",
    metricHours: "Horas de trabajo necesarias",
    colCountry: "Mercado",
    colLocal: "Precio local",
    colUsd: "Equiv. USD",
    colHours: "Horas est.",
    colVsUs: "vs. EE. UU.",
    unitHours: (h) => `${h.toFixed(1)} h`,
    takeawayTitle: "Tres ideas al cambiar la métrica",
    takeaways: [
      [
        "1. El precio nominal baja, pero el esfuerzo real sube",
        "Aunque un juego de $59.99 cueste ~38–40 % menos en dólares en China o India, aún exige entre 2 y 6 veces más horas de trabajo que en Estados Unidos.",
      ],
      [
        "2. Las suscripciones se localizan más que los juegos",
        "En música en streaming, los precios bajan hasta 80–85 % en mercados emergentes por la alta elasticidad de la demanda y menor riesgo de reventa.",
      ],
      [
        "3. Por qué no igualan del todo la paridad de poder adquisitivo",
        "Si el descuento regional es demasiado grande en claves digitales, el arbitraje gris desvía compradores desde mercados de precio alto.",
      ],
    ],
    methodTitle: "Ampliación empírica 2026: 18 mercados × 23 títulos (Panel N = 414)",
    methodBody:
      "Además del comparador interactivo de 6 países, amplié el código en Python (github.com/likainuo/pricing-lab) a 414 precios reales de lista en 18 países cruzados con datos PPP 2025 del Banco Mundial y salarios FRED / BLS ($30.80/h mediana EE. UU.). Las regresiones OLS log-log muestran traspaso incompleto del ingreso (β = 0.202, R² = 0.55 frente a β = 0.363 PPP), con estudios AAA mucho más rígidos (β = 0.150) que estudios indie (β = 0.260, R² = 0.69) y una brecha del Mercado Único Europeo en Polonia (97.4 % del precio AAA de EE. UU. con 31.8 % del PIB per cápita).",
  },
};

function detectLang(): Lang {
  try {
    const saved = localStorage.getItem("kainuo-lang-pref");
    if (saved === "en" || saved === "es") return saved;
  } catch { /* ignore */ }
  return "en";
}

export default function PricingLab() {
  const [lang, setLang] = useState<Lang>("en");
  const [item, setItem] = useState<ItemKey>("aaa");
  const [metric, setMetric] = useState<Metric>("usd");

  useEffect(() => {
    setLang(detectLang());
  }, []);

  const switchLang = (next: Lang) => {
    setLang(next);
    document.documentElement.lang = next;
    try {
      localStorage.setItem("kainuo-lang-pref", next);
    } catch { /* ignore */ }
  };

  const rows = useMemo(() => {
    const usPrice = ITEMS[item].usRef;
    const computed = COUNTRIES.map((c) => {
      const priceUsd = c.usd[item];
      const hours = priceUsd / c.hourlyWageUsd;
      const ratio = Math.round((priceUsd / usPrice) * 100);
      return {
        ...c,
        priceUsd,
        hours,
        ratio,
        val: metric === "usd" ? priceUsd : hours,
      };
    });
    const maxVal = Math.max(...computed.map((r) => r.val));
    return {
      list: computed.sort((a, b) => b.val - a.val),
      maxVal,
    };
  }, [item, metric]);

  const t = COPY[lang];

  return (
    <main className="lab-page">
      <div className="lab-top">
        <div style={{ display: "flex", alignItems: "center", gap: 20, flexWrap: "wrap" }}>
          <a className="lab-back" href="/#build">
            {t.back}
          </a>
          <a className="lab-back" href="/catalog">
            {t.catalog}
          </a>
          <a
            className="lab-back"
            href="https://github.com/likainuo/pricing-lab"
            target="_blank"
            rel="noopener noreferrer"
          >
            {lang === "en" ? "GitHub Dataset & OLS (N=414) ↗" : "Datos y OLS en GitHub (N=414) ↗"}
          </a>
        </div>
        <div className="langs" role="group" aria-label="Language">
          {(["en", "es"] as const).map((code) => (
            <button
              key={code}
              type="button"
              aria-pressed={lang === code}
              onClick={() => switchLang(code)}
            >
              {code === "en" ? "EN" : "ES"}
            </button>
          ))}
        </div>
      </div>

      <header className="lab-head">
        <p className="eyebrow">{t.eyebrow}</p>
        <h1>{t.title}</h1>
        <p className="lab-lede">{t.lede}</p>
      </header>

      <section className="lab-panel" aria-label="Interactive comparison">
        <div className="lab-controls">
          <div className="ctrl-group">
            <span className="ctrl-label">{t.productLabel}</span>
            <div className="seg" role="group" aria-label={t.productLabel}>
              {(["aaa", "indie", "music"] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  aria-pressed={item === k}
                  onClick={() => setItem(k)}
                >
                  {ITEMS[k].label[lang]}
                </button>
              ))}
            </div>
          </div>

          <div className="ctrl-group">
            <span className="ctrl-label">{t.metricLabel}</span>
            <div className="seg" role="group" aria-label={t.metricLabel}>
              <button
                type="button"
                aria-pressed={metric === "usd"}
                onClick={() => setMetric("usd")}
              >
                {t.metricUsd}
              </button>
              <button
                type="button"
                aria-pressed={metric === "hours"}
                onClick={() => setMetric("hours")}
              >
                {t.metricHours}
              </button>
            </div>
          </div>
        </div>

        <p className="lab-sub">{ITEMS[item].sub[lang]}</p>

        <div className="lab-bars">
          {rows.list.map((r) => {
            const pct = Math.max(6, Math.round((r.val / rows.maxVal) * 100));
            const isUS = r.code === "US";
            return (
              <div className="bar-row" key={r.code}>
                <div className="bar-label">
                  <strong>{r.name[lang]}</strong>
                  <span>{r.local[item]}</span>
                </div>
                <div className="bar-track" aria-hidden="true">
                  <div
                    className={`bar-fill${isUS ? " is-us" : ""}${metric === "hours" ? " is-hours" : ""}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="bar-val">
                  <strong>
                    {metric === "usd"
                      ? `$${r.priceUsd.toFixed(2)}`
                      : t.unitHours(r.hours)}
                  </strong>
                  <span>
                    {metric === "usd"
                      ? `${r.ratio}%`
                      : `$${r.priceUsd.toFixed(2)}`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="lab-table-wrap">
          <table className="lab-table">
            <thead>
              <tr>
                <th>{t.colCountry}</th>
                <th>{t.colLocal}</th>
                <th>{t.colUsd}</th>
                <th>{t.colVsUs}</th>
                <th>{t.colHours}</th>
              </tr>
            </thead>
            <tbody>
              {rows.list.map((r) => (
                <tr key={r.code}>
                  <td>{r.name[lang]}</td>
                  <td>{r.local[item]}</td>
                  <td>${r.priceUsd.toFixed(2)}</td>
                  <td>{r.ratio}%</td>
                  <td>{t.unitHours(r.hours)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="lab-notes">
        <h2>{t.takeawayTitle}</h2>
        <div className="lab-grid">
          {t.takeaways.map(([heading, body]) => (
            <article key={heading}>
              <h3>{heading}</h3>
              <p>{body}</p>
            </article>
          ))}
        </div>

        <div className="lab-method">
          <h3>{t.methodTitle}</h3>
          <p>{t.methodBody}</p>
          <p style={{ marginTop: 10 }}>
            <a
              href="https://github.com/likainuo/pricing-lab"
              target="_blank"
              rel="noopener noreferrer"
              style={{ fontWeight: 600, textDecoration: "underline" }}
            >
              {lang === "en"
                ? "View 414-row CSV dataset, Python OLS scripts & SVG regression plots on GitHub ↗"
                : "Ver dataset CSV (N=414), scripts OLS en Python y gráficos en GitHub ↗"}
            </a>
          </p>
        </div>
      </section>

      <footer className="lab-foot">
        <a href="mailto:me@likainuo.com">me@likainuo.com</a>
        <a href="https://github.com/likainuo/pricing-lab" target="_blank" rel="noopener noreferrer">
          GitHub (pricing-lab) ↗
        </a>
        <a href="/kainuo/Kainuo_Li_Resume.pdf" target="_blank" rel="noopener">
          Resume PDF ↓
        </a>
        <span>Charlotte, NC · 2026–2027</span>
      </footer>
    </main>
  );
}
