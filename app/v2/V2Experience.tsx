"use client";

import React, { useEffect, useRef, useState } from "react";
import { V2_COPY, type FolderItem, type Lang } from "./v2-data";

type World = "day" | "night";

const MEDIA_VER = "v=7";
const SCRUB_FRAMES = 160;
const ATLAS_COLS = 4;
const ATLAS_ROWS = 8;
const FRAMES_PER_ATLAS = ATLAS_COLS * ATLAS_ROWS; // 32
const ATLAS_COUNT = 5; // 5 * 32 = 160 frames
const TILE_W = 960;
const TILE_H = 540;
const NATIVE_W = 1344;
const NATIVE_H = 768;

// Exact scroll progress [0..1] centers for each of the 6 full-viewport chapters,
// synced 1:1 to all 10 native 1344x768 HD animations!
const CHAPTERS = [
  { id: "home",      anchor: 0.00, start: -0.05, peakIn: 0.00, peakOut: 0.08, end: 0.14 },
  { id: "about",     anchor: 0.21, start:  0.13, peakIn: 0.17, peakOut: 0.26, end: 0.30 },
  { id: "work",      anchor: 0.39, start:  0.29, peakIn: 0.34, peakOut: 0.45, end: 0.49 },
  { id: "field",     anchor: 0.55, start:  0.48, peakIn: 0.52, peakOut: 0.60, end: 0.64 },
  { id: "academics", anchor: 0.75, start:  0.63, peakIn: 0.68, peakOut: 0.84, end: 0.89 },
  { id: "contact",   anchor: 0.97, start:  0.88, peakIn: 0.93, peakOut: 1.01, end: 1.06 },
] as const;

function chapterMotion(p: number, c: (typeof CHAPTERS)[number]) {
  if (p <= c.start || p >= c.end) {
    return { opacity: 0, y: p <= c.start ? 28 : -28, active: false };
  }
  let opacity = 1;
  let y = 0;
  if (p < c.peakIn) {
    const t = (p - c.start) / Math.max(0.001, c.peakIn - c.start);
    opacity = t;
    y = (1 - t) * 26;
  } else if (p > c.peakOut) {
    const t = (p - c.peakOut) / Math.max(0.001, c.end - c.peakOut);
    opacity = 1 - t;
    y = -t * 26;
  }
  return { opacity: Math.max(0, Math.min(1, opacity)), y, active: opacity > 0.45 };
}

// Maps global scroll progress [0..1] 1:1 to the 10 native 1344x768 HD animations!
function beatIndexFromProgress(p: number): number {
  if (p < 0.04) return 0; // 01 Calm Hello
  if (p < 0.14) return 1; // 02 Curious Thinking
  if (p < 0.28) return 2; // 03 Study Desk Coding (About Me)
  if (p < 0.39) return 3; // 04 Desk Eureka Smile (Selected Works I)
  if (p < 0.49) return 4; // 05 Go / Weiqi Strategy (Selected Works II)
  if (p < 0.60) return 5; // 06 Morning Soccer Pitch (On the Field)
  if (p < 0.70) return 6; // 07 Playful Puffed Cheeks (Academics I)
  if (p < 0.80) return 7; // 08 Cheeky Wink & Peace (Academics II)
  if (p < 0.90) return 8; // 09 Happy Chuckle (Academics III)
  return 9;               // 10 Warm Goodbye Wave (Get in Touch)
}

export default function V2Experience() {
  const [world, setWorld] = useState<World>("day");
  const [lang, setLang] = useState<Lang>("en");
  const [progress, setProgress] = useState(0);
  const [activeBeat, setActiveBeat] = useState(0);
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [scrubFrameReady, setScrubFrameReady] = useState(false);

  // Double-buffered 1344x768 HD living loop video slots (max 2 decoders -> zero mobile/Safari eviction!)
  const [slotBeats, setSlotBeats] = useState<[number, number]>([0, 1]);
  const [frontSlot, setFrontSlot] = useState<0 | 1>(0);
  const [slotReady, setSlotReady] = useState<[boolean, boolean]>([false, false]);
  const frontSlotRef = useRef<0 | 1>(0);

  const [openFolder, setOpenFolder] = useState<FolderItem | null>(null);
  const [openAcc, setOpenAcc] = useState<Record<string, boolean>>({ act: true });
  const [lightbox, setLightbox] = useState<{ src: string; caption: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const vid0Ref = useRef<HTMLVideoElement>(null);
  const vid1Ref = useRef<HTMLVideoElement>(null);
  const atlasesRef = useRef<(HTMLImageElement | null)[]>([null, null, null, null, null]);
  const atlasLoadedRef = useRef<boolean[]>([false, false, false, false, false]);
  const targetProgRef = useRef(0);
  const smoothProgRef = useRef(0);
  const lastDrawnFrameRef = useRef(-1);
  const scrollIdleTimerRef = useRef<number | null>(null);

  const copy = V2_COPY[lang];

  // Preload 1344x768 beat posters + 5 WebP scrub atlases progressively in background
  useEffect(() => {
    for (let i = 0; i < 10; i++) {
      const im = new Image();
      im.decoding = "async";
      im.src = `/kainuo/v2/beat-${i}.webp?${MEDIA_VER}`;
    }
    for (let s = 0; s < ATLAS_COUNT; s++) {
      const atlas = new Image();
      atlas.decoding = "async";
      atlas.onload = () => {
        atlasLoadedRef.current[s] = true;
        lastDrawnFrameRef.current = -1; // trigger canvas redraw if needed
      };
      atlas.src = `/kainuo/v2/scrub-atlas-${s}.webp?${MEDIA_VER}`;
      atlasesRef.current[s] = atlas;
    }
  }, []);

  // Ensure initial video readyState is caught even if loaded before hydration!
  useEffect(() => {
    const checkSlot = (idx: 0 | 1, el: HTMLVideoElement | null) => {
      if (!el) return;
      if (el.readyState >= 2) {
        setSlotReady((prev) => (prev[idx] ? prev : idx === 0 ? [true, prev[1]] : [prev[0], true]));
      }
      el.play().catch(() => {});
    };
    checkSlot(0, vid0Ref.current);
    checkSlot(1, vid1Ref.current);
  }, []);

  // Whenever activeBeat changes, load it into the back slot (if not already in a slot) and flip frontSlot!
  useEffect(() => {
    setSlotBeats((prev) => {
      if (prev[0] === activeBeat) {
        frontSlotRef.current = 0;
        setFrontSlot(0);
        vid0Ref.current?.play().catch(() => {});
        return prev;
      }
      if (prev[1] === activeBeat) {
        frontSlotRef.current = 1;
        setFrontSlot(1);
        vid1Ref.current?.play().catch(() => {});
        return prev;
      }
      const nextSlot: 0 | 1 = frontSlotRef.current === 0 ? 1 : 0;
      frontSlotRef.current = nextSlot;
      setSlotReady((r) => (nextSlot === 0 ? [false, r[1]] : [r[0], false]));
      setFrontSlot(nextSlot);
      return nextSlot === 0 ? [activeBeat, prev[1]] : [prev[0], activeBeat];
    });
  }, [activeBeat]);

  // Play newly assigned slot video immediately
  useEffect(() => {
    const el = frontSlot === 0 ? vid0Ref.current : vid1Ref.current;
    if (el) {
      if (el.readyState >= 2) {
        setSlotReady((prev) => (frontSlot === 0 ? [true, prev[1]] : [prev[0], true]));
      }
      el.play().catch(() => {});
    }
  }, [slotBeats, frontSlot]);

  // Global scroll listener -> drives both continuous 160-frame canvas scrub AND 10-beat 1344x768 living loops!
  useEffect(() => {
    let mounted = true;
    const syncScroll = (fromUserScroll: boolean) => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      targetProgRef.current = p;
      setProgress(p);
      setActiveBeat(beatIndexFromProgress(p));

      if (fromUserScroll) {
        setIsScrubbing(true);
        if (scrollIdleTimerRef.current !== null) {
          window.clearTimeout(scrollIdleTimerRef.current);
        }
        scrollIdleTimerRef.current = window.setTimeout(() => {
          if (mounted) setIsScrubbing(false);
        }, 180);
      }
    };

    syncScroll(false);
    const onScroll = () => syncScroll(true);
    const onResize = () => {
      lastDrawnFrameRef.current = -1;
      syncScroll(false);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      mounted = false;
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      if (scrollIdleTimerRef.current !== null) {
        window.clearTimeout(scrollIdleTimerRef.current);
      }
    };
  }, []);

  // 60fps Canvas Scroll-Scrubbing Render Loop (exact sub-pixel match to 1344x768 object-fit: cover; object-position: 68% 50%)
  useEffect(() => {
    let alive = true;
    const drawFrame = (fIdx: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return false;
      const s = Math.floor(fIdx / FRAMES_PER_ATLAS);
      const atlas = atlasesRef.current[s];
      if (!atlas || !atlasLoadedRef.current[s] || !atlas.naturalWidth) return false;

      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const cw = Math.max(1, Math.round(window.innerWidth * dpr));
      const ch = Math.max(1, Math.round(window.innerHeight * dpr));
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }

      const ctx = canvas.getContext("2d");
      if (!ctx) return false;

      const k = fIdx % FRAMES_PER_ATLAS;
      const col = k % ATLAS_COLS;
      const row = Math.floor(k / ATLAS_COLS);

      // Match 1344x768 (7:4) object-fit: cover; object-position: 68% 50% to 0.0px shift!
      const scale = Math.max(cw / NATIVE_W, ch / NATIVE_H);
      const dw = NATIVE_W * scale;
      const dh = NATIVE_H * scale;
      const dx = (cw - dw) * 0.68;
      const dy = (ch - dh) * 0.5;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(atlas, col * TILE_W, row * TILE_H, TILE_W, TILE_H, dx, dy, dw, dh);
      return true;
    };

    const tick = () => {
      if (!alive) return;
      const diff = targetProgRef.current - smoothProgRef.current;
      if (Math.abs(diff) > 0.0004) {
        smoothProgRef.current += diff * 0.34;
      } else {
        smoothProgRef.current = targetProgRef.current;
      }

      const fIdx = Math.min(SCRUB_FRAMES - 1, Math.max(0, Math.round(smoothProgRef.current * (SCRUB_FRAMES - 1))));
      if (fIdx !== lastDrawnFrameRef.current) {
        const ok = drawFrame(fIdx);
        setScrubFrameReady(ok);
        if (ok) lastDrawnFrameRef.current = fIdx;
      }
      requestAnimationFrame(tick);
    };

    const id = requestAnimationFrame(tick);
    return () => {
      alive = false;
      cancelAnimationFrame(id);
    };
  }, []);

  const scrollToFraction = (frac: number) => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    window.scrollTo({ top: frac * maxScroll, behavior: "smooth" });
  };

  const handleRulerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const frac = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    scrollToFraction(frac);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText("me@likainuo.com");
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      window.location.href = "mailto:me@likainuo.com";
    }
  };

  const toggleAcc = (id: string) => setOpenAcc((prev) => ({ ...prev, [id]: !prev[id] }));

  const beatLabel = copy.beats[activeBeat] || copy.beats[0];
  const showCanvasScrub = isScrubbing && scrubFrameReady;

  const mHome = chapterMotion(progress, CHAPTERS[0]);
  const mAbout = chapterMotion(progress, CHAPTERS[1]);
  const mWork = chapterMotion(progress, CHAPTERS[2]);
  const mField = chapterMotion(progress, CHAPTERS[3]);
  const mAcad = chapterMotion(progress, CHAPTERS[4]);
  const mContact = chapterMotion(progress, CHAPTERS[5]);

  const nextAction =
    progress < 0.14
      ? { label: copy.nextCue.about, target: CHAPTERS[1].anchor, up: false }
      : progress < 0.31
      ? { label: copy.nextCue.work, target: CHAPTERS[2].anchor, up: false }
      : progress < 0.49
      ? { label: copy.nextCue.field, target: CHAPTERS[3].anchor, up: false }
      : progress < 0.65
      ? { label: copy.nextCue.academics, target: CHAPTERS[4].anchor, up: false }
      : progress < 0.89
      ? { label: copy.nextCue.contact, target: CHAPTERS[5].anchor, up: false }
      : { label: copy.nextCue.top, target: 0, up: true };

  return (
    <div className="v2-root" data-world={world}>
      {/* Tall invisible scroll driver */}
      <div className="v2-scroll-driver" aria-hidden="true" />

      {/* ── FIXED FULL-VIEWPORT NATIVE 1344×768 RETINA HD + WHEEL-SCRUB STAGE ── */}
      <div className="v2-fixed-stage">
        {/* Layer 1: Instant 1344×768 Retina HD Poster for current beat (0.1s load, never blank or blurry!) */}
        <img
          src={`/kainuo/v2/beat-${activeBeat}.webp?${MEDIA_VER}`}
          alt=""
          className="v2-bg-video"
        />

        {/* Layer 2A: Double-Buffered Native 1344×768 Living HD Loop Slot A */}
        <video
          ref={vid0Ref}
          className="v2-bg-video"
          src={`/kainuo/v2/beat-${slotBeats[0]}.mp4?${MEDIA_VER}`}
          poster={`/kainuo/v2/beat-${slotBeats[0]}.webp?${MEDIA_VER}`}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          onLoadedData={() => setSlotReady((r) => [true, r[1]])}
          onCanPlay={() => setSlotReady((r) => [true, r[1]])}
          onPlaying={() => setSlotReady((r) => [true, r[1]])}
          style={{ opacity: frontSlot === 0 && slotReady[0] ? 1 : 0 }}
        />

        {/* Layer 2B: Double-Buffered Native 1344×768 Living HD Loop Slot B */}
        <video
          ref={vid1Ref}
          className="v2-bg-video"
          src={`/kainuo/v2/beat-${slotBeats[1]}.mp4?${MEDIA_VER}`}
          poster={`/kainuo/v2/beat-${slotBeats[1]}.webp?${MEDIA_VER}`}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          onLoadedData={() => setSlotReady((r) => [r[0], true])}
          onCanPlay={() => setSlotReady((r) => [r[0], true])}
          onPlaying={() => setSlotReady((r) => [r[0], true])}
          style={{ opacity: frontSlot === 1 && slotReady[1] ? 1 : 0 }}
        />

        {/* Layer 3: Synchronous 60fps <canvas> Wheel-Scrubbing Transition Filmstrip during active scrolling */}
        <canvas
          ref={canvasRef}
          className="v2-scrub-canvas"
          style={{ opacity: showCanvasScrub ? 1 : 0 }}
        />

        <div className="v2-stage-scrim" />
      </div>

      {/* ── TOP HEADER (Middle nav disappears once scrolling past Home!) ── */}
      <header className="v2-header">
        <button type="button" className="v2-brand" onClick={() => scrollToFraction(0)}>
          <svg width="20" height="14" viewBox="0 0 24 18" fill="none" aria-hidden="true">
            <path d="M2 5c3-3 6-3 9 0s6 3 11 0M2 10c3-3 6-3 9 0s6 3 11 0M2 15c3-3 6-3 9 0s6 3 11 0" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <span>Kainuo</span>
        </button>

        <nav className={`v2-nav${progress > 0.08 ? " is-hidden" : ""}`} aria-label="Primary">
          <button type="button" className={mHome.active ? "is-active" : ""} onClick={() => scrollToFraction(CHAPTERS[0].anchor)}>{copy.nav.home}</button>
          <button type="button" className={mAbout.active ? "is-active" : ""} onClick={() => scrollToFraction(CHAPTERS[1].anchor)}>{copy.nav.about}</button>
          <button type="button" className={mWork.active ? "is-active" : ""} onClick={() => scrollToFraction(CHAPTERS[2].anchor)}>{copy.nav.work}</button>
          <button type="button" className={mField.active ? "is-active" : ""} onClick={() => scrollToFraction(CHAPTERS[3].anchor)}>{copy.nav.field}</button>
          <button type="button" className={mAcad.active ? "is-active" : ""} onClick={() => scrollToFraction(CHAPTERS[4].anchor)}>{copy.nav.academics}</button>
          <button type="button" className={mContact.active ? "is-active" : ""} onClick={() => scrollToFraction(CHAPTERS[5].anchor)}>{copy.nav.contact}</button>
        </nav>

        <div className="v2-controls">
          <div className="v2-world-pill" data-active={world} role="group" aria-label="Lighting">
            <span className="v2-world-thumb" aria-hidden="true" />
            <button type="button" aria-pressed={world === "day"} onClick={() => setWorld("day")}>
              <span aria-hidden="true">☀</span> {copy.themeDay}
            </button>
            <button type="button" aria-pressed={world === "night"} onClick={() => setWorld("night")}>
              <span aria-hidden="true">☾</span> {copy.themeNight}
            </button>
          </div>

          <div className="v2-lang-pill" role="group" aria-label="Language">
            <button type="button" aria-pressed={lang === "en"} onClick={() => setLang("en")}>EN</button>
            <button type="button" aria-pressed={lang === "es"} onClick={() => setLang("es")}>ES</button>
          </div>
        </div>
      </header>

      {/* ── RIGHT-SIDE CLICKABLE DEPTH & ANIMATION RULER ── */}
      <aside className="v2-ruler">
        <div className="v2-ruler-readout v2-tabular">{beatLabel}</div>
        <div className="v2-ruler-track" onClick={handleRulerClick} title="Click to jump to any scroll depth">
          {Array.from({ length: 25 }).map((_, i) => (
            <span key={i} className={`v2-ruler-tick${i % 4 === 0 ? " major" : ""}`} />
          ))}
          <span className="v2-ruler-needle" style={{ top: `${Math.round(progress * 207)}px` }} />
        </div>
      </aside>

      {/* ── CHAPTER 1: HOME (0%..13% · Calm Hello -> Curious Thinking) ── */}
      <section
        data-chapter="home"
        className={`v2-chapter${mHome.active ? " is-interactive" : ""}`}
        style={{ opacity: mHome.opacity, transform: `translateY(${mHome.y}px)` }}
      >
        <div className="v2-chapter-body">
          <p className="v2-kicker">{copy.hero.kicker}</p>
          <h1 className="v2-hero-title">
            <span className="v2-hero-name">{copy.hero.name}</span>
            <span className="v2-hero-script">{copy.hero.script}</span>
          </h1>
          <p className="v2-hero-lede">{copy.hero.lede}</p>
          <div className="v2-actions">
            <button type="button" className="v2-btn primary" onClick={() => scrollToFraction(CHAPTERS[2].anchor)}>
              {copy.hero.ctaPrimary} <span aria-hidden="true">→</span>
            </button>
            <a href="/kainuo/Kainuo_Li_Resume.pdf" target="_blank" rel="noopener noreferrer" className="v2-btn ghost">
              {copy.hero.ctaResume} <span aria-hidden="true">↓</span>
            </a>
            <a href="https://github.com/likainuo" target="_blank" rel="noopener noreferrer" className="v2-btn ghost">
              GitHub <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </section>

      {/* ── CHAPTER 2: ABOUT ME (14%..29% · Study Desk Coding · Exact f_026 Polaroid Layout!) ── */}
      <section
        data-chapter="about"
        className={`v2-chapter${mAbout.active ? " is-interactive" : ""}`}
        style={{ opacity: mAbout.opacity, transform: `translateY(${mAbout.y}px)` }}
      >
        <div className="v2-chapter-body">
          <div className="v2-about-top">
            <div
              className="v2-polaroid"
              role="button"
              tabIndex={mAbout.active ? 0 : -1}
              onClick={() => setLightbox({ src: "/kainuo/img/years/2025.jpg", caption: "Kainuo Li — Biltmore, North Carolina" })}
            >
              <svg className="v2-paperclip" viewBox="0 0 24 48" fill="none" aria-hidden="true">
                <path d="M7 13v22a6 6 0 0 0 12 0V10a8 8 0 0 0-16 0v24" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
              </svg>
              <img src="/kainuo/img/years/2025.jpg" alt="Kainuo Li" />
              <span className="v2-polaroid-sig">Kainuo Li</span>
            </div>

            <div>
              <div className="v2-script-head">
                <span className="v2-spark" aria-hidden="true">✦</span>
                <h2 className="v2-script-h2">{copy.about.scriptTitle}</h2>
                <span className="v2-sub-dash">{copy.about.subLabel}</span>
              </div>
              <p className="v2-about-name">
                {copy.about.nameLine}
                <span>{copy.about.roleLine}</span>
              </p>
              <p className="v2-about-bio">{copy.about.bio1}</p>
              <p className="v2-about-bio">{copy.about.bio2}</p>
              <div className="v2-about-tags">
                <span>{copy.about.locTag}</span>
                <span>{copy.about.focusTag}</span>
              </div>
            </div>
          </div>

          <div className="v2-about-cols">
            <div>
              <h3 className="v2-col-script">{copy.about.col1Title}</h3>
              <div className="v2-score-tiles">
                {copy.about.scores.map((s) => (
                  <div key={s.k} className="v2-score-tile">
                    <strong className="v2-tabular">{s.v}</strong>
                    <small>{s.k}</small>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="v2-col-script">{copy.about.col2Title}</h3>
              <div className="v2-oval-pills">
                {copy.about.pills.map((p) => (
                  <span key={p}>{p}</span>
                ))}
              </div>
            </div>

            <div>
              <h3 className="v2-col-script">{copy.about.col3Title}</h3>
              <ul className="v2-star-list">
                {copy.about.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ── CHAPTER 3: SELECTED WORKS (30%..48% · Eureka Smile -> Go Strategy · Orbital 3D Folders!) ── */}
      <section
        data-chapter="work"
        className={`v2-chapter${mWork.active ? " is-interactive" : ""}`}
        style={{ opacity: mWork.opacity, transform: `translateY(${mWork.y}px)` }}
      >
        <div className="v2-chapter-body">
          <div className="v2-orbit-stage">
            <div className="v2-orbit-center">
              <p className="v2-orbit-script">
                {copy.work.scriptTop} <span className="v2-spark">✦</span>
                <br />
                <span className="v2-spark" style={{ fontSize: 15 }}>✧</span> {copy.work.scriptBot}
              </p>
              <span className="v2-orbit-sub">— {copy.work.subLabel} —</span>
            </div>

            {copy.work.folders.map((folder) => (
              <button
                key={folder.id}
                type="button"
                className={`v2-orbit-folder slot-${folder.slot}`}
                style={{ ["--f-light" as string]: folder.color, ["--f-dark" as string]: folder.colorDark }}
                tabIndex={mWork.active ? 0 : -1}
                onClick={() => setOpenFolder(folder)}
              >
                <div className="v2-folder-3d" aria-hidden="true">
                  <div className="v2-folder-back" />
                  <div className="v2-folder-sheet s1">{folder.sheets[0]}</div>
                  <div className="v2-folder-sheet s2">{folder.sheets[1]}</div>
                  <div className="v2-folder-sheet s3">{folder.sheets[2]}</div>
                  <div className="v2-folder-front" />
                </div>
                <span className="v2-orbit-label">{folder.title}</span>
                <span className="v2-orbit-sublabel">{folder.subtitle}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── CHAPTER 4: ON THE FIELD (49%..63% · Morning Soccer Pitch) ── */}
      <section
        data-chapter="field"
        className={`v2-chapter${mField.active ? " is-interactive" : ""}`}
        style={{ opacity: mField.opacity, transform: `translateY(${mField.y}px)` }}
      >
        <div className="v2-chapter-body">
          <div className="v2-script-head">
            <span className="v2-spark" aria-hidden="true">✦</span>
            <h2 className="v2-script-h2">{copy.field.scriptTitle}</h2>
            <span className="v2-sub-dash">{copy.field.subLabel}</span>
          </div>
          <p className="v2-field-lead">{copy.field.lead}</p>

          <div className="v2-field-grid">
            {copy.field.disciplines.map((d) => (
              <div key={d.title} className="v2-field-item">
                <strong>{d.title}</strong>
                <small>{d.years}</small>
                <p>{d.note}</p>
              </div>
            ))}
          </div>

          <div className="v2-mini-photos">
            {copy.field.photos.map((ph) => (
              <button
                key={ph.src}
                type="button"
                className="v2-mini-photo"
                tabIndex={mField.active ? 0 : -1}
                onClick={() => setLightbox({ src: ph.src, caption: `${ph.year} — ${ph.caption}` })}
              >
                <img src={ph.src} alt={ph.caption} loading="lazy" />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── CHAPTER 5: ACADEMICS & PLAYFUL BEATS (64%..88% · Puffed Cheeks -> Wink ✌️ -> Happy Chuckle 😄) ── */}
      <section
        data-chapter="academics"
        className={`v2-chapter${mAcad.active ? " is-interactive" : ""}`}
        style={{ opacity: mAcad.opacity, transform: `translateY(${mAcad.y}px)` }}
      >
        <div className="v2-chapter-body">
          <div className="v2-script-head">
            <span className="v2-spark" aria-hidden="true">✦</span>
            <h2 className="v2-script-h2">{copy.academics.scriptTitle}</h2>
            <span className="v2-sub-dash">{copy.academics.subLabel}</span>
          </div>
          <p className="v2-playful-note">{copy.academics.playfulNote}</p>

          <div className="v2-accordion">
            {copy.academics.rows.map((row) => {
              const isOpen = !!openAcc[row.id];
              return (
                <div key={row.id} className={`v2-acc-item${isOpen ? " is-open" : ""}`}>
                  <button
                    type="button"
                    className="v2-acc-btn"
                    tabIndex={mAcad.active ? 0 : -1}
                    aria-expanded={isOpen}
                    onClick={() => toggleAcc(row.id)}
                  >
                    <span className="v2-acc-year">{row.year}</span>
                    <span className="v2-acc-title">{row.title}</span>
                    <span className="v2-acc-meta">{row.meta}</span>
                    <span className="v2-acc-plus" aria-hidden="true">+</span>
                  </button>
                  <div className="v2-acc-panel">
                    <div className="v2-acc-body">
                      <p>{row.body}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── CHAPTER 6: GET IN TOUCH (89%..100% · Warm Goodbye Wave 👋 · Exact f_028 Envelope!) ── */}
      <section
        data-chapter="contact"
        className={`v2-chapter${mContact.active ? " is-interactive" : ""}`}
        style={{ opacity: mContact.opacity, transform: `translateY(${mContact.y}px)` }}
      >
        <div className="v2-chapter-body">
          <div className="v2-contact-layout">
            <div
              className="v2-envelope"
              role="button"
              tabIndex={mContact.active ? 0 : -1}
              onClick={handleCopyEmail}
              aria-label={copy.contact.copyEmail}
            >
              <div className="v2-env-flap" aria-hidden="true" />
              <div className="v2-env-letter">{copy.contact.envelopeFront}</div>
              <div className="v2-env-pocket">
                <span className="v2-env-seal">✦</span>
              </div>
            </div>

            <div style={{ maxWidth: 430 }}>
              <div className="v2-script-head" style={{ marginBottom: 8 }}>
                <span className="v2-spark" aria-hidden="true">✦</span>
                <h2 className="v2-script-h2">{copy.contact.scriptTitle}</h2>
                <span className="v2-sub-dash">{copy.contact.subLabel}</span>
              </div>
              <p style={{ margin: "0 0 10px", fontSize: 14.5, lineHeight: 1.6, color: "var(--v2-ink-2)" }}>
                {copy.contact.lead}
              </p>
              <div className="v2-email-row">
                <a href="mailto:me@likainuo.com" className="v2-email-link">me@likainuo.com</a>
                <button type="button" className="v2-copy-icon" onClick={handleCopyEmail}>
                  {copied ? `✓ ${copy.contact.copied}` : copy.contact.copyEmail}
                </button>
              </div>
              <div className="v2-actions">
                <a href="mailto:me@likainuo.com" className="v2-btn primary">{copy.contact.sendMail}</a>
                <a href="https://github.com/likainuo" target="_blank" rel="noopener noreferrer" className="v2-btn ghost">
                  GitHub ↗
                </a>
                <a href="/kainuo/Kainuo_Li_Resume.pdf" target="_blank" rel="noopener noreferrer" className="v2-btn ghost">
                  {copy.contact.resumeBtn}
                </a>
                <button type="button" className="v2-btn ghost" onClick={() => scrollToFraction(0)}>
                  {copy.contact.backTop}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── BOTTOM MINIMAL CINEMA BAR ── */}
      <div className="v2-bottom-bar">
        <div className="v2-bottom-beat v2-tabular">
          <span className="v2-bottom-dot" />
          <span>{beatLabel}</span>
        </div>

        <button type="button" className="v2-bottom-next" onClick={() => scrollToFraction(nextAction.target)}>
          {nextAction.up && <span aria-hidden="true">⌃</span>}
          <span>{nextAction.label}</span>
          {!nextAction.up && <span aria-hidden="true">⌄</span>}
        </button>

        <div className="v2-bottom-pct v2-tabular">{Math.round(progress * 100)}%</div>
      </div>

      {/* Folder Detail Modal */}
      {openFolder && (
        <div className="v2-modal-bg" onClick={() => setOpenFolder(null)}>
          <div className="v2-modal" onClick={(e) => e.stopPropagation()}>
            <p className="v2-kicker" style={{ marginBottom: 10 }}>{openFolder.index} · {openFolder.tag}</p>
            <h3 style={{ margin: "0 0 12px", font: "600 26px/1.15 var(--v2-display)", letterSpacing: "-0.025em" }}>{openFolder.title}</h3>
            <p style={{ margin: "0 0 12px", color: "var(--v2-ink-2)", fontSize: 15, lineHeight: 1.68 }}>
              {openFolder.summary}
            </p>
            <p style={{ margin: 0, color: "var(--v2-ink-3)", fontSize: 14, lineHeight: 1.68 }}>
              {openFolder.detail}
            </p>
            <div className="v2-chips">
              {openFolder.chips.map((c) => <span key={c}>{c}</span>)}
            </div>
            <div className="v2-actions">
              {openFolder.href && (
                <a
                  href={openFolder.href}
                  target={openFolder.external ? "_blank" : undefined}
                  rel={openFolder.external ? "noopener noreferrer" : undefined}
                  className="v2-btn primary"
                >
                  {copy.work.openLabel}
                </a>
              )}
              <button type="button" className="v2-btn ghost" onClick={() => setOpenFolder(null)}>
                {copy.work.closeLabel}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Photo Lightbox */}
      {lightbox && (
        <div className="v2-lightbox" onClick={() => setLightbox(null)}>
          <img src={lightbox.src} alt={lightbox.caption} />
          <p>{lightbox.caption}</p>
        </div>
      )}
    </div>
  );
}
