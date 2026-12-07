---
id: 008-material-theme
spec: spec.md
spec_version: 6b2e43ece46732a1d9a5bb09898890959cc36ad1c756b9bd0444264159ced6b2
created: 2026-12-04
---

# Plan: Material Theme

## 1. Approach
A restyle in CSS plus small additions to the page script; no library (FR-1 to FR-9, RFC-0008 §7). The core is untouched.
Since spec 013 (see its plan): the filled and tonal buttons, the segmented indent and theme switches, the current-action ring and the snackbar below are replaced or removed; the tokens, elevation, state layers, ripple and Roboto remain as planned here.
- **Colours (FR-1, FR-11):** `theme.css` is rewritten with Material role tokens (`--md-primary`, `--md-on-primary`, `--md-secondary-container`, `--md-surface`, `--md-surface-container`, `--md-on-surface`, `--md-on-surface-variant`, `--md-outline-variant`, `--md-outline` (text-box borders, spec Changes 2026-12-04), `--md-inverse-surface`, `--md-inverse-on-surface`, plus error and success roles) for light and dark, in the same three theme blocks as today (computer light, user light, default dark), so the switch logic is untouched. The older token names used across the stylesheets (`--text`, `--muted`, `--field`, `--focus`, tree colours, `--current`) are kept and pointed at Material roles, so existing rules keep working and only the values change.
- **Font (FR-2, NFR-2):** Roboto variable, Latin subset, one `.woff2` from the dev dependency `@fontsource-variable/roboto`, copied to `src/pages/fonts/` with its licence; the Inter file and `@fontsource-variable/inter` are removed. `@font-face` and the preload switch to Roboto.
- **Buttons and icons (FR-3, FR-4):** filled (`.button-primary`), tonal (`.button-secondary`) and outlined (`.file-label`) styles in `style.css`, all pills of 44 px. Icons are inline SVG in `index.html`, our own simple drawings on Material's 24-pixel grid (check, format, compress, tree, upload, and a check mark for the chosen segment), `aria-hidden="true"`, 18 px, coloured with `currentColor`. Inline drawings need no request and no licence (NFR-2). Segmented controls get the text-field outline border (FR-4) and a check icon shown only on the chosen part, by CSS.
- **Elevation (FR-5):** two shadow tokens (level 1, level 2) per Material; cards and buttons transition `box-shadow` in 180 ms on hover. Cards and the toolbar carry no border (FR-1); the current-action mark is one 2 px `--md-primary` box-shadow ring (FR-11).
- **State layers (FR-6):** each control gets a `::before` overlay filled with `currentColor` whose opacity is 0, 0.08 on `:hover`, 0.10 on `:focus-visible` and `:active`. Tree rows use the same rule. Labels of segments carry the layer on their `span`.
- **Ripple (FR-7):** the existing `pointerdown` listener in `feedback.js` moves from the toolbar to the document and applies to any `button`, segment `label` or `.file-label`; still skipped under reduced motion.
- **Snackbar (FR-8):** one `<div id="snackbar" aria-hidden="true">` at the end of `body`. After `runAction`'s work, `feedback.js` reads the first line of the result message (the first child of `#result`); if there is one, it sets the snackbar text, restarts its show class, and hides it after 4 seconds with a single timer (a new action clears the old timer). Slide-up via `transform` in `motion.css`; under reduced motion only opacity changes. Show tree with a drawn tree leaves `#result` empty, so no snackbar.
- **Removed motion (FR-9):** the `aurora-drift` and `float` keyframes and the `body::before/::after` glow are deleted from `motion.css` and `style.css`; `backdrop-filter` glass is removed. The fade, arrow and spinner rules stay.
- **File button (FR-10):** the `.file-picker` block moves from `.toolbar-end` into the input panel's `.panel-head`, after the title, with `#file-name` beside it. `.toolbar-end` keeps only the theme switch.

## 2. Affected modules and files
The repo keeps its own structure; all changes are in `src/pages/` (role: pages), `tests/browser/` and the docs.
- `src/pages/theme.css`: Material tokens; old names mapped to roles.
- `src/pages/style.css`: glow and glass removed; Material buttons, segments, state layers, elevation, snackbar box; Roboto `@font-face`.
- `src/pages/layout.css`: toolbar surface style; panel head holds the file picker.
- `src/pages/motion.css`: drift and float removed; snackbar slide; elevation transitions.
- `src/pages/index.html`: icons, file picker moved, snackbar element, Roboto preload.
- `src/pages/feedback.js`: ripple on every control, snackbar.
- `src/pages/fonts/`: `Roboto-latin.woff2` and `OFL.txt` (Roboto's licence) replace the Inter files.
- `package.json`, `package-lock.json`: swap the Inter dev dependency for Roboto.
- `tests/browser/material.spec.ts` (new): this feature's checks.
- `tests/browser/aurora.spec.ts`: tests of requirements this spec removes (glow, glass, gradient, Inter, floating, aurora contrast) are deleted, because spec 008 replaces them; tests still valid (fade replay, 50-row tree limit, theme fade, sizes, reduced-motion still page) stay. `look.spec.ts` and `workspace.spec.ts`: colour values, the gradient check, the toolbar order (file button moved) updated.
- Docs: `README.md`, `ARCHITECTURE.md`, `CODEMAP.md`.

## 3. Data model and migrations
None. The stored theme choice is unchanged.

## 4. Interfaces and contracts
None outside the page. `feedback.js` keeps `runAction` and `resetCurrent`.

## 5. Failure modes and edge cases
- Roboto missing: `font-display: swap` keeps the system font (spec §7).
- Snackbar while another is showing: the text is replaced and the 4-second timer restarts.
- An action fails: the error message is the first line, so it shows in the snackbar (spec §7).
- Huge inputs: the ripple may pause while wasm works; the busy mark is painted first (spec 007 plan).

## 6. Test strategy
- Playwright in Chromium as today, reduced motion by default; ripple and slide tests turn motion on.
- Automated: computed colours against FR-1 in both themes; cards and toolbar have no border; current mark is one 2 px ring; Roboto in use, Inter not requested, total font size; button fills, icons present and hidden from screen readers, names unchanged; segment check icon visible only on the chosen part; shadow change on hover; state-layer opacities on hover, focus and press; ripple on a segment and the file button; snackbar text, duration (3.5 to 4.5 s, using a fake clock), `aria-hidden`, none after a drawn tree; no glow and no float animation; file button inside the input panel head; contrast of every role pair, tree colour and snackbar; existing suites.
- Not automated: whether it looks like Material. Screenshots at 390, 1280 and 1920 in both themes go to `test-results/material/` for Hemanth's review.

## 7. Rollout and rollback
Ships with the next push to `main` through the Pages workflow. Rollback: revert the commit.
