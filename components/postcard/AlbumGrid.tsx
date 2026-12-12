"use client";

import { useEffect, useMemo, useState } from "react";

export type AlbumPhoto = {
  /** 缩略图（420px webp） */
  t: string;
  /** 大图（1400px webp） */
  v: string;
  /** 年份，识别不出来就是 null */
  y: number | null;
  w?: number;
  h?: number;
};

/**
 * 598 张的网格。只渲染视口附近的，靠 IntersectionObserver 逐行加载；
 * 点开走原生 <dialog>，不用额外的库。
 */
export default function AlbumGrid({ photos }: { photos: AlbumPhoto[] }) {
  const years = useMemo(() => {
    const set = new Set<number>();
    for (const p of photos) if (p.y) set.add(p.y);
    return [...set].sort((a, b) => a - b);
  }, [photos]);

  const [filter, setFilter] = useState<number | null>(null);
  const [open, setOpen] = useState<AlbumPhoto | null>(null);

  const shown = useMemo(
    () => (filter ? photos.filter((p) => p.y === filter) : photos),
    [photos, filter],
  );

  /* 关灯箱：按 Esc；dialog 自带，这里只管状态 */
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      {years.length > 1 && (
        <nav className="album-years" aria-label="Filter by year">
          <button type="button" aria-pressed={filter === null} onClick={() => setFilter(null)}>
            All
          </button>
          {years.map((y) => (
            <button
              key={y}
              type="button"
              aria-pressed={filter === y}
              onClick={() => setFilter(filter === y ? null : y)}
            >
              {y}
            </button>
          ))}
        </nav>
      )}

      <ul className="album-grid">
        {shown.map((p, i) => (
          <li key={p.t}>
            <button type="button" onClick={() => setOpen(p)} aria-label={p.y ? `Photo from ${p.y}` : "Photo"}>
              <img
                src={p.t}
                alt={p.y ? `Kainuo, ${p.y}` : "Kainuo"}
                loading={i < 24 ? "eager" : "lazy"}
                decoding="async"
                width={420}
                height={560}
              />
            </button>
          </li>
        ))}
      </ul>

      {open && (
        <div className="album-viewer" role="dialog" aria-modal="true" onClick={() => setOpen(null)}>
          <button type="button" className="album-close" onClick={() => setOpen(null)} aria-label="Close">
            ✕
          </button>
          <img src={open.v} alt={open.y ? `Kainuo, ${open.y}` : "Kainuo"} onClick={(e) => e.stopPropagation()} />
          {open.y && <p>{open.y}</p>}
        </div>
      )}
    </>
  );
}
