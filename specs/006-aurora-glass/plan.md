---
id: 006-aurora-glass
spec: spec.md
spec_version: 25794cc8d43bac096362400fd625681f39eeb65c645b7d7e3dbb16e4262bb9af
created: 2026-12-04
---

# Plan: Aurora Glass

## 1. Approach
A style-only change, done almost entirely in CSS, following the repo's pattern of one stylesheet with colour variables per theme.
- New colour variables for both themes (FR-1), kept in the three existing theme blocks, moved to `theme.css` (computer setting, user chose light, default dark), so the switch logic of spec 005 is untouched (FR-8).
- The aurora glow is drawn by two fixed, blurred radial-gradient layers on `body::before` and `body::after`, moved only with `transform` so the browser does not repaint the page each frame (FR-1, FR-5, NFR-3). No markup change is needed for it.
- Panels (`.card`) get a see-through background colour, `backdrop-filter: blur()`, a 20 px radius and a thin light border (FR-2). The panel alpha is chosen so the worst case (panel over the brightest glow colour) still meets NFR-1. An `@supports not (backdrop-filter: …)` block sets a solid panel colour (FR-9).
- Buttons: one pill shape for all; `.button-primary` alone gets the violet-to-teal gradient with dark text; others are glass (FR-3). The `.segmented` controls (indent choice, theme switch) become joined pills; the chosen part gets a filled pill (FR-3).
- Motion with CSS keyframes and transitions only, no script library (FR-5): `aurora-drift` (24 s, alternate) on the glow layers; `float` (8 s and 9 s, offset delays) on the two panels; hover/active transitions of 180 ms; `appear` (260 ms fade and 8 px slide) on the result; colour transitions of 250 ms on page, panels and controls for the theme change.
- Inside `@media (prefers-reduced-motion: reduce)`, the drift and float animations are set to `none` (FR-6); transitions stay.
- Tree rows: `appear` runs only on `.tree li:nth-child(-n + 50)`; other rows have no animation (FR-7). Format and minify text has no animation (FR-7).
- The result fade must replay on every new result, also when the class does not change. One small function in `main.js` restarts the animation on the result box and the output area when a result is shown (FR-5). It touches no input text (constitution: nothing logged or stored, RFC-0006 §7).
- Font: Inter variable, Latin subset, as one `.woff2` file served from the site, declared with `@font-face` and `font-display: swap`, so a failed load falls back to the system font (FR-4, NFR-2, spec §7). The page font stack becomes `"Inter", system-ui, …`.
- The `.workspace` layout, breakpoints, sizes (44 px controls, 16 px text) and all markup ids and labels stay as they are (FR-8, NFR-4). Since spec 007, the layout follows spec 007 (toolbar, full-window panels) and a press ripple is added there; this plan's look and motion are unchanged. Since spec 008, the aurora look (glow, glass, gradient, Inter, floating) is replaced by Material 3; its tests of those parts are retired with spec 008.

## 2. Affected modules and files
The repo keeps its own structure; all changes are in `src/pages/` (the page, role: pages) and `tests/browser/`.
- `src/pages/style.css`: layout, glass panels, buttons and blur fallback. To stay under the 400-line file limit, colours move to `src/pages/theme.css` (new) and motion to `src/pages/motion.css` (new), both linked from `index.html`.
- `src/pages/main.js`: one function that replays the result fade.
- `src/pages/fonts/InterVariable-latin.woff2` (new): the font file. `src/pages/fonts/OFL.txt` (new): its licence, which the SIL Open Font Licence requires to travel with it.
- `src/pages/index.html`: a `<link rel="preload">` for the font, so text does not visibly jump (FR-4). No other change.
- `package.json`: the dev dependency `@fontsource-variable/inter`, installed with npm, used only as the source of the font file and licence, which are copied into `src/pages/fonts/` and committed. The deploy workflow publishes `src/pages` as it is, so it needs no change.
- `tests/browser/look.spec.ts`: page colours and button-family checks updated from spec 005 FR-11 to this spec (FR-1, FR-3).
- `tests/browser/aurora.spec.ts` (new): the browser checks of this feature.
- Docs: `README.md` (look and screenshots), `ARCHITECTURE.md` (bundled font instead of the system font stack), per RFC-0006 read-back.

## 3. Data model and migrations
None. The stored theme choice of spec 005 FR-12 is unchanged.

## 4. Interfaces and contracts
None. No function, id, label or message visible to other code changes (FR-8).

## 5. Failure modes and edge cases
- Font file missing or blocked: `font-display: swap` keeps the system font (spec §7).
- No `backdrop-filter`: the `@supports` block gives solid panels (FR-9, spec §7).
- Animations unsupported or disabled: elements rest at their final state, because keyframes only move from an offset back to the resting position (spec §7).
- Huge tree (10,000 rows): only the first 50 rows carry an animation; the glow layers are composited, so drawing rows does not repaint them (FR-7, NFR-3).
- Theme switched mid-animation: colours transition; animations keep running.

## 6. Test strategy
- Tools as today: Playwright browser tests (`tests/browser/`, Chromium), cargo tests for the core (unchanged), prettier and eslint for page and tests.
- Playwright clicks only elements that hold still, and the panels float, so `playwright.config.ts` runs every test with reduced motion; `aurora.spec.ts` turns motion back on for the motion tests (FR-5, FR-6).
- Automated in the browser: computed styles for colours, radius, pill shape, gradient only on Check JSON, blur and its fallback; the font in use and its file size; animations running, and stopped under emulated reduced motion; count of animated tree rows; no request to another site; contrast of text and controls composited over the worst-case glow; no sideways scroll at the three widths; the existing tests of specs 001 to 005.
- Speed: the existing speed checks of specs 002 to 004 are rerun.
- Not automated: whether it looks good. Screenshots at 390, 1280 and 1920 px in light and dark are saved by the tests to `test-results/aurora/` (not committed) and reviewed by Hemanth against this checklist: glow visible but soft; panels readable; one gradient button; joined pills clear; focus ring visible; nothing cut off; motion calm.

## 7. Rollout and rollback
Ships with the next push to `main` through the existing Pages workflow. Rollback: revert the commit; no stored data changes.
