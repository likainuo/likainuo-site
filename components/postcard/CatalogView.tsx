"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CATALOG_ITEMS,
  type CatalogCategory,
  type CatalogItem,
  type CatalogStatus,
  type Lang,
} from "@/lib/catalog";

type Filter = "all" | CatalogCategory;

const COPY: Record<
  Lang,
  {
    back: string;
    labLink: string;
    eyebrow: string;
    title: string;
    lede: string;
    filterLabel: string;
    cats: Record<Filter, string>;
    status: Record<CatalogStatus, string>;
    openLab: string;
    openPdf: string;
    readMore: string;
    close: string;
    countLabel: (shown: number, total: number) => string;
    footNote: string;
  }
> = {
  en: {
    back: "← Kainuo Li",
    labLink: "Pricing Lab ↗",
    eyebrow: "Index · 2026 — Ongoing",
    title: "Catalog",
    lede: "A growing index of things I have built, studied, tested, and written down across high school — projects, interactive labs, coursework, and short notes in one place.",
    filterLabel: "Filter by category",
    cats: {
      all: "All",
      project: "Projects",
      research: "Research & Labs",
      note: "Notes",
      coursework: "Coursework",
    },
    status: {
      live: "Live",
      active: "Active",
      published: "Published",
      planned: "In Design",
    },
    openLab: "Open Lab ↗",
    openPdf: "Open PDF ↓",
    readMore: "Read →",
    close: "Close",
    countLabel: (shown, total) =>
      shown === total ? `${total} entries` : `${shown} of ${total} entries`,
    footNote: "Updated as new coursework, code, and notes are finished.",
  },
  es: {
    back: "← Kainuo Li",
    labLink: "Laboratorio ↗",
    eyebrow: "Índice · 2026 — En curso",
    title: "Catálogo",
    lede: "Un índice en crecimiento con lo que he construido, estudiado, probado y escrito durante la preparatoria: proyectos, laboratorios interactivos, cursos y notas breves en un solo lugar.",
    filterLabel: "Filtrar por categoría",
    cats: {
      all: "Todo",
      project: "Proyectos",
      research: "Investigación y Labs",
      note: "Notas",
      coursework: "Estudios",
    },
    status: {
      live: "En vivo",
      active: "Activo",
      published: "Publicado",
      planned: "En diseño",
    },
    openLab: "Abrir Lab ↗",
    openPdf: "Abrir PDF ↓",
    readMore: "Leer →",
    close: "Cerrar",
    countLabel: (shown, total) =>
      shown === total
        ? `${total} entradas`
        : `${shown} de ${total} entradas`,
    footNote: "Se actualiza a medida que termino nuevos proyectos, cursos y notas.",
  },
};

function detectLang(): Lang {
  try {
    const saved = localStorage.getItem("kainuo-lang-pref");
    if (saved === "en" || saved === "es") return saved;
  } catch { /* ignore */ }
  return "en";
}

export default function CatalogView() {
  const [lang, setLang] = useState<Lang>("en");
  const [filter, setFilter] = useState<Filter>("all");
  const [active, setActive] = useState<CatalogItem | null>(null);

  useEffect(() => {
    setLang(detectLang());
  }, []);

  useEffect(() => {
    if (!active) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [active]);

  const switchLang = (next: Lang) => {
    setLang(next);
    document.documentElement.lang = next;
    try {
      localStorage.setItem("kainuo-lang-pref", next);
    } catch { /* ignore */ }
  };

  const counts = useMemo(() => {
    const map: Record<Filter, number> = {
      all: CATALOG_ITEMS.length,
      project: 0,
      research: 0,
      note: 0,
      coursework: 0,
    };
    for (const item of CATALOG_ITEMS) {
      map[item.category] += 1;
    }
    return map;
  }, []);

  const items = useMemo(
    () =>
      filter === "all"
        ? CATALOG_ITEMS
        : CATALOG_ITEMS.filter((it) => it.category === filter),
    [filter],
  );

  const t = COPY[lang];

  return (
    <main className="cat-page">
      <div className="cat-top">
        <div className="cat-nav">
          <a className="cat-back" href="/">
            {t.back}
          </a>
          <a className="cat-sublink" href="/lab">
            {t.labLink}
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

      <header className="cat-head">
        <p className="eyebrow">{t.eyebrow}</p>
        <h1>{t.title}</h1>
        <p className="cat-lede">{t.lede}</p>
      </header>

      <div className="cat-toolbar">
        <nav className="cat-filters" aria-label={t.filterLabel}>
          {(["all", "project", "research", "note", "coursework"] as const).map(
            (key) => (
              <button
                key={key}
                type="button"
                aria-pressed={filter === key}
                onClick={() => setFilter(key)}
              >
                <span>{t.cats[key]}</span>
                <span className="cat-cnt">{counts[key]}</span>
              </button>
            ),
          )}
        </nav>
        <span className="cat-meta-count">
          {t.countLabel(items.length, CATALOG_ITEMS.length)}
        </span>
      </div>

      <ol className="cat-list">
        {items.map((item) => {
          const isLink = Boolean(item.href);
          const actionText = item.external
            ? t.openPdf
            : item.href === "/lab"
              ? t.openLab
              : t.readMore;

          const inner = (
            <>
              <div className="cat-col-num">
                <span className="cat-num">{item.number}</span>
                <time className="cat-year">{item.year}</time>
              </div>
              <div className="cat-col-main">
                <div className="cat-badges">
                  <span className="cat-kind">{t.cats[item.category]}</span>
                  <span className={`cat-status is-${item.status}`}>
                    {t.status[item.status]}
                  </span>
                </div>
                <h2>{item.title[lang]}</h2>
                <p>{item.summary[lang]}</p>
                <div className="cat-tags">
                  {item.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
              </div>
              <div className="cat-col-act">
                <span className="cat-act">{actionText}</span>
              </div>
            </>
          );

          return (
            <li key={item.id} className="cat-row">
              {isLink ? (
                <a
                  className="cat-card"
                  href={item.href}
                  target={item.external ? "_blank" : undefined}
                  rel={item.external ? "noopener" : undefined}
                >
                  {inner}
                </a>
              ) : (
                <button
                  type="button"
                  className="cat-card"
                  onClick={() => setActive(item)}
                >
                  {inner}
                </button>
              )}
            </li>
          );
        })}
      </ol>

      <p className="cat-foot-note">{t.footNote}</p>

      <footer className="cat-foot">
        <a href="mailto:me@likainuo.com">me@likainuo.com</a>
        <a href="/kainuo/Kainuo_Li_Resume.pdf" target="_blank" rel="noopener">
          Resume PDF ↓
        </a>
        <span>Charlotte, NC · 2026</span>
      </footer>

      {active && (
        <div
          className="cat-modal-bg"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cat-modal-title"
          onClick={() => setActive(null)}
        >
          <article
            className="cat-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="cat-modal-close"
              onClick={() => setActive(null)}
              aria-label={t.close}
            >
              ✕
            </button>
            <div className="cat-badges">
              <span className="cat-kind">
                {active.number} · {t.cats[active.category]}
              </span>
              <span className={`cat-status is-${active.status}`}>
                {t.status[active.status]}
              </span>
              <span className="cat-year">{active.year}</span>
            </div>
            <h2 id="cat-modal-title">{active.title[lang]}</h2>
            <p className="cat-modal-lead">{active.summary[lang]}</p>
            <div className="cat-modal-body">
              {(active.body?.[lang] ?? []).map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
            <div className="cat-tags">
              {active.tags.map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </div>
            {active.secondaryHref && active.secondaryLabel && (
              <div className="cat-modal-actions">
                <a className="cat-modal-btn" href={active.secondaryHref}>
                  {active.secondaryLabel[lang]}
                </a>
              </div>
            )}
          </article>
        </div>
      )}
    </main>
  );
}
