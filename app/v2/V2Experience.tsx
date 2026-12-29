"use client";

import React, { useEffect, useRef, useState } from "react";
import { V2_COPY, type FolderItem, type Lang } from "./v2-data";

type World = "day" | "night";

const MEDIA_VER = "v=10";
const SCRUB_FRAMES = 120;
const SHEET_COLS = 3;
const SHEET_ROWS = 5;
const FRAMES_PER_SHEET = SHEET_COLS * SHEET_ROWS; // 15
const SHEET_COUNT = 8; // 8 * 15 = 120 frames
const TILE_W = 864;
const TILE_H = 486;

// Level-0 Coarse Instant Atlas (ALL 120 frames in one ~342KB WebP for 0-gap instant jumps!)
const MINI_COLS = 10;
const MINI_W = 240;
const MINI_H = 135;

const NATIVE_W = 1344;
const NATIVE_H = 768;

// Exact scroll progress [0..1] centers for each of the 6 full-viewport chapters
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
    return { opacity: 0, y: p <= c.start ? 24 : -24, active: false };
  }
  let opacity = 1;
  let y = 0;
  if (p < c.peakIn) {
    const t = (p - c.start) / Math.max(0.001, c.peakIn - c.start);
    opacity = t;
    y = (1 - t) * 22;
  } else if (p > c.peakOut) {
    const t = (p - c.peakOut) / Math.max(0.001, c.end - c.peakOut);
    opacity = 1 - t;
    y = -t * 22;
  }
  return { opacity: Math.max(0, Math.min(1, opacity)), y, active: opacity > 0.45 };
}

function beatIndexFromProgress(p: number): number {
  if (p < 0.04) return 0;
  if (p < 0.14) return 1;
  if (p < 0.28) return 2;
  if (p < 0.39) return 3;
  if (p < 0.49) return 4;
  if (p < 0.60) return 5;
  if (p < 0.70) return 6;
  if (p < 0.80) return 7;
  if (p < 0.90) return 8;
  return 9;
}

function cueStageFromProgress(p: number): number {
  if (p < 0.14) return 0;
  if (p < 0.31) return 1;
  if (p < 0.49) return 2;
  if (p < 0.65) return 3;
  if (p < 0.89) return 4;
  return 5;
}

function activeNavFromProgress(p: number): number {
  for (let i = 0; i < CHAPTERS.length; i++) {
    if (chapterMotion(p, CHAPTERS[i]).active) return i;
  }
  let closest = 0;
  let bestDist = Infinity;
  for (let i = 0; i < CHAPTERS.length; i++) {
    const d = Math.abs(p - CHAPTERS[i].anchor);
    if (d < bestDist) {
      bestDist = d;
      closest = i;
    }
  }
  return closest;
}

interface NavJumpState {
  active: boolean;
  fromChapter: number;
  toChapter: number;
  toP: number;
  destBeat: number;
  until: number;
}

export default function V2Experience() {
  const [world, setWorld] = useState<World>("day");
  const [lang, setLang] = useState<Lang>("en");
  const [activeBeat, setActiveBeat] = useState(0);
  // Pre-decoded poster beat: ONLY swaps <img src> AFTER new image finishes decoding (0 white/blue flash!)
  const [displayedPosterBeat, setDisplayedPosterBeat] = useState(0);
  const [cueStage, setCueStage] = useState(0);
  const [activeNav, setActiveNav] = useState(0);

  // Staged First-Paint-First boot gates
  const [videoBooted, setVideoBooted] = useState(false);
  const [secondaryArmed, setSecondaryArmed] = useState(false);
  const [nearAbout, setNearAbout] = useState(false);
  const [nearField, setNearField] = useState(false);
  const nearAboutRef = useRef(false);
  const nearFieldRef = useRef(false);
  const secondaryArmedRef = useRef(false);

  // Double-buffered 1344x768 HD living loop video slots (max 2 decoders)
  const [slotBeats, setSlotBeats] = useState<[number, number]>([0, 1]);
  const [frontSlot, setFrontSlot] = useState<0 | 1>(0);
  const [slotReady, setSlotReady] = useState<[boolean, boolean]>([false, false]);
  const frontSlotRef = useRef<0 | 1>(0);

  const [openFolder, setOpenFolder] = useState<FolderItem | null>(null);
  const [openAcc, setOpenAcc] = useState<Record<string, boolean>>({ act: true });
  const [lightbox, setLightbox] = useState<{ src: string; caption: string } | null>(null);
  const [copied, setCopied] = useState(false);

  // Direct DOM refs for zero-React-rerender 120Hz scroll updates
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ctx2dRef = useRef<CanvasRenderingContext2D | null>(null);
  const canvasSizeRef = useRef<{ w: number; h: number }>({ w: 0, h: 0 });
  const vid0Ref = useRef<HTMLVideoElement>(null);
  const vid1Ref = useRef<HTMLVideoElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const needleRef = useRef<HTMLSpanElement>(null);
  const pctRef = useRef<HTMLDivElement>(null);
  const chapterRefs = useRef<(HTMLElement | null)[]>([null, null, null, null, null, null]);
  const chapterHiddenRef = useRef<boolean[]>([false, true, true, true, true, true]);

  // Two-tier Coarse-to-Fine off-main-thread ImageBitmaps
  const miniBitmapsRef = useRef<(ImageBitmap | null)[]>(new Array(SCRUB_FRAMES).fill(null));
  const miniSheetImgRef = useRef<HTMLImageElement | null>(null);
  const miniStatusRef = useRef<"idle" | "loading" | "ready">("idle");

  const frameBitmapsRef = useRef<(ImageBitmap | null)[]>(new Array(SCRUB_FRAMES).fill(null));
  const fallbackSheetsRef = useRef<(HTMLImageElement | null)[]>(new Array(SHEET_COUNT).fill(null));
  const sheetStatusRef = useRef<("idle" | "loading" | "ready")[]>(new Array(SHEET_COUNT).fill("idle"));
  const ensureMiniRef = useRef<() => Promise<void>>(async () => {});
  const ensureSheetRef = useRef<(sIdx: number) => Promise<void>>(async () => {});
  const decodedPostersRef = useRef<Set<number>>(new Set([0]));
  const decodePosterRef = useRef<(beat: number) => Promise<void>>(async () => {});

  // Programmatic menu/button jump guard: suppresses intermediate chapters & intermediate video swaps!
  const navJumpRef = useRef<NavJumpState>({
    active: false,
    fromChapter: 0,
    toChapter: 0,
    toP: 0,
    destBeat: 0,
    until: 0,
  });

  const targetProgRef = useRef(0);
  const smoothProgRef = useRef(0);
  const lastDrawnFrameRef = useRef(-1);
  const lastDrawnTierRef = useRef<0 | 1 | 2>(0);
  const rafIdRef = useRef<number | null>(null);
  const isScrubbingRef = useRef(false);
  const scrollIdleTimerRef = useRef<number | null>(null);
  const activeBeatRef = useRef(0);
  const cueStageRef = useRef(0);
  const activeNavRef = useRef(0);

  const copy = V2_COPY[lang];

  // Pre-decode helper for beat posters so <img src> NEVER swaps to an uncached/undecoded URL!
  useEffect(() => {
    const decodeBeatPoster = async (b: number) => {
      if (b < 0 || b >= 10) return;
      if (decodedPostersRef.current.has(b)) return;
      const im = new Image();
      im.decoding = "async";
      im.src = `/kainuo/v2/beat-${b}.webp?${MEDIA_VER}`;
      try {
        if (typeof im.decode === "function") {
          await im.decode();
        } else {
          await new Promise<void>((res) => {
            im.onload = () => res();
            im.onerror = () => res();
          });
        }
      } catch {}
      decodedPostersRef.current.add(b);
    };
    decodePosterRef.current = decodeBeatPoster;
  }, []);

  // Only swap displayedPosterBeat once the target poster bitmap is 100% decoded in browser memory!
  useEffect(() => {
    if (decodedPostersRef.current.has(activeBeat)) {
      setDisplayedPosterBeat(activeBeat);
      return;
    }
    let cancelled = false;
    (async () => {
      await decodePosterRef.current(activeBeat);
      if (!cancelled) {
        setDisplayedPosterBeat(activeBeat);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [activeBeat]);

  // Stage 1 -> Stage 2: Boot hero video AFTER first paint
  useEffect(() => {
    const reduced = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    let timer: number | null = null;
    const raf1 = window.requestAnimationFrame(() => {
      timer = window.setTimeout(() => {
        setVideoBooted(true);
      }, 40);
    });
    const fallbackArm = window.setTimeout(() => {
      if (!secondaryArmedRef.current) {
        secondaryArmedRef.current = true;
        setSecondaryArmed(true);
      }
    }, 1400);

    return () => {
      window.cancelAnimationFrame(raf1);
      if (timer !== null) window.clearTimeout(timer);
      window.clearTimeout(fallbackArm);
    };
  }, []);

  // Coarse-to-Fine background-thread ImageBitmap loader
  useEffect(() => {
    let cancelled = false;
    const bitmapsToClean: ImageBitmap[] = [];

    const loadMiniAtlas = async () => {
      if (cancelled || miniStatusRef.current !== "idle") return;
      miniStatusRef.current = "loading";
      const url = `/kainuo/v2/scrub-mini.webp?${MEDIA_VER}`;
      try {
        if (typeof window.createImageBitmap === "function") {
          const resp = await fetch(url);
          const blob = await resp.blob();
          if (cancelled) return;
          const fullBmp = await createImageBitmap(blob);
          const crops: Promise<ImageBitmap>[] = [];
          for (let f = 0; f < SCRUB_FRAMES; f++) {
            const col = f % MINI_COLS;
            const row = Math.floor(f / MINI_COLS);
            crops.push(createImageBitmap(fullBmp, col * MINI_W, row * MINI_H, MINI_W, MINI_H));
          }
          const tiles = await Promise.all(crops);
          fullBmp.close();
          if (cancelled) {
            tiles.forEach((b) => b.close());
            return;
          }
          for (let f = 0; f < tiles.length; f++) {
            miniBitmapsRef.current[f] = tiles[f];
            bitmapsToClean.push(tiles[f]);
          }
          miniStatusRef.current = "ready";
          lastDrawnFrameRef.current = -1;
          return;
        }
      } catch {}

      await new Promise<void>((resolve) => {
        const im = new Image();
        im.decoding = "async";
        im.onload = () => {
          if (!cancelled) {
            miniSheetImgRef.current = im;
            miniStatusRef.current = "ready";
            lastDrawnFrameRef.current = -1;
          }
          resolve();
        };
        im.onerror = () => resolve();
        im.src = url;
      });
    };

    const loadSheet = async (sIdx: number) => {
      if (cancelled || sIdx < 0 || sIdx >= SHEET_COUNT) return;
      if (sheetStatusRef.current[sIdx] !== "idle") return;
      sheetStatusRef.current[sIdx] = "loading";
      const url = `/kainuo/v2/scrub-s${sIdx}.webp?${MEDIA_VER}`;

      try {
        if (typeof window.createImageBitmap === "function") {
          const resp = await fetch(url, { priority: "low" } as RequestInit);
          const blob = await resp.blob();
          if (cancelled) return;
          const fullBmp = await createImageBitmap(blob);
          const crops: Promise<ImageBitmap>[] = [];
          for (let k = 0; k < FRAMES_PER_SHEET; k++) {
            const col = k % SHEET_COLS;
            const row = Math.floor(k / SHEET_COLS);
            crops.push(createImageBitmap(fullBmp, col * TILE_W, row * TILE_H, TILE_W, TILE_H));
          }
          const tiles = await Promise.all(crops);
          fullBmp.close();
          if (cancelled) {
            tiles.forEach((b) => b.close());
            return;
          }
          for (let k = 0; k < tiles.length; k++) {
            frameBitmapsRef.current[sIdx * FRAMES_PER_SHEET + k] = tiles[k];
            bitmapsToClean.push(tiles[k]);
          }
          sheetStatusRef.current[sIdx] = "ready";
          lastDrawnFrameRef.current = -1;
          return;
        }
      } catch {}

      await new Promise<void>((resolve) => {
        const im = new Image();
        im.decoding = "async";
        im.onload = () => {
          if (!cancelled) {
            fallbackSheetsRef.current[sIdx] = im;
            sheetStatusRef.current[sIdx] = "ready";
            lastDrawnFrameRef.current = -1;
          }
          resolve();
        };
        im.onerror = () => resolve();
        im.src = url;
      });
    };

    ensureMiniRef.current = loadMiniAtlas;
    ensureSheetRef.current = loadSheet;

    return () => {
      cancelled = true;
      bitmapsToClean.forEach((b) => {
        try {
          b.close();
        } catch {}
      });
    };
  }, []);

  // Stage 3: Pre-decode all 10 lightweight beat posters (~350KB total) + Coarse 120-frame atlas + trickle HD sheets
  useEffect(() => {
    if (!secondaryArmed) return;
    let cancelled = false;

    const waitIdle = (ms: number) =>
      new Promise<void>((resolve) => {
        const ric = (window as unknown as { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => void }).requestIdleCallback;
        if (typeof ric === "function") {
          window.setTimeout(() => ric(() => resolve(), { timeout: 600 }), ms);
        } else {
          window.setTimeout(resolve, ms + 120);
        }
      });

    (async () => {
      await ensureMiniRef.current();
      if (cancelled) return;
      // Warm all 10 beat posters (~35KB each) so clicking ANY menu chapter has an instant pre-decoded poster!
      for (const b of [1, 2, 4, 5, 7, 9, 3, 6, 8]) {
        if (cancelled) return;
        void decodePosterRef.current(b);
      }
      const curSheet = Math.min(SHEET_COUNT - 1, Math.max(0, Math.floor((targetProgRef.current * (SCRUB_FRAMES - 1)) / FRAMES_PER_SHEET)));
      await ensureSheetRef.current(curSheet);
      if (cancelled) return;
      if (curSheet + 1 < SHEET_COUNT) {
        await waitIdle(180);
        await ensureSheetRef.current(curSheet + 1);
      }
      for (let s = 0; s < SHEET_COUNT; s++) {
        if (cancelled) break;
        if (sheetStatusRef.current[s] === "idle") {
          await waitIdle(320);
          if (cancelled) break;
          await ensureSheetRef.current(s);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [secondaryArmed]);

  // Warm neighbor beat posters on manual beat progression
  useEffect(() => {
    if (!secondaryArmed) return;
    for (const b of [activeBeat, activeBeat + 1, activeBeat - 1]) {
      if (b >= 0 && b < 10) {
        void decodePosterRef.current(b);
      }
    }
  }, [activeBeat, secondaryArmed]);

  // Swap video double-buffer only when activeBeat settles (never thrash across intermediate beats during menu click!)
  useEffect(() => {
    if (!videoBooted) return;
    setSlotBeats((prev) => {
      if (prev[0] === activeBeat) {
        frontSlotRef.current = 0;
        setFrontSlot(0);
        vid0Ref.current?.play().catch(() => {});
        vid1Ref.current?.pause();
        return prev;
      }
      if (prev[1] === activeBeat) {
        frontSlotRef.current = 1;
        setFrontSlot(1);
        vid1Ref.current?.play().catch(() => {});
        vid0Ref.current?.pause();
        return prev;
      }
      const nextSlot: 0 | 1 = frontSlotRef.current === 0 ? 1 : 0;
      frontSlotRef.current = nextSlot;
      setSlotReady((r) => (nextSlot === 0 ? [false, r[1]] : [r[0], false]));
      setFrontSlot(nextSlot);
      return nextSlot === 0 ? [activeBeat, prev[1]] : [prev[0], activeBeat];
    });
  }, [activeBeat, videoBooted]);

  useEffect(() => {
    if (!videoBooted) return;
    const activeEl = frontSlot === 0 ? vid0Ref.current : vid1Ref.current;
    const backEl = frontSlot === 0 ? vid1Ref.current : vid0Ref.current;
    backEl?.pause();
    if (activeEl) {
      if (activeEl.readyState >= 2) {
        setSlotReady((prev) => (frontSlot === 0 ? [true, prev[1]] : [prev[0], true]));
      }
      activeEl.play().catch(() => {});
    }
  }, [slotBeats, frontSlot, videoBooted]);

  // Demand-driven 120Hz Direct-DOM Scroll & Coarse-to-Fine Canvas Engine
  useEffect(() => {
    let mounted = true;

    const syncCanvasSize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      const cw = Math.max(1, Math.round(window.innerWidth * dpr));
      const ch = Math.max(1, Math.round(window.innerHeight * dpr));
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
        canvasSizeRef.current = { w: cw, h: ch };
        ctx2dRef.current = canvas.getContext("2d", { alpha: false });
      }
    };

    const drawScrubFrame = (fIdx: number): 0 | 1 | 2 => {
      const ctx = ctx2dRef.current;
      if (!ctx) return 0;
      const { w: cw, h: ch } = canvasSizeRef.current;
      if (!cw || !ch) return 0;

      const sIdx = Math.floor(fIdx / FRAMES_PER_SHEET);
      if (sheetStatusRef.current[sIdx] === "idle") {
        void ensureSheetRef.current(sIdx);
      }

      const scale = Math.max(cw / NATIVE_W, ch / NATIVE_H);
      const dw = NATIVE_W * scale;
      const dh = NATIVE_H * scale;
      const dx = (cw - dw) * 0.68;
      const dy = (ch - dh) * 0.5;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "medium";

      const bmp = frameBitmapsRef.current[fIdx];
      if (bmp) {
        ctx.drawImage(bmp, dx, dy, dw, dh);
        return 2;
      }
      const sheet = fallbackSheetsRef.current[sIdx];
      if (sheet && sheet.naturalWidth) {
        const k = fIdx % FRAMES_PER_SHEET;
        ctx.drawImage(sheet, (k % SHEET_COLS) * TILE_W, Math.floor(k / SHEET_COLS) * TILE_H, TILE_W, TILE_H, dx, dy, dw, dh);
        return 2;
      }

      const miniBmp = miniBitmapsRef.current[fIdx];
      if (miniBmp) {
        ctx.drawImage(miniBmp, dx, dy, dw, dh);
        return 1;
      }
      const miniImg = miniSheetImgRef.current;
      if (miniImg && miniImg.naturalWidth) {
        ctx.drawImage(miniImg, (fIdx % MINI_COLS) * MINI_W, Math.floor(fIdx / MINI_COLS) * MINI_H, MINI_W, MINI_H, dx, dy, dw, dh);
        return 1;
      }
      return 0;
    };

    const hideCanvasWhenPosterReady = () => {
      const b = activeBeatRef.current;
      if (decodedPostersRef.current.has(b)) {
        if (canvasRef.current) canvasRef.current.style.opacity = "0";
      } else {
        void decodePosterRef.current(b).then(() => {
          if (!isScrubbingRef.current && canvasRef.current) {
            canvasRef.current.style.opacity = "0";
          }
        });
      }
    };

    const applyDOMAtProgress = (p: number) => {
      const jump = navJumpRef.current;
      if (jump.active && (Math.abs(p - jump.toP) < 0.012 || performance.now() > jump.until)) {
        jump.active = false;
      }

      if (!nearAboutRef.current && (p > 0.04 || (jump.active && jump.toChapter === 1))) {
        nearAboutRef.current = true;
        setNearAbout(true);
      }
      if (!nearFieldRef.current && (p > 0.28 || (jump.active && jump.toChapter === 3))) {
        nearFieldRef.current = true;
        setNearField(true);
      }

      // 1. Update 6 chapters directly in DOM — NEVER flash intermediate chapters during a menu jump!
      for (let i = 0; i < CHAPTERS.length; i++) {
        const el = chapterRefs.current[i];
        if (!el) continue;

        // Suppress intermediate chapters when flying from fromChapter -> toChapter via menu click!
        if (jump.active && i !== jump.fromChapter && i !== jump.toChapter) {
          if (!chapterHiddenRef.current[i]) {
            chapterHiddenRef.current[i] = true;
            el.style.opacity = "0";
            el.style.visibility = "hidden";
            el.classList.remove("is-interactive");
          }
          continue;
        }

        const m = chapterMotion(p, CHAPTERS[i]);
        if (m.opacity <= 0.003) {
          if (!chapterHiddenRef.current[i]) {
            chapterHiddenRef.current[i] = true;
            el.style.opacity = "0";
            el.style.visibility = "hidden";
            el.classList.remove("is-interactive");
          }
        } else {
          if (chapterHiddenRef.current[i]) {
            chapterHiddenRef.current[i] = false;
            el.style.visibility = "visible";
          }
          el.style.opacity = m.opacity.toFixed(3);
          el.style.transform = `translate3d(0, ${m.y.toFixed(1)}px, 0)`;
          if (m.active) {
            el.classList.add("is-interactive");
          } else {
            el.classList.remove("is-interactive");
          }
        }
      }

      // 2. Right ruler needle GPU transform & bottom % readout (keep top menu bar cleanly visible at all depths!)
      if (needleRef.current) {
        needleRef.current.style.transform = `translate3d(0, ${(p * 207).toFixed(1)}px, 0)`;
      }
      if (pctRef.current) {
        pctRef.current.textContent = `${Math.round(p * 100)}%`;
      }

      // 3. During programmatic menu jump, keep beat/nav/cue locked to destination (ZERO intermediate strobing!)
      if (jump.active) {
        return;
      }

      const nextBeat = beatIndexFromProgress(p);
      if (nextBeat !== activeBeatRef.current) {
        activeBeatRef.current = nextBeat;
        setActiveBeat(nextBeat);
      }
      const nextCue = cueStageFromProgress(p);
      if (nextCue !== cueStageRef.current) {
        cueStageRef.current = nextCue;
        setCueStage(nextCue);
      }
      const nextNav = activeNavFromProgress(p);
      if (nextNav !== activeNavRef.current) {
        activeNavRef.current = nextNav;
        setActiveNav(nextNav);
      }
    };

    const tick = () => {
      rafIdRef.current = null;
      if (!mounted) return;

      const diff = targetProgRef.current - smoothProgRef.current;
      const stillMoving = Math.abs(diff) > 0.00035;
      if (stillMoving) {
        smoothProgRef.current += diff * 0.74;
      } else {
        smoothProgRef.current = targetProgRef.current;
      }

      const p = smoothProgRef.current;
      applyDOMAtProgress(p);

      // Only draw continuous scrub canvas during manual wheel/trackpad scrolling (not during menu-click crossfades!)
      if (isScrubbingRef.current && !navJumpRef.current.active) {
        const fIdx = Math.min(SCRUB_FRAMES - 1, Math.max(0, Math.round(p * (SCRUB_FRAMES - 1))));
        const hasHdNow = !!(frameBitmapsRef.current[fIdx] || fallbackSheetsRef.current[Math.floor(fIdx / FRAMES_PER_SHEET)]);
        if (fIdx !== lastDrawnFrameRef.current || (lastDrawnTierRef.current === 1 && hasHdNow)) {
          const tier = drawScrubFrame(fIdx);
          if (tier > 0) {
            lastDrawnFrameRef.current = fIdx;
            lastDrawnTierRef.current = tier;
            if (canvasRef.current) canvasRef.current.style.opacity = "1";
          }
        }
      }

      if (stillMoving) {
        rafIdRef.current = window.requestAnimationFrame(tick);
      }
    };

    const scheduleTick = () => {
      if (rafIdRef.current === null) {
        rafIdRef.current = window.requestAnimationFrame(tick);
      }
    };

    syncCanvasSize();
    const initMax = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const initP = Math.min(1, Math.max(0, window.scrollY / initMax));
    targetProgRef.current = initP;
    smoothProgRef.current = initP;
    chapterHiddenRef.current = [false, false, false, false, false, false];
    applyDOMAtProgress(initP);

    const onScroll = () => {
      if (!secondaryArmedRef.current) {
        secondaryArmedRef.current = true;
        setSecondaryArmed(true);
      }
      if (miniStatusRef.current === "idle") {
        void ensureMiniRef.current();
      }
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      targetProgRef.current = p;

      const jumpSheet = Math.floor((p * (SCRUB_FRAMES - 1)) / FRAMES_PER_SHEET);
      if (sheetStatusRef.current[jumpSheet] === "idle") {
        void ensureSheetRef.current(jumpSheet);
      }

      // If this scroll event comes from a menu click jump, keep scrub canvas hidden so background makes 1 clean cut!
      if (!navJumpRef.current.active) {
        isScrubbingRef.current = true;
        if (scrollIdleTimerRef.current !== null) {
          window.clearTimeout(scrollIdleTimerRef.current);
        }
        scrollIdleTimerRef.current = window.setTimeout(() => {
          isScrubbingRef.current = false;
          hideCanvasWhenPosterReady();
        }, 130);
      }

      scheduleTick();
    };

    // Cancel menuJump guard immediately if user grabs mouse wheel or touch during a jump
    const cancelNavJumpOnManualInput = () => {
      if (navJumpRef.current.active) {
        navJumpRef.current.active = false;
      }
    };

    const onResize = () => {
      syncCanvasSize();
      lastDrawnFrameRef.current = -1;
      scheduleTick();
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", cancelNavJumpOnManualInput, { passive: true });
    window.addEventListener("touchmove", cancelNavJumpOnManualInput, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      mounted = false;
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", cancelNavJumpOnManualInput);
      window.removeEventListener("touchmove", cancelNavJumpOnManualInput);
      window.removeEventListener("resize", onResize);
      if (rafIdRef.current !== null) window.cancelAnimationFrame(rafIdRef.current);
      if (scrollIdleTimerRef.current !== null) window.clearTimeout(scrollIdleTimerRef.current);
    };
  }, []);

  const scrollToFraction = (frac: number, explicitChapterIdx?: number) => {
    if (!secondaryArmedRef.current) {
      secondaryArmedRef.current = true;
      setSecondaryArmed(true);
    }
    const clamped = Math.min(1, Math.max(0, frac));
    const destChapter = explicitChapterIdx ?? activeNavFromProgress(clamped);
    const destBeat = beatIndexFromProgress(clamped);
    const destCue = cueStageFromProgress(clamped);

    // Hide scrub canvas & immediately lock nav/beat/cue to destination so intermediate scenes NEVER flash!
    isScrubbingRef.current = false;
    if (scrollIdleTimerRef.current !== null) {
      window.clearTimeout(scrollIdleTimerRef.current);
      scrollIdleTimerRef.current = null;
    }
    if (canvasRef.current) {
      canvasRef.current.style.opacity = "0";
    }

    navJumpRef.current = {
      active: true,
      fromChapter: activeNavRef.current,
      toChapter: destChapter,
      toP: clamped,
      destBeat,
      until: performance.now() + 1150,
    };

    if (destChapter === 1 && !nearAboutRef.current) {
      nearAboutRef.current = true;
      setNearAbout(true);
    }
    if (destChapter === 3 && !nearFieldRef.current) {
      nearFieldRef.current = true;
      setNearField(true);
    }

    activeNavRef.current = destChapter;
    setActiveNav(destChapter);
    cueStageRef.current = destCue;
    setCueStage(destCue);
    activeBeatRef.current = destBeat;
    setActiveBeat(destBeat);

    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    window.scrollTo({ top: clamped * maxScroll, behavior: "smooth" });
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

  const nextAction =
    cueStage === 0
      ? { label: copy.nextCue.about, target: CHAPTERS[1].anchor, ch: 1, up: false }
      : cueStage === 1
      ? { label: copy.nextCue.work, target: CHAPTERS[2].anchor, ch: 2, up: false }
      : cueStage === 2
      ? { label: copy.nextCue.field, target: CHAPTERS[3].anchor, ch: 3, up: false }
      : cueStage === 3
      ? { label: copy.nextCue.academics, target: CHAPTERS[4].anchor, ch: 4, up: false }
      : cueStage === 4
      ? { label: copy.nextCue.contact, target: CHAPTERS[5].anchor, ch: 5, up: false }
      : { label: copy.nextCue.top, target: 0, ch: 0, up: true };

  const armSecondary = () => {
    if (!secondaryArmedRef.current) {
      secondaryArmedRef.current = true;
      setSecondaryArmed(true);
    }
  };

  const showSlot1Src = videoBooted && (secondaryArmed || frontSlot === 1);

  return (
    <div className="v2-root" data-world={world}>
      {/* Tall invisible scroll driver */}
      <div className="v2-scroll-driver" aria-hidden="true" />

      {/* ── FIXED FULL-VIEWPORT NATIVE 1344×768 RETINA HD + COARSE-TO-FINE SCRUB STAGE ── */}
      <div className="v2-fixed-stage">
        {/* Layer 1: Pre-decoded 1344×768 Retina HD Poster (only swaps src AFTER im.decode() completes -> 0 flash!) */}
        <img
          src={`/kainuo/v2/beat-${displayedPosterBeat}.webp?${MEDIA_VER}`}
          alt=""
          fetchPriority="high"
          decoding="async"
          className="v2-bg-video"
        />

        {/* Layer 2A: Double-Buffered Native 1344×768 Living HD Loop Slot A */}
        <video
          ref={vid0Ref}
          className="v2-bg-video"
          src={videoBooted ? `/kainuo/v2/beat-${slotBeats[0]}.mp4?${MEDIA_VER}` : undefined}
          autoPlay={videoBooted}
          loop
          muted
          playsInline
          preload={frontSlot === 0 ? "auto" : "metadata"}
          onLoadedData={() => {
            setSlotReady((r) => [true, r[1]]);
            armSecondary();
          }}
          onCanPlay={() => {
            setSlotReady((r) => [true, r[1]]);
            armSecondary();
          }}
          onPlaying={() => {
            setSlotReady((r) => [true, r[1]]);
            armSecondary();
          }}
          style={{ opacity: frontSlot === 0 && slotReady[0] ? 1 : 0 }}
        />

        {/* Layer 2B: Double-Buffered Slot B */}
        <video
          ref={vid1Ref}
          className="v2-bg-video"
          src={showSlot1Src ? `/kainuo/v2/beat-${slotBeats[1]}.mp4?${MEDIA_VER}` : undefined}
          loop
          muted
          playsInline
          preload={frontSlot === 1 ? "auto" : "metadata"}
          onLoadedData={() => setSlotReady((r) => [r[0], true])}
          onCanPlay={() => setSlotReady((r) => [r[0], true])}
          onPlaying={() => setSlotReady((r) => [r[0], true])}
          style={{ opacity: frontSlot === 1 && slotReady[1] ? 1 : 0 }}
        />

        {/* Layer 3: Two-Tier Coarse-to-Fine Off-Main-Thread ImageBitmap <canvas> Wheel-Scrubbing Stage */}
        <canvas ref={canvasRef} className="v2-scrub-canvas" />

        <div className="v2-stage-scrim" />
      </div>

      {/* ── TOP HEADER ── */}
      <header className="v2-header">
        <button type="button" className="v2-brand" onClick={() => scrollToFraction(0, 0)}>
          <svg width="20" height="14" viewBox="0 0 24 18" fill="none" aria-hidden="true">
            <path d="M2 5c3-3 6-3 9 0s6 3 11 0M2 10c3-3 6-3 9 0s6 3 11 0M2 15c3-3 6-3 9 0s6 3 11 0" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <span>Kainuo</span>
        </button>

        <nav ref={navRef} className="v2-nav" aria-label="Primary">
          <button type="button" className={activeNav === 0 ? "is-active" : ""} onClick={() => scrollToFraction(CHAPTERS[0].anchor, 0)}>{copy.nav.home}</button>
          <button type="button" className={activeNav === 1 ? "is-active" : ""} onClick={() => scrollToFraction(CHAPTERS[1].anchor, 1)}>{copy.nav.about}</button>
          <button type="button" className={activeNav === 2 ? "is-active" : ""} onClick={() => scrollToFraction(CHAPTERS[2].anchor, 2)}>{copy.nav.work}</button>
          <button type="button" className={activeNav === 3 ? "is-active" : ""} onClick={() => scrollToFraction(CHAPTERS[3].anchor, 3)}>{copy.nav.field}</button>
          <button type="button" className={activeNav === 4 ? "is-active" : ""} onClick={() => scrollToFraction(CHAPTERS[4].anchor, 4)}>{copy.nav.academics}</button>
          <button type="button" className={activeNav === 5 ? "is-active" : ""} onClick={() => scrollToFraction(CHAPTERS[5].anchor, 5)}>{copy.nav.contact}</button>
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
          <span ref={needleRef} className="v2-ruler-needle" />
        </div>
      </aside>

      {/* ── CHAPTER 1: HOME ── */}
      <section
        ref={(el) => { chapterRefs.current[0] = el; }}
        data-chapter="home"
        className="v2-chapter is-interactive"
      >
        <div className="v2-chapter-body">
          <p className="v2-kicker">{copy.hero.kicker}</p>
          <h1 className="v2-hero-title">
            <span className="v2-hero-name">{copy.hero.name}</span>
            <span className="v2-hero-script">{copy.hero.script}</span>
          </h1>
          <p className="v2-hero-lede">{copy.hero.lede}</p>
          <div className="v2-actions">
            <button type="button" className="v2-btn primary" onClick={() => scrollToFraction(CHAPTERS[2].anchor, 2)}>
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

      {/* ── CHAPTER 2: ABOUT ME ── */}
      <section
        ref={(el) => { chapterRefs.current[1] = el; }}
        data-chapter="about"
        className="v2-chapter"
        style={{ opacity: 0, visibility: "hidden" }}
      >
        <div className="v2-chapter-body">
          <div className="v2-about-top">
            <div
              className="v2-polaroid"
              role="button"
              tabIndex={activeNav === 1 ? 0 : -1}
              onClick={() => setLightbox({ src: "/kainuo/img/years/2025.jpg", caption: "Kainuo Li — Biltmore, North Carolina" })}
            >
              <svg className="v2-paperclip" viewBox="0 0 24 48" fill="none" aria-hidden="true">
                <path d="M7 13v22a6 6 0 0 0 12 0V10a8 8 0 0 0-16 0v24" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
              </svg>
              {nearAbout && (
                <img src="/kainuo/img/thumbs/2025.webp" alt="Kainuo Li" decoding="async" />
              )}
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

      {/* ── CHAPTER 3: SELECTED WORKS ── */}
      <section
        ref={(el) => { chapterRefs.current[2] = el; }}
        data-chapter="work"
        className="v2-chapter"
        style={{ opacity: 0, visibility: "hidden" }}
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
                tabIndex={activeNav === 2 ? 0 : -1}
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

      {/* ── CHAPTER 4: ON THE FIELD ── */}
      <section
        ref={(el) => { chapterRefs.current[3] = el; }}
        data-chapter="field"
        className="v2-chapter"
        style={{ opacity: 0, visibility: "hidden" }}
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
                tabIndex={activeNav === 3 ? 0 : -1}
                onClick={() => setLightbox({ src: ph.src, caption: `${ph.year} — ${ph.caption}` })}
              >
                {nearField && (
                  <img src={ph.thumb} alt={ph.caption} decoding="async" />
                )}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── CHAPTER 5: ACADEMICS ── */}
      <section
        ref={(el) => { chapterRefs.current[4] = el; }}
        data-chapter="academics"
        className="v2-chapter"
        style={{ opacity: 0, visibility: "hidden" }}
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
                    tabIndex={activeNav === 4 ? 0 : -1}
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

      {/* ── CHAPTER 6: GET IN TOUCH ── */}
      <section
        ref={(el) => { chapterRefs.current[5] = el; }}
        data-chapter="contact"
        className="v2-chapter"
        style={{ opacity: 0, visibility: "hidden" }}
      >
        <div className="v2-chapter-body">
          <div className="v2-contact-layout">
            <div
              className="v2-envelope"
              role="button"
              tabIndex={activeNav === 5 ? 0 : -1}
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
                <button type="button" className="v2-btn ghost" onClick={() => scrollToFraction(0, 0)}>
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

        <button type="button" className="v2-bottom-next" onClick={() => scrollToFraction(nextAction.target, nextAction.ch)}>
          {nextAction.up && <span aria-hidden="true">⌃</span>}
          <span>{nextAction.label}</span>
          {!nextAction.up && <span aria-hidden="true">⌄</span>}
        </button>

        <div ref={pctRef} className="v2-bottom-pct v2-tabular">0%</div>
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
