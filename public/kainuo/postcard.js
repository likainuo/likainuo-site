const root = document.documentElement;
let face = null;
let bubble = null;
let aside = null;
let stage = null;
const strings = window.STRINGS || { en: {} };
const LANGS = ['en', 'es'];
const mood = { current: 'calm' };
let activeLang = 'en';
const currentLang = () => activeLang;
let sayTimer;
let moodBeforePoke = 'calm';
let initialized = false;

const LANG_KEY = 'kainuo-lang-pref';

function pickLanguage() {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (LANGS.includes(saved)) return saved;
  } catch { /* ignore */ }
  return 'en';
}

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
const esc = (value) => String(value ?? '').replace(/[&<>"]/g, (c) => ESCAPES[c]);

/* ── Contact links configuration ──
   Leave optional fields empty to hide their footer links automatically. */
const GITHUB = 'likainuo';  // https://github.com/likainuo
const PHONE = '';           // Optional tel: link (left blank on public site)

function fillLinks() {
  const gh = document.querySelector('footer .gh');
  const ghA = gh && gh.querySelector('a');
  if (gh && ghA && GITHUB) {
    ghA.href = 'https://github.com/' + GITHUB.replace(/^@/, '');
    gh.hidden = false;
  }
  const resumeHref = (IMG_BASE ? IMG_BASE : '.') + '/Kainuo_Li_Resume.pdf';
  for (const a of document.querySelectorAll('a.resume-link')) {
    a.href = resumeHref;
  }
  const ghWrap = document.querySelector('.proj-gh');
  const ghBtn = document.querySelector('.gh-btn');
  if (ghBtn && GITHUB) {
    ghBtn.href = 'https://github.com/' + GITHUB.replace(/^@/, '');
    ghBtn.hidden = false;
    if (ghWrap) ghWrap.hidden = false;
  } else if (ghWrap) {
    ghWrap.hidden = true;
  }
  const tel = document.querySelector('footer .tel');
  const telA = tel && tel.querySelector('a');
  if (tel && telA && PHONE) {
    const digits = String(PHONE).replace(/[^\d+]/g, '');
    telA.href = 'tel:' + digits;
    const m = digits.match(/^\+1(\d{3})(\d{3})(\d{4})$/);
    telA.textContent = m ? `(${m[1]}) ${m[2]}-${m[3]}` : digits;
    telA.dataset.i18n = '';
    tel.hidden = false;
  }
}

/* Derive asset base path from script src so relative img/... paths work in both static and Next.js builds */
const IMG_BASE = (() => {
  const self = [...document.scripts].find((s) => /postcard\.js/.test(s.src));
  const src = self ? new URL(self.src, location.href).pathname : '';
  return src.startsWith('/kainuo/') ? '/kainuo' : '';
})();
const img = (src) => IMG_BASE + '/' + String(src).replace(/^\/+/, '');

/* Update list nodes in place during language switch without tearing down hero video elements */
function renderLists(text) {
  const facts = document.querySelector('[data-i18n-list]');
  if (facts && Array.isArray(text.facts)) {
    facts.innerHTML = text.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');
  }
  const reel = document.querySelector('[data-i18n-reel]');
  if (reel && Array.isArray(text.reel)) {
    reel.innerHTML = text.reel
      .map(([year, title, note]) => `<li><time>${esc(year)}</time><span>${esc(title)}</span><small>${esc(note)}</small></li>`)
      .join('');
  }
  const cards = document.querySelector('[data-i18n-cards]');
  if (cards && Array.isArray(text.cards)) {
    cards.innerHTML = text.cards
      .map(([title, body, meta]) => `<article><b>${esc(title)}</b><span>${esc(body)}</span><small>${esc(meta)}</small></article>`)
      .join('');
  }
  const compare = document.querySelector('[data-i18n-rows]');
  if (compare && Array.isArray(text.rows)) {
    const h1 = esc(text.compareHead1 || 'People say');
    const h2 = esc(text.compareHead2 || 'What it means in practice');
    const head = `<div class="row head" role="row"><span role="columnheader">${h1}</span><span role="columnheader">${h2}</span></div>`;
    compare.innerHTML = head + text.rows
      .map(([say, means]) => `<div class="row" role="row"><span role="cell">${esc(say)}</span><span role="cell">${esc(means)}</span></div>`)
      .join('');
  }
  const sheet = document.querySelector('[data-i18n-sheet]');
  if (sheet && Array.isArray(text.sheet)) {
    sheet.innerHTML = (text.sheet || [])
      .map(([year, src, caption], idx) => `<li><button type="button" class="photo-btn" data-gallery="sheet" data-idx="${idx}" aria-label="${esc(year + (caption ? ' — ' + caption : ''))}"><img src="${esc(img(src))}" alt="${esc(caption || year)}" loading="lazy" decoding="async"><b>${esc(year)}</b><span>${esc(caption || '')}</span></button></li>`)
      .join('');
  }
  const strip = document.querySelector('[data-i18n-strip]');
  if (strip && Array.isArray(text.strip)) {
    strip.innerHTML = (text.strip || [])
      .map(([src, caption], idx) => `<figure><button type="button" class="photo-btn" data-gallery="strip" data-idx="${idx}" aria-label="${esc(caption)}"><img src="${esc(img(src))}" alt="${esc(caption)}" loading="lazy" decoding="async"></button><figcaption>${esc(caption)}</figcaption></figure>`)
      .join('');
  }
  const more = document.querySelector('[data-i18n-more]');
  if (more && Array.isArray(text.more)) {
    more.innerHTML = (text.more || [])
      .map(([src, caption], idx) => `<figure><button type="button" class="photo-btn" data-gallery="more" data-idx="${idx}" aria-label="${esc(caption)}"><img src="${esc(img(src))}" alt="${esc(caption)}" loading="lazy" decoding="async"></button><figcaption>${esc(caption)}</figcaption></figure>`)
      .join('');
  }
  const report = document.querySelector('[data-i18n-report]');
  if (report && Array.isArray(text.report)) {
    report.innerHTML = text.report
      .map(([subject, grade, note]) => `<li><b>${esc(subject)}</b><small>${esc(note)}</small><em class="grade">${esc(grade)}</em></li>`)
      .join('');
  }
  const proj = document.querySelector('[data-i18n-projects]');
  if (proj && Array.isArray(text.projects)) {
    proj.innerHTML = (text.projects || [])
      .map(([title, body, stack, href], idx) => {
        if (href) {
          return `<a href="${esc(href)}"><b>${esc(title)}</b><span>${esc(body)}</span><small>${esc(stack)}</small></a>`;
        }
        return `<button type="button" class="proj-card" data-proj="${idx}" aria-label="${esc(title)}"><b>${esc(title)}</b><span>${esc(body)}</span><small>${esc(stack)}</small></button>`;
      })
      .join('');
  }
  const notes = document.querySelector('[data-i18n-notes]');
  if (notes && Array.isArray(text.notes)) {
    notes.innerHTML = (text.notes || [])
      .map(([num, title, teaser], idx) =>
        `<button type="button" class="note-card" data-note="${idx}" aria-label="${esc(title)}"><small>${esc(num)}</small><b>${esc(title)}</b><span>${esc(teaser)}</span></button>`
      )
      .join('');
  }
}

function translate(lang, persist = false) {
  const safeLang = LANGS.includes(lang) ? lang : 'en';
  const text = strings[safeLang] || strings.en;
  activeLang = safeLang;
  root.dataset.lang = activeLang;
  root.lang = safeLang;
  document.title = text.title || document.title;
  document.querySelector('meta[name="description"]')?.setAttribute('content', text.desc || '');
  renderLists(text);

  for (const node of document.querySelectorAll('[data-i18n]')) {
    const value = text[node.dataset.i18n];
    if (value) node.textContent = value;
  }
  for (const node of document.querySelectorAll('[data-i18n-html]')) {
    const value = text[node.dataset.i18nHtml];
    if (value) node.innerHTML = value;
  }
  for (const node of document.querySelectorAll('[data-i18n-aria]')) {
    const value = text[node.dataset.i18nAria];
    if (value) node.setAttribute('aria-label', value);
  }
  for (const node of document.querySelectorAll('[data-i18n-alt]')) {
    const value = text[node.dataset.i18nAlt];
    if (value) node.setAttribute('alt', value);
  }
  for (const button of document.querySelectorAll('[data-lang]')) {
    button.setAttribute('aria-pressed', String(button.dataset.lang === safeLang));
  }
  if (persist) {
    try {
      localStorage.setItem(LANG_KEY, safeLang);
    } catch { /* ignore private mode */ }
  }
  observeItems();
  setMood(mood.current);
}

function setMood(next) {
  mood.current = ['calm', 'shy', 'laugh'].includes(next) ? next : 'calm';
  const text = strings[currentLang()] || strings.en;
  root.dataset.mood = mood.current;
  for (const button of document.querySelectorAll('.m')) {
    const selected = button.dataset.mood === mood.current;
    button.classList.toggle('on', selected);
    button.setAttribute('aria-pressed', String(selected));
  }
  const key = mood.current[0].toUpperCase() + mood.current.slice(1);
  bubble = document.querySelector('#bubble') || bubble;
  aside = document.querySelector('#aside-text') || aside;
  if (!bubble || !aside) return;
  aside.textContent = text['aside' + key] || '';
  bubble.textContent = text['said' + key] || '';

  bubble.classList.remove('fresh');
  void bubble.offsetWidth;
  bubble.classList.add('fresh');
  const figure = document.querySelector('.figure');
  if (figure) {
    figure.classList.remove('mood-pop');
    void figure.offsetWidth;
    figure.classList.add('mood-pop');
  }
  for (const clip of document.querySelectorAll('video.still-clip')) {
    if (!clip.classList.contains(mood.current + '-clip')) continue;
    if (clip.paused) clip.play().catch(() => {});
  }
}

function poke() {
  clearTimeout(sayTimer);
  moodBeforePoke = mood.current === 'laugh' ? 'calm' : mood.current;
  sayTimer = setTimeout(() => setMood(moodBeforePoke), 3000);
  setMood('laugh');
}

function bindControls() {
  bindStage();
  for (const button of document.querySelectorAll('[data-lang]')) {
    if (button.dataset.bound) continue;
    button.dataset.bound = '1';
    button.addEventListener('click', () => translate(button.dataset.lang, true));
  }
  for (const button of document.querySelectorAll('.m')) {
    if (button.dataset.bound) continue;
    button.dataset.bound = '1';
    button.addEventListener('click', () => setMood(button.dataset.mood));
  }
  face = document.querySelector('.face');
  if (face && !face.dataset.bound) {
    face.dataset.bound = '1';
    face.addEventListener('click', poke);
    face.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        poke();
      }
    });
  }
}

/* Subtle pointer-follow head tilt */
function bindStage() {
  stage = document.querySelector('.stage');
  if (!stage || stage.dataset.watched) return;
  stage.dataset.watched = '1';
  stage.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    const bounds = stage.getBoundingClientRect();
    const x = Math.max(-1, Math.min(1, ((event.clientX - (bounds.left + bounds.width / 2)) / bounds.width) * 2));
    const y = Math.max(-1, Math.min(1, ((event.clientY - (bounds.top + bounds.height / 2)) / bounds.height) * 2));
    stage.style.setProperty('--turn-x', `${(x * 10).toFixed(1)}px`);
    stage.style.setProperty('--turn-y', `${(y * 6).toFixed(1)}px`);
  });
  stage.addEventListener('pointerleave', () => {
    stage.style.setProperty('--turn-x', '0px');
    stage.style.setProperty('--turn-y', '0px');
  });
}

/* Scroll reveal observer */
const REVEAL_SELECTOR = '#about, #life, #archive, #build, .figure, #about h2, #life h2, .band h2, .build h2, .reel, .cards, .compare, .build ul, .prose p, .facts, .build > .body, .build-foot, .sign, .strip, .sheet, .more, .projects';
const reveal = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    entry.target.classList.add('in');
    reveal.unobserve(entry.target);
  }
}, { rootMargin: '0px 0px -6% 0px', threshold: 0.04 });

function observeItems() {
  for (const el of document.querySelectorAll(REVEAL_SELECTOR)) {
    if (el.classList.contains('in')) continue;
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.96 && rect.bottom > 0) {
      el.classList.add('in');
      continue;
    }
    if (el.dataset.watchedReveal) continue;
    el.dataset.watchedReveal = '1';
    reveal.observe(el);
  }
}

const moodsOnScroll = [['0.00', 'calm'], ['0.42', 'laugh'], ['0.78', 'shy']];
let lastMood = 'calm';
let frame = 0;
const halt = { locked: false, span: 0, lastY: 0 };

/* Pinned hero scroll stage: scrub expression states across the opening scroll range */
function haltState() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return { progress: 0, locked: false, span: 0 };
  const top = window.scrollY || document.documentElement.scrollTop;
  const span = halt.span || Math.max(720, window.innerHeight * 2.2);

  if (matchMedia('(max-width:820px)').matches) {
    const spanM = Math.max(600, (document.querySelector('.stage')?.offsetHeight || 0) * 1.4);
    return { progress: Math.max(0, Math.min(1, top / spanM)), locked: false, span: spanM };
  }
  const progress = Math.max(0, Math.min(1, top / span));
  return { progress, locked: top > 0 && top < span, span };
}

function onScroll() {
  if (frame) return;
  if (document.readyState === 'loading') return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    stage = document.querySelector('.stage') || stage;
    if (!stage) return;
    const yNow = window.scrollY || document.documentElement.scrollTop;
    if (halt.span && (yNow >= halt.span || yNow === 0)) halt.span = 0;
    halt.lastY = yNow;
    const state = haltState();
    if (state.locked !== halt.locked || (state.locked && halt.locked && Math.abs(yNow - (halt.expectY ?? yNow)) > 40)) {
      halt.locked = state.locked;
      if (halt.locked && !halt.span) halt.span = Math.max(720, window.innerHeight * 2.2);
      const stEl = document.querySelector('.stage');
      if (stEl) stEl.style.setProperty('--stage-pad', `${Math.max(0, Math.round((window.innerHeight - stEl.offsetHeight - 78) / 2))}px`);
      const wrapEl = document.querySelector('.stage-wrap');
      root.classList.toggle('halt-lock', halt.locked);
      const barEl = document.querySelector('.bar');
      if (barEl) {
        barEl.style.setProperty('transition', 'opacity .25s ease');
        barEl.style.setProperty('opacity', halt.locked ? '0' : '1');
        barEl.style.setProperty('pointer-events', halt.locked ? 'none' : 'auto');
      }
      if (wrapEl) {
        if (halt.locked) {
          wrapEl.style.setProperty('--halt-wrap-h', `${wrapEl.getBoundingClientRect().height}px`);
          wrapEl.style.setProperty('--halt-span', `${state.span}px`);
          wrapEl.style.setProperty('--halt-hang', `${Math.round(window.innerHeight * 0.7)}px`);
          wrapEl.style.setProperty('margin-bottom', `${state.span}px`);
          halt.expectY = yNow;
        } else {
          for (const prop of ['--halt-span', '--halt-hang', '--halt-wrap-h', 'height', 'margin-bottom']) wrapEl.style.removeProperty(prop);
        }
      }
    }
    stage.style.setProperty('--scroll', state.progress.toFixed(3));
    const barNow = document.querySelector('.bar');
    if (barNow) {
      const pastHero = !halt.locked && yNow > (window.innerHeight * 0.85);
      barNow.classList.toggle('is-floating', pastHero);
    }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const next = [...moodsOnScroll].reverse().find(([at]) => state.progress >= Number(at))?.[1] || 'calm';
    if (next !== lastMood) {
      lastMood = next;
      clearTimeout(sayTimer);
      moodBeforePoke = next;
      setMood(next);
    }
  });
}

/* Hero MP4 is ~1.7MB while static face.webp is ~101KB.
   Keep static WebP frames on save-data or 2G connections and load video on demand otherwise. */
/* Only block video on explicit saveData or 2G connections;
   avoid blocking '3g' effectiveType since throttled Wi-Fi often reports 3g. */
function wantsVideo() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  const conn = navigator.connection;
  if (!conn) return true;
  if (conn.saveData) return false;
  const type = conn.effectiveType || '';
  if (type === 'slow-2g' || type === '2g') return false;
  return true;
}

/* Preload only the calm loop initially; prefetch laugh/shy clips on first scroll or idle */
function warmClips() {
  if (!wantsVideo()) return;
  for (const clip of document.querySelectorAll('video.laugh-clip, video.shy-clip')) {
    if (clip.dataset.warm) continue;
    clip.dataset.warm = '1';
    clip.preload = 'auto';
    clip.load();
  }
}

function bootVideo() {
  if (!wantsVideo()) {
    /* Skip video attachment and rely on static WebP frames */
    root.dataset.novideo = '1';
    return;
  }
  /* Attach video source and start calm loop */
  for (const s of document.querySelectorAll('video.still-clip source[data-src]')) {
    s.src = s.dataset.src;
  }
  const calm = document.querySelector('video.calm-clip');
  if (calm) {
    calm.preload = 'auto';
    calm.load();
    calm.play?.().catch(() => {});
  }
}

/* Lightweight photo lightbox with keyboard arrow navigation */
let lbState = null;

function closeLightbox() {
  if (!lbState) return;
  lbState.el.remove();
  document.body.style.overflow = lbState.prevOverflow;
  removeEventListener('keydown', lbState.onKey);
  lbState = null;
}

function renderLightbox() {
  if (!lbState) return;
  const item = lbState.items[lbState.idx];
  if (!item) return;
  lbState.imgEl.src = item.src;
  lbState.imgEl.alt = item.caption || '';
  lbState.capEl.textContent = item.caption
    ? `${item.caption} · ${lbState.idx + 1} / ${lbState.items.length}`
    : `${lbState.idx + 1} / ${lbState.items.length}`;
}

function openLightbox(gallery, idx) {
  const text = strings[currentLang()] || strings.en;
  const items = gallery === 'sheet'
    ? (text.sheet || []).map(([year, src, cap]) => ({ src: img(src), caption: cap ? `${year} · ${cap}` : String(year) }))
    : gallery === 'more'
      ? (text.more || []).map(([src, cap]) => ({ src: img(src), caption: cap || '' }))
      : (text.strip || []).map(([src, cap]) => ({ src: img(src), caption: cap || '' }));
  if (!items.length) return;
  closeLightbox();

  const el = document.createElement('div');
  el.className = 'pc-lightbox';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.innerHTML =
    '<button type="button" class="pc-lb-close" aria-label="Close">✕</button>' +
    '<button type="button" class="pc-lb-nav pc-lb-prev" aria-label="Previous">←</button>' +
    '<img alt="">' +
    '<button type="button" class="pc-lb-nav pc-lb-next" aria-label="Next">→</button>' +
    '<p class="pc-lb-cap"></p>';

  const imgEl = el.querySelector('img');
  const capEl = el.querySelector('.pc-lb-cap');
  const step = (delta) => {
    if (!lbState) return;
    lbState.idx = (lbState.idx + delta + lbState.items.length) % lbState.items.length;
    renderLightbox();
  };
  el.addEventListener('click', closeLightbox);
  imgEl.addEventListener('click', (e) => e.stopPropagation());
  el.querySelector('.pc-lb-close').addEventListener('click', (e) => { e.stopPropagation(); closeLightbox(); });
  el.querySelector('.pc-lb-prev').addEventListener('click', (e) => { e.stopPropagation(); step(-1); });
  el.querySelector('.pc-lb-next').addEventListener('click', (e) => { e.stopPropagation(); step(1); });

  let startX = null;
  el.addEventListener('touchstart', (e) => { startX = e.touches[0]?.clientX ?? null; }, { passive: true });
  el.addEventListener('touchend', (e) => {
    if (startX === null) return;
    const dx = (e.changedTouches[0]?.clientX ?? 0) - startX;
    startX = null;
    if (Math.abs(dx) > 42) step(dx < 0 ? 1 : -1);
  }, { passive: true });

  const onKey = (e) => {
    if (e.key === 'Escape') closeLightbox();
    else if (e.key === 'ArrowRight') step(1);
    else if (e.key === 'ArrowLeft') step(-1);
  };
  addEventListener('keydown', onKey);
  const prevOverflow = document.body.style.overflow;
  document.body.style.overflow = 'hidden';
  document.body.appendChild(el);
  lbState = { el, imgEl, capEl, items, idx: Math.max(0, Math.min(idx, items.length - 1)), onKey, prevOverflow };
  renderLightbox();
}

function openTextModal(kicker, title, lead, detail) {
  closeLightbox();
  const el = document.createElement('div');
  el.className = 'pc-modal';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.innerHTML =
    '<div class="pc-modal-card">' +
      '<button type="button" class="pc-modal-close" aria-label="Close">✕</button>' +
      `<small class="pc-modal-stack">${esc(kicker)}</small>` +
      `<h3>${esc(title)}</h3>` +
      `<p class="pc-modal-lead">${esc(lead)}</p>` +
      (detail ? `<p class="pc-modal-detail">${esc(detail)}</p>` : '') +
    '</div>';

  const card = el.querySelector('.pc-modal-card');
  el.addEventListener('click', closeLightbox);
  card.addEventListener('click', (e) => e.stopPropagation());
  el.querySelector('.pc-modal-close').addEventListener('click', (e) => { e.stopPropagation(); closeLightbox(); });
  const onKey = (e) => { if (e.key === 'Escape') closeLightbox(); };
  addEventListener('keydown', onKey);
  const prevOverflow = document.body.style.overflow;
  document.body.style.overflow = 'hidden';
  document.body.appendChild(el);
  lbState = { el, onKey, prevOverflow };
}

function openProjectModal(idx) {
  const text = strings[currentLang()] || strings.en;
  const item = (text.projects || [])[idx];
  if (!item) return;
  const [title, body, stack, , detail] = item;
  openTextModal(stack, title, body, detail);
}

function openNoteModal(idx) {
  const text = strings[currentLang()] || strings.en;
  const item = (text.notes || [])[idx];
  if (!item) return;
  const [num, title, teaser, body] = item;
  openTextModal(num, title, teaser, body);
}

function bindGallery() {
  const life = document.querySelector('#life');
  if (life && !life.dataset.galleryBound) {
    life.dataset.galleryBound = '1';
    life.addEventListener('click', (e) => {
      const btn = e.target.closest?.('.photo-btn[data-gallery]');
      if (!btn) return;
      openLightbox(btn.dataset.gallery, Number(btn.dataset.idx) || 0);
    });
  }
  const build = document.querySelector('#build');
  if (build && !build.dataset.projBound) {
    build.dataset.projBound = '1';
    build.addEventListener('click', (e) => {
      const card = e.target.closest?.('.proj-card[data-proj]');
      if (card) {
        openProjectModal(Number(card.dataset.proj) || 0);
        return;
      }
      const note = e.target.closest?.('.note-card[data-note]');
      if (note) {
        openNoteModal(Number(note.dataset.note) || 0);
      }
    });
  }
}

function boot() {
  if (initialized) return;
  if (!document.querySelector('main#home')) return;
  initialized = true;
  const lang = pickLanguage();
  document.getElementById('postcard-pre')?.remove();
  root.classList.remove('halt-lock');
  bindControls();
  bindGallery();
  translate(lang);
  fillLinks();
  observeItems();
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll, { passive: true });
  onScroll();
  bootVideo();
  if ('requestIdleCallback' in window) requestIdleCallback(warmClips, { timeout: 2500 });
  else setTimeout(warmClips, 1200);
  requestAnimationFrame(() => document.querySelector('.figure')?.classList.add('in'));
  const stInit = document.querySelector('.stage');
  if (stInit) stInit.style.setProperty('--stage-pad', `${Math.max(0, Math.round((window.innerHeight - stInit.offsetHeight - 78) / 2))}px`);
  window.__postcardShell = false;
}

function start() {
  boot();
  root.classList.add('ready');
  root.removeAttribute('data-pre');
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
else start();
