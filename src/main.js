import Lenis from 'https://cdn.jsdelivr.net/npm/lenis@1.1.14/dist/lenis.mjs';
import { sections } from './content.js';
import { REDUCED_MOTION, callHook } from './utils.js';
import { initProgressRail } from './components/progress-rail.js';

const BUILD_TS = Date.now();

// ---- per-section interaction model ----
// scrub: pinned canvas, scroll drives a 0..1 hook
const SCRUB_HOOK = {
  'green-light': '__setReach',
  'parties':     '__setProgress',
  'eckleburg':   '__setZoom',
  'daisy':       '__setReveal',
  'funeral':     '__setProg',
};
// the eyes also track the cursor while you are in the scene
const GAZE = new Set(['eckleburg']);
// lens follows the cursor across the gold tableau
const LENS = new Set(['careless']);
// valley: wheel adds forward travel through the dust
const ADVANCE = new Set(['valley']);
// boats: drag up / scroll up rows against the current
const ROW = new Set(['boats']);

// one-line prompt shown briefly when a canvas enters view
const HINT = {
  'green-light': 'Scroll to reach for the light',
  'parties':     'Scroll to drain the party',
  'valley':      'Scroll to travel through the dust',
  'eckleburg':   'Move your cursor, then scroll to pull back',
  'daisy':       'Scroll to turn her voice to coins',
  'careless':    'Move the lens across the gold',
  'funeral':     'Scroll to thin the crowd',
  'boats':       'Scroll up to row against the current',
};

// ============================================================
//  CANVAS PANEL — the interactive element, kept clean
// ============================================================
function buildCanvasPanel(data) {
  const wrap = document.createElement('section');
  wrap.id = `c-${data.id}`;
  wrap.className = `c-panel c-${data.id}`;
  wrap.setAttribute('aria-label', `Interactive: ${data.title}`);
  if (data.id !== 'hero') wrap.style.height = data.scrubHeight;

  const pin = document.createElement('div');
  pin.className = 'c-pin';

  const iframe = document.createElement('iframe');
  iframe.className = 'sa-frame';
  iframe.dataset.src = data.iframeSrc + '?t=' + BUILD_TS;
  iframe.title = data.iframeTitle;
  iframe.setAttribute('allow', '');
  pin.appendChild(iframe);

  // transparent interceptor for wheel / pointer forwarding
  const proxy = document.createElement('div');
  proxy.className = 'c-proxy';
  proxy.setAttribute('aria-hidden', 'true');
  pin.appendChild(proxy);

  // soft edge so the canvas dissolves into the dark panels around it
  const edge = document.createElement('div');
  edge.className = 'c-edge';
  edge.setAttribute('aria-hidden', 'true');
  pin.appendChild(edge);

  if (data.id !== 'hero') {
    const num = document.createElement('span');
    num.className = 'c-num t-label';
    num.textContent = data.number;
    pin.appendChild(num);

    if (HINT[data.id]) {
      const hint = document.createElement('div');
      hint.className = 'c-hint t-label';
      hint.setAttribute('aria-hidden', 'true');
      hint.textContent = HINT[data.id];
      pin.appendChild(hint);
    }
  } else {
    const hint = document.createElement('div');
    hint.className = 'c-hero-scroll t-label';
    hint.setAttribute('aria-hidden', 'true');
    hint.textContent = 'Scroll to look closer';
    pin.appendChild(hint);
  }

  wrap.appendChild(pin);
  return wrap;
}

// ============================================================
//  TEXT PANEL — editorial analysis, nothing over the canvas
// ============================================================
function buildTextPanel(data) {
  const wrap = document.createElement('section');
  wrap.id = `s-${data.id}`;
  wrap.className = `t-panel t-${data.id}`;
  wrap.setAttribute('aria-labelledby', `t-title-${data.id}`);

  const inner = document.createElement('div');
  inner.className = 't-inner';

  const head = document.createElement('div');
  head.className = 't-head';
  head.innerHTML =
    `<span class="t-num t-label">${data.number}</span>` +
    `<span class="t-rule" aria-hidden="true"></span>` +
    `<h2 id="t-title-${data.id}" class="t-title">${data.title}</h2>`;
  inner.appendChild(head);

  if (data.quote) {
    const bq = document.createElement('blockquote');
    bq.className = 't-blockquote';
    bq.setAttribute('cite', `The Great Gatsby, F. Scott Fitzgerald, ${data.cite}`);
    bq.innerHTML =
      `<p>“${data.quote}”</p>` +
      `<cite class="t-label">The Great Gatsby · ${data.cite}</cite>`;
    inner.appendChild(bq);
  }

  if (data.surface) {
    const sp = document.createElement('p');
    sp.className = 't-surface';
    sp.textContent = data.surface;
    inner.appendChild(sp);
  }

  if (data.underneath) {
    const up = document.createElement('p');
    up.className = 't-under';
    up.textContent = data.underneath;
    inner.appendChild(up);
  }

  if (data.kernel) {
    const kp = document.createElement('p');
    kp.className = 't-kernel';
    kp.textContent = data.kernel;
    inner.appendChild(kp);
  }

  wrap.appendChild(inner);
  return wrap;
}

// ============================================================
//  INTRO PANEL — the framing the presentation needs on screen
// ============================================================
function buildIntroPanel(hero) {
  const wrap = document.createElement('section');
  wrap.id = 's-intro';
  wrap.className = 't-panel t-intro';
  wrap.setAttribute('aria-label', 'Introduction');

  wrap.innerHTML = `
    <div class="t-inner t-inner--wide">
      <p class="t-eyebrow t-label">An interactive reading of The Great Gatsby</p>
      <h1 class="t-intro-title">Surface &amp; Ash</h1>
      <p class="t-intro-sub">${hero.subtitle}</p>
      <div class="t-intro-eq">
        <span class="t-label">On the essential question</span>
        <p>How is the American Dream dependent on each era’s values and circumstances, and what are the paradoxes a country tells itself?</p>
      </div>
      <p class="t-intro-thesis">Fitzgerald builds the dream as something beautiful on the surface and hollow underneath, and he proves it three ways: through symbols, through setting, and through a narrator who slowly stops believing. The dream is not a ladder. It is a story the people at the top tell so the people below keep reaching.</p>
    </div>`;
  return wrap;
}

// ============================================================
//  CLOSING PANEL — last line, thesis, artist statement, process
// ============================================================
function buildClosingPanel(data) {
  const wrap = document.createElement('section');
  wrap.id = 's-closing';
  wrap.className = 't-panel t-closing';
  wrap.setAttribute('aria-label', 'Closing');

  wrap.innerHTML = `
    <div class="t-inner">
      <blockquote class="t-blockquote t-blockquote--final" cite="The Great Gatsby, F. Scott Fitzgerald, Ch. 9">
        <p>“So we beat on, boats against the current, borne back ceaselessly into the past.”</p>
        <cite class="t-label">The Great Gatsby · Ch. 9, final line</cite>
      </blockquote>
      <p class="t-surface">${data.closing}</p>
      <p class="t-kernel">${data.thesis}</p>
      <p class="t-colophon t-label">Yuvaan Parwaney · English 11, Ms. Battey · Saratoga High School · 2026</p>
    </div>`;
  return wrap;
}

// ============================================================
//  DRIVERS
// ============================================================
function driveScrub(panel, data) {
  const pin    = panel.querySelector('.c-pin');
  const iframe = panel.querySelector('.sa-frame');
  const hook   = SCRUB_HOOK[data.id];

  if (REDUCED_MOTION) {
    // settle on a representative drained state; no pinning
    callHook(iframe, hook, 1);
    return null;
  }

  const st = ScrollTrigger.create({
    trigger: panel,
    start: 'top top',
    end: 'bottom bottom',
    pin: pin,
    pinSpacing: false,
    scrub: 1.4,
    anticipatePin: 1,
    onUpdate: (self) => callHook(iframe, hook, self.progress),
  });
  return () => st.kill();
}

function driveGaze(panel) {
  const proxy  = panel.querySelector('.c-proxy');
  const iframe = panel.querySelector('.sa-frame');
  proxy.addEventListener('pointermove', (e) => {
    const r = iframe.getBoundingClientRect();
    try {
      iframe.contentWindow?.dispatchEvent(new PointerEvent('pointermove', {
        clientX: e.clientX - r.left,
        clientY: e.clientY - r.top,
        bubbles: true,
      }));
    } catch (err) {}
  });
}

function driveLens(panel) {
  // lens piece reads the cursor itself; let events fall through to the iframe
  panel.querySelector('.c-proxy').style.pointerEvents = 'none';
  const iframe = panel.querySelector('.sa-frame');
  // keyboard / touch fallback: step the lens across the objects
  let i = 0;
  const xs = [0.5, 0.22, 0.8, 0.28, 0.74];
  panel._lensStep = () => {
    i = (i + 1) % xs.length;
    callHook(iframe, '__setLens', xs[i], 0.44);
  };
}

function driveAdvance(panel) {
  const proxy  = panel.querySelector('.c-proxy');
  const iframe = panel.querySelector('.sa-frame');
  proxy.addEventListener('wheel', (e) => {
    e.preventDefault();
    try { iframe.contentWindow?.__advance?.(e.deltaY * 0.4); } catch (err) {}
    if (window._lenis) window._lenis.scrollTo(window._lenis.scroll + e.deltaY);
  }, { passive: false });
}

function driveRow(panel) {
  const proxy  = panel.querySelector('.c-proxy');
  const iframe = panel.querySelector('.sa-frame');
  let lastY = 0;
  proxy.addEventListener('pointerdown', (e) => {
    lastY = e.clientY;
    proxy.setPointerCapture(e.pointerId);
  });
  proxy.addEventListener('pointermove', (e) => {
    if (!proxy.hasPointerCapture(e.pointerId)) return;
    const dy = lastY - e.clientY;
    lastY = e.clientY;
    if (dy > 0) { try { iframe.contentWindow?.__row?.(Math.min(dy * 0.08, 2)); } catch (err) {} }
  });
  proxy.addEventListener('wheel', (e) => {
    e.preventDefault();
    if (e.deltaY < 0) { try { iframe.contentWindow?.__row?.(Math.min(-e.deltaY * 0.015, 2)); } catch (err) {} }
    if (window._lenis) window._lenis.scrollTo(window._lenis.scroll + e.deltaY);
  }, { passive: false });
}

// default: wheel over a canvas just scrolls the page (no scroll-jacking)
function forwardWheel(panel) {
  panel.querySelector('.c-proxy').addEventListener('wheel', (e) => {
    e.preventDefault();
    if (window._lenis) window._lenis.scrollTo(window._lenis.scroll + e.deltaY);
  }, { passive: false });
}

function initCanvas(panel, data) {
  const iframe = panel.querySelector('.sa-frame');

  if (data.id === 'hero') {
    const pin = panel.querySelector('.c-pin');
    pin.style.cursor = 'pointer';
    pin.addEventListener('click', () => { try { iframe.contentWindow?.__seek?.(0); } catch (e) {} });
    forwardWheel(panel);
    return null;
  }

  if (SCRUB_HOOK[data.id]) {
    if (GAZE.has(data.id)) driveGaze(panel);
    return driveScrub(panel, data);
  }
  if (LENS.has(data.id))    { driveLens(panel); return null; }
  if (ADVANCE.has(data.id)) { driveAdvance(panel); return null; }
  if (ROW.has(data.id))     { driveRow(panel); return null; }

  forwardWheel(panel);
  return null;
}

// ============================================================
//  REVEAL TRANSITIONS for text panels
// ============================================================
function revealTextPanel(panel) {
  if (REDUCED_MOTION) return;
  const targets = panel.querySelectorAll(
    '.t-head, .t-blockquote, .t-surface, .t-under, .t-kernel, ' +
    '.t-eyebrow, .t-intro-title, .t-intro-sub, .t-intro-eq, .t-intro-thesis, ' +
    '.t-colophon'
  );
  gsap.set(targets, { y: 26, opacity: 0 });

  let done = false;
  const reveal = () => {
    if (done) return;
    done = true;
    gsap.to(targets, { y: 0, opacity: 1, duration: 1.0, stagger: 0.12, ease: 'power3.out' });
  };

  ScrollTrigger.create({
    trigger: panel,
    start: 'top 80%',
    onEnter: reveal,
    onEnterBack: reveal,
    // if the panel is already in view on load / after a resize refresh, reveal now
    onRefresh: (self) => { if (self.isActive) reveal(); },
  });
}

// ============================================================
//  BOOT
// ============================================================
function init() {
  gsap.registerPlugin(ScrollTrigger);

  if (!REDUCED_MOTION) {
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      wheelMultiplier: 1,
      touchMultiplier: 2,
      smoothTouch: false,
      normalizeWheel: true,
    });
    window._lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  const app = document.getElementById('app');
  const cleanups = [];

  const hero = sections[0];
  const analytic = sections.slice(1); // 8 sections that get text panels
  const rail = initProgressRail([hero, ...analytic]);

  // 1. hero canvas
  const heroPanel = buildCanvasPanel(hero);
  app.appendChild(heroPanel);
  initCanvas(heroPanel, hero);
  ScrollTrigger.create({
    trigger: heroPanel, start: 'top 60%', end: 'bottom 40%',
    onEnter: () => rail.setActive(0), onEnterBack: () => rail.setActive(0),
  });

  // 2. intro text
  const intro = buildIntroPanel(hero);
  app.appendChild(intro);
  revealTextPanel(intro);

  // 3. alternating canvas + text for each analytic section
  analytic.forEach((data, idx) => {
    const canvas = buildCanvasPanel(data);
    app.appendChild(canvas);
    const cu = initCanvas(canvas, data);
    if (cu) cleanups.push(cu);

    const railIndex = idx + 1;
    ScrollTrigger.create({
      trigger: canvas, start: 'top 60%', end: 'bottom 40%',
      onEnter: () => rail.setActive(railIndex),
      onEnterBack: () => rail.setActive(railIndex),
    });

    if (data.id === 'boats') {
      // boats is the closing image; its analysis lives in the closing panel
      app.appendChild(buildClosingPanel(data));
      revealTextPanel(document.getElementById('s-closing'));
    } else {
      const text = buildTextPanel(data);
      app.appendChild(text);
      revealTextPanel(text);
    }
  });

  ScrollTrigger.refresh();

  // Load iframes only when near the viewport; unload when far away to stop
  // their canvas render loops. rootMargin 150% = preload 1.5 viewports ahead.
  const iframeObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const iframe = entry.target.querySelector('.sa-frame');
      if (!iframe) return;
      if (entry.isIntersecting) {
        const pending = iframe.dataset.src;
        if (pending) { iframe.src = pending; delete iframe.dataset.src; }
      } else {
        // Unload once the panel is more than 2 viewports away from the viewport
        if (iframe.src && !iframe.src.includes('about:blank')) {
          iframe.dataset.src = iframe.src;
          iframe.src = 'about:blank';
        }
      }
    });
  }, { rootMargin: '150% 0px' });

  document.querySelectorAll('.c-panel').forEach((p) => iframeObserver.observe(p));
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
