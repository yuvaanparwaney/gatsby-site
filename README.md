# Surface & Ash

**An interactive reading of The Great Gatsby.**  
Nine visual elements reveal the dream's gold surface and the ash underneath.

---

## Running locally

Requires Python 3 (no Node, no bundler).

```bash
python -m http.server 3000 --directory "GATSBY WEBSITE"
```

Then open [http://localhost:3000](http://localhost:3000).

---

## Structure

```
index.html                  — entry point
lib/                        — nine self-contained element HTML files
src/
  content.js                — all copy, section metadata, quotes
  main.js                   — app boot, DOM builder, drivers, Lenis + GSAP init
  utils.js                  — shared helpers (REDUCED_MOTION, callHook)
  components/
    progress-rail.js        — fixed vertical nav rail
  styles/
    tokens.css              — CSS custom properties
    base.css                — reset, typography, grain, vignette
    sections.css            — canvas + text panel layout, rail
```

---

## Sections

| # | Title | Element hook |
|---|-------|-------------|
| 00 | Title Reveal | — |
| 01 | The Green Light | `__setReach(p)` |
| 02 | The Parties | `__setProgress(p)` |
| 03 | The Valley of Ashes | ambient |
| 04 | The Eyes of Doctor T. J. Eckleburg | `__setZoom(p)` |
| 05 | Daisy, the Golden Girl | `__setReveal(p)` |
| 06 | Careless People | `__setLens(x, y)` |
| 07 | The Funeral | `__setProg(p)` |
| 08 | Boats Against the Current | `__row(impulse)` |

---

## Stack

- **GSAP 3.12.5** + **ScrollTrigger** (CDN) — pinned scroll scrub
- **Lenis 1.1.14** (ES module from CDN) — inertial smooth scroll
- Vanilla JS ES modules — no build step
- Canvas / WebGL elements in iframes — each element is fully self-contained

---

## Accessibility

- `prefers-reduced-motion`: scroll scrubs are skipped and each canvas settles on a representative state; grain animation is suppressed
- Text panels carry the full analysis as ordinary, selectable prose
- Keyboard: the progress rail is navigable, and each notch jumps to its section
- Skip link to main content; focus-visible outlines throughout

---

## Live site

[https://yuvaanparwaney.github.io/gatsby-site/](https://yuvaanparwaney.github.io/gatsby-site/)

Hosted on GitHub Pages from the `main` branch (root). Every push to `main` redeploys automatically.
