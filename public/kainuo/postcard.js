const root = document.documentElement;
let face = document.querySelector('.face');
let bubble = document.querySelector('#bubble');
let aside = document.querySelector('#aside-text');
let stage = document.querySelector('.stage');
let langButtons = document.querySelectorAll('[data-lang]');
const strings = window.STRINGS || { en: {} };
const LANGS = ['en', 'zh', 'es'];
const mood = { current: 'calm' };
let activeLang = 'en';
const currentLang = () => activeLang;
let sayTimer;
let moodBeforePoke = 'calm';
let shellTemplate = null;

function pickLanguage() {
  const saved = localStorage.getItem('kainuo-lang');
  if (LANGS.includes(saved)) return saved;
  const preferred = navigator.languages?.find((tag) => /^(en|zh|es)/i.test(tag));
  if (preferred) return preferred.slice(0, 2).toLowerCase();
  return 'en';
}

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
const esc = (value) => String(value ?? '').replace(/[&<>"]/g, (c) => ESCAPES[c]);

/* 列表内容也走 i18n：结构由语言决定，每次切换重建 */
function renderLists(text, scope) {
  const q = document;
  const facts = q.querySelector('[data-i18n-list]');
  if (facts && Array.isArray(text.facts)) {
    facts.innerHTML = text.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');
  }
  const reel = q.querySelector('[data-i18n-reel]');
  if (reel && Array.isArray(text.reel)) {
    reel.innerHTML = text.reel
      .map(([year, title, note]) => `<li><time>${esc(year)}</time><span>${esc(title)}</span><small>${esc(note)}</small></li>`)
      .join('');
  }
  const cards = q.querySelector('[data-i18n-cards]');
  if (cards && Array.isArray(text.cards)) {
    cards.innerHTML = text.cards
      .map(([title, body, meta]) => `<article><b>${esc(title)}</b><span>${esc(body)}</span><small>${esc(meta)}</small></article>`)
      .join('');
  }
  const compare = q.querySelector('[data-i18n-rows]');
  if (compare && Array.isArray(text.rows)) {
    const head = compare.querySelector('.head')?.outerHTML || '';
    compare.innerHTML = head + text.rows
      .map(([say, means]) => `<div class="row" role="row"><span role="cell">${esc(say)}</span><span role="cell">${esc(means)}</span></div>`)
      .join('');
  }
  const report = q.querySelector('[data-i18n-report]');
  if (report && Array.isArray(text.report)) {
    report.innerHTML = text.report
      .map(([subject, grade, note]) => `<li><b>${esc(subject)}</b><small>${esc(note)}</small><em class="grade">${esc(grade)}</em></li>`)
      .join('');
  }
}

function translate(lang) {
  if (!Array.isArray(document.querySelector('[data-i18n-list]') ? (window.STRINGS[lang] || window.STRINGS.en).facts : [])) { /* noop */ }
  const q = document;
  const text = strings[lang] || strings.en;
  activeLang = lang === 'zh' ? 'zh' : lang;
  root.dataset.lang = activeLang;
  root.lang = lang === 'zh' ? 'zh-CN' : lang;
  document.title = text.title || document.title;
  document.querySelector('meta[name="description"]')?.setAttribute('content', text.desc || '');
  renderLists(text);
      for (const node of q.querySelectorAll('[data-i18n]')) {
    const value = text[node.dataset.i18n];
    if (value) node.textContent = value;
  }
  for (const node of q.querySelectorAll('[data-i18n-html]')) {
    const value = text[node.dataset.i18nHtml];
    if (value) node.innerHTML = value;
  }
  for (const node of q.querySelectorAll('[data-i18n-aria]')) {
    const value = text[node.dataset.i18nAria];
    if (value) node.setAttribute('aria-label', value);
  }
  for (const node of q.querySelectorAll('[data-i18n-alt]')) {
    const value = text[node.dataset.i18nAlt];
    if (value) node.setAttribute('alt', value);
  }
  for (const button of q.querySelectorAll('[data-lang]')) button.setAttribute('aria-pressed', String(button.dataset.lang === lang));
  localStorage.setItem('kainuo-lang', lang);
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
  let key = mood.current[0].toUpperCase() + mood.current.slice(1);
  if (mood.current === 'shy' && !document.querySelector('video.shy-clip source[src]')) key = 'Calm';
  bubble = document.querySelector('#bubble') || bubble;
  aside = document.querySelector('#aside-text') || aside;
  if (!bubble || !aside) return;
  aside.textContent = text['aside' + key] || '';
  bubble.textContent = text['said' + key] || '';
  // 气泡位置跟着文字长度走，短句贴人物头顶，长句往左伸

  bubble.classList.remove('fresh');
  void bubble.offsetWidth;
  bubble.classList.add('fresh');
  const figure = document.querySelector('.figure');
  if (figure) {
    figure.classList.remove('mood-pop');
    void figure.offsetWidth;
    figure.classList.add('mood-pop');
  }
  // 视频卡了/暂停了就补一下；播放中不重复调用
  for (const clip of document.querySelectorAll('video.still-clip')) {
    if (!clip.classList.contains(mood.current + '-clip')) continue;
    if (clip.paused) clip.play().catch(() => {});
  }
}

function poke() {
  clearTimeout(sayTimer);
  sayTimer = setTimeout(() => setMood(moodBeforePoke), 3000);
  moodBeforePoke = mood.current === 'laugh' ? 'calm' : mood.current;
  setMood('laugh');
}

/* 重建 DOM 后按钮和人物都是新节点：重新绑定 */
function rebind() {
  bindStage();
  langButtons = document.querySelectorAll('[data-lang]');
  for (const button of langButtons) button.addEventListener('click', () => renderAll(button.dataset.lang));
  for (const button of document.querySelectorAll('.m')) button.addEventListener('click', () => setMood(button.dataset.mood));
  face = document.querySelector('.face');
  if (!face) return;
  face.addEventListener('click', poke);
  face.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      poke();
    }
  });
}

/* 人物轻轻侧头，跟着指针 */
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

/* 滚动：整块随滚动微动；首屏滚过去后，人物依次换表情 */
const revealTargets = () => document.querySelectorAll('#about, #life, #archive, #build, .figure, #about h2, #life h2, .band h2, .reel, .cards, .compare, .build ul, .prose p, .facts, .build > .body, .build-foot, .sign');
const reveal = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    entry.target.classList.add('in');
    reveal.unobserve(entry.target);
  }
}, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });

const itemReveal = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    entry.target.classList.add('in');
    itemReveal.unobserve(entry.target);
  }
}, { threshold: 0.05 });

function observeItems() {
  for (const el of document.querySelectorAll('#about, #life, #archive, #build, .facts, .reel, .cards, .compare, .build ul')) {
    if (el.dataset.itemsWatched) continue;
    el.dataset.itemsWatched = '1';
    itemReveal.observe(el);
  }
}

const moodsOnScroll = [['0.00', 'calm'], ['0.42', 'laugh'], ['0.78', 'shy']];
let lastMood = 'calm';
let frame = 0;
const halt = { locked: false, span: 0, lastY: 0 };

/* 首屏钉住：往下滚 0–1 段时人物原地换表情、放大；滚到头再松手继续往下 */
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
    // 解锁时会把 page 停在正文开头（此刻 y 还在钉住段里），到达后这里把 span 归零
    if (halt.span && (yNow >= halt.span || yNow === 0)) halt.span = 0;
    halt.lastY = yNow;
    const state = haltState();
    if (state.locked !== halt.locked || (state.locked && halt.locked && Math.abs(yNow - (halt.expectY ?? yNow)) > 40)) {
      halt.locked = state.locked;
      if (halt.locked && !halt.span) halt.span = Math.max(720, window.innerHeight * 2.2);
      // 未钉住时卡片在文档里上下居中；钉住后改为 fixed + 同一个 top，位置不跳
      const stEl = document.querySelector('.stage');
      if (stEl) stEl.style.setProperty('--stage-pad', `${Math.max(0, Math.round((window.innerHeight - stEl.offsetHeight - 78) / 2))}px`);
      const wrapEl = document.querySelector('.stage-wrap');
      root.classList.toggle('halt-lock', halt.locked);
      // 首屏固定时隐藏页头，避免盖住卡片
      const barEl = document.querySelector('.bar');
      if (barEl) {
        barEl.style.setProperty('transition', 'opacity .25s ease');
        barEl.style.setProperty('opacity', halt.locked ? '0' : '1');
        barEl.style.setProperty('pointer-events', halt.locked ? 'none' : 'auto');
      }
      if (wrapEl) {
        if (halt.locked) {
          // 外层保持原高度（文档不回流），只在下面垫出滚动距离；stage 变成浮层
          wrapEl.style.setProperty('--halt-wrap-h', `${wrapEl.getBoundingClientRect().height}px`);
          wrapEl.style.setProperty('--halt-span', `${state.span}px`);
          wrapEl.style.setProperty('--halt-hang', `${Math.round(window.innerHeight * 0.7)}px`);
          wrapEl.style.setProperty('margin-bottom', `${state.span}px`);
          halt.expectY = yNow;
        } else {
          // 放出来前先把滚动位置挪到正文开头，避免首屏“跳回顶上”
          // 放出来：正文在 stage 下面自然接上，留一点悬空让首屏最后一下也看得见
          for (const prop of ['--halt-span', '--halt-hang', '--halt-wrap-h', 'height', 'margin-bottom']) wrapEl.style.removeProperty(prop);
        }
      }
    }
    stage.style.setProperty('--scroll', state.progress.toFixed(3));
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
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll, { passive: true });

/* 语言切换：以首屏 DOM 为模板重建结构（保留视频元素），再换文案 */
function renderAll(lang) {
  if (shellTemplate) {
    resetHalt();
    const slot = document.querySelector('main#home') || document.body;
    slot.innerHTML = shellTemplate;
    rebind();
    for (const node of revealTargets()) reveal.observe(node);
    root.dispatchEvent(new Event('postcard-rendered'));
  }
  translate(lang);
  onScroll();
}

/* 首屏：主脚本在 <head> 先跑（立刻换语言、不闪），等 DOM 解析完再渲染清单；
   静态版和 Next 版共用这一份脚本 */
function resetHalt() {
  root.classList.remove('halt-lock');
  const wrapEl = document.querySelector('.stage-wrap');
  if (wrapEl) for (const prop of ['--halt-span', '--halt-wrap-h', 'height', 'margin-bottom']) wrapEl.style.removeProperty(prop);
  halt.locked = false;
  halt.span = 0;
}

function boot() {
  const lang = pickLanguage();
  const html = root.innerHTML;
  const realStart = html.indexOf('<!--REAL-->') + '<!--REAL-->'.length;
  const after = html.slice(realStart);
  shellTemplate = after.slice(after.indexOf('<main'), after.indexOf('</main>') + '</main>'.length) || null;
  // 骨架页和正文都是首屏结构，正文才是渲染目标：重建一次，让两棵结构对齐
  // 只换 <main> 的内容，页头/页脚和 <head> 都不动
  const slot = document.querySelector('main#home') || document.body;
  slot.innerHTML = shellTemplate;
  document.getElementById('postcard-pre')?.remove();
  root.classList.remove('halt-lock');
  rebind();
  translate(lang);
  for (const node of revealTargets()) reveal.observe(node);
  onScroll();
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

