"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export type AlbumPhoto = {
  /** 缩略图（420px webp） */
  t: string;
  /** 大图（1400px webp） */
  v: string;
  /** 年份（估算），识别不出来就是 null */
  y: number | null;
  w?: number;
  h?: number;
};

type Lang = "en" | "zh" | "es";

const COPY: Record<
  Lang,
  {
    back: string;
    title: string;
    lede: (n: number) => string;
    all: string;
    yearNote: string;
    prev: string;
    next: string;
    close: string;
    photoAlt: (y: number | null) => string;
    filterLabel: string;
  }
> = {
  en: {
    back: "← Kainuo Li",
    title: "Every photo I have.",
    lede: (n) =>
      `${n} pictures, nearly one every month since 2010. I am usually somewhere near the edge of the frame.`,
    all: "All",
    yearNote: "Years are grouped approximately along the timeline.",
    prev: "Previous photo",
    next: "Next photo",
    close: "Close",
    photoAlt: (y) => (y ? `Kainuo, ~${y}` : "Kainuo"),
    filterLabel: "Filter by year",
  },
  zh: {
    back: "← 李楷诺",
    title: "能找到的全部照片。",
    lede: (n) =>
      `从 2010 年到现在，一共 ${n} 张。我通常站在画面稍微靠边一点的地方。`,
    all: "全部",
    yearNote: "年份按成长顺序大致分组，供快速跳转。",
    prev: "上一张",
    next: "下一张",
    close: "关闭",
    photoAlt: (y) => (y ? `李楷诺，约 ${y} 年` : "李楷诺"),
    filterLabel: "按年份筛选",
  },
  es: {
    back: "← Kainuo Li",
    title: "Todas las fotos que tengo.",
    lede: (n) =>
      `${n} fotos, casi una por mes desde 2010. Casi siempre estoy cerca del borde del encuadre.`,
    all: "Todas",
    yearNote: "Los años son aproximados a lo largo de la línea de tiempo.",
    prev: "Foto anterior",
    next: "Foto siguiente",
    close: "Cerrar",
    photoAlt: (y) => (y ? `Kainuo, ~${y}` : "Kainuo"),
    filterLabel: "Filtrar por año",
  },
};

function detectLang(): Lang {
  try {
    const saved = localStorage.getItem("kainuo-lang");
    if (saved === "en" || saved === "zh" || saved === "es") return saved;
  } catch { /* ignore */ }
  if (typeof navigator !== "undefined") {
    const pref = navigator.languages?.find((t) => /^(en|zh|es)/i.test(t));
    if (pref) {
      const code = pref.slice(0, 2).toLowerCase();
      if (code === "en" || code === "zh" || code === "es") return code;
    }
  }
  return "en";
}

export default function AlbumGrid({ photos }: { photos: AlbumPhoto[] }) {
  const [lang, setLang] = useState<Lang>("en");
  const [filter, setFilter] = useState<number | null>(null);
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const touchStartX = useRef<number | null>(null);

  const yearCounts = useMemo(() => {
    const map = new Map<number, number>();
    for (const p of photos) {
      if (p.y) map.set(p.y, (map.get(p.y) || 0) + 1);
    }
    return [...map.entries()].sort((a, b) => a[0] - b[0]);
  }, [photos]);

  useEffect(() => {
    setLang(detectLang());
    const params = new URLSearchParams(window.location.search);
    const y = Number(params.get("year"));
    if (y && yearCounts.some(([yr]) => yr === y)) {
      setFilter(y);
    }
  }, [yearCounts]);

  const switchLang = (next: Lang) => {
    setLang(next);
    document.documentElement.lang = next === "zh" ? "zh-CN" : next;
    try {
      localStorage.setItem("kainuo-lang", next);
    } catch { /* ignore */ }
  };

  const shown = useMemo(
    () => (filter ? photos.filter((p) => p.y === filter) : photos),
    [photos, filter],
  );

  const activePhoto = openIdx !== null ? shown[openIdx] ?? null : null;

  const step = useCallback(
    (delta: number) => {
      setOpenIdx((prev) => {
        if (prev === null || shown.length === 0) return null;
        return (prev + delta + shown.length) % shown.length;
      });
    },
    [shown.length],
  );

  useEffect(() => {
    if (openIdx === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenIdx(null);
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
    };
    addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      removeEventListener("keydown", onKey);
    };
  }, [openIdx, step]);

  /* 预加载下一张大图，翻页无卡顿 */
  useEffect(() => {
    if (openIdx === null || shown.length < 2) return;
    const nextPhoto = shown[(openIdx + 1) % shown.length];
    if (nextPhoto) {
      const preload = new Image();
      preload.src = nextPhoto.v;
    }
  }, [openIdx, shown]);

  const t = COPY[lang];

  return (
    <main className="album-page">
      <div className="album-top">
        <a className="album-back" href="/#life">
          {t.back}
        </a>
        <div className="langs" role="group" aria-label="Language">
          {(["en", "zh", "es"] as const).map((code) => (
            <button
              key={code}
              type="button"
              aria-pressed={lang === code}
              onClick={() => switchLang(code)}
            >
              {code === "en" ? "EN" : code === "zh" ? "中文" : "ES"}
            </button>
          ))}
        </div>
      </div>

      <header className="album-head">
        <h1>{t.title}</h1>
        <p className="album-lede">{t.lede(photos.length)}</p>
      </header>

      {yearCounts.length > 1 && (
        <div className="album-filter-wrap">
          <nav className="album-years" aria-label={t.filterLabel}>
            <button
              type="button"
              aria-pressed={filter === null}
              onClick={() => {
                setFilter(null);
                setOpenIdx(null);
              }}
            >
              {t.all} <span className="cnt">{photos.length}</span>
            </button>
            {yearCounts.map(([y, count]) => (
              <button
                key={y}
                type="button"
                aria-pressed={filter === y}
                onClick={() => {
                  setFilter(filter === y ? null : y);
                  setOpenIdx(null);
                }}
              >
                {y} <span className="cnt">{count}</span>
              </button>
            ))}
          </nav>
          <p className="album-note">{t.yearNote}</p>
        </div>
      )}

      <ul className="album-grid">
        {shown.map((p, i) => (
          <li key={p.t}>
            <button
              type="button"
              onClick={() => setOpenIdx(i)}
              aria-label={t.photoAlt(p.y)}
            >
              <img
                src={p.t}
                alt={t.photoAlt(p.y)}
                loading={i < 24 ? "eager" : "lazy"}
                decoding="async"
                width={420}
                height={560}
              />
            </button>
          </li>
        ))}
      </ul>

      {activePhoto && openIdx !== null && (
        <div
          className="album-viewer"
          role="dialog"
          aria-modal="true"
          onClick={() => setOpenIdx(null)}
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null) return;
            const dx = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
            touchStartX.current = null;
            if (Math.abs(dx) > 42) step(dx < 0 ? 1 : -1);
          }}
        >
          <button
            type="button"
            className="album-close"
            onClick={() => setOpenIdx(null)}
            aria-label={t.close}
          >
            ✕
          </button>
          {shown.length > 1 && (
            <button
              type="button"
              className="album-nav album-prev"
              onClick={(e) => {
                e.stopPropagation();
                step(-1);
              }}
              aria-label={t.prev}
            >
              ←
            </button>
          )}
          <div className="album-frame" onClick={(e) => e.stopPropagation()}>
            <img
              className="album-thumb-bg"
              src={activePhoto.t}
              alt=""
              aria-hidden="true"
            />
            <img
              key={activePhoto.v}
              className="album-full"
              src={activePhoto.v}
              alt={t.photoAlt(activePhoto.y)}
            />
          </div>
          {shown.length > 1 && (
            <button
              type="button"
              className="album-nav album-next"
              onClick={(e) => {
                e.stopPropagation();
                step(1);
              }}
              aria-label={t.next}
            >
              →
            </button>
          )}
          <p className="album-caption">
            {activePhoto.y ? `~${activePhoto.y} · ` : ""}
            {openIdx + 1} / {shown.length}
          </p>
        </div>
      )}

      <footer className="album-foot">
        <a href="mailto:me@likainuo.com">me@likainuo.com</a>
        <span>Charlotte, NC · 2026</span>
      </footer>
    </main>
  );
}
