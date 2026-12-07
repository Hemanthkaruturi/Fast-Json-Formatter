---
id: 013-quiet-pro-look
spec: spec.md
spec_version: a3f0e9b8038d9902976c23410bfaf91d22d9c7f95cbf31fe8a9f11f0dd2ffd5f
created: 2026-12-07
---

# Plan: Quiet Pro Look

## 1. Approach
Mostly markup and CSS, plus a small status-bar script and changes to the existing page glue. No Rust change (RFC-0014 §7).
- **Plain buttons and corners** (FR-1): Check JSON's `button-primary` class becomes `button-secondary` like the other actions; `.button-secondary` loses its fill and gets the on-surface text colour. Hover, focus and press use the existing state-layer veil (spec 008 FR-6). The button hover shadow rule goes. One `--radius: 6px` token replaces the 999 px pill radius on buttons, the file label, segmented switches, the indent menu and the zoom group.
- **Dividers** (FR-2): two `<span class="bar-divider" aria-hidden="true">` elements in the toolbar, 1 px wide and 20 px tall, in the outline-variant colour.
- **Current action** (FR-3): `feedback.js` keeps setting `aria-current` and `.is-current`. Only the CSS changes: a 12% primary tint background (`color-mix`) and primary text; the ring rule is removed.
- **Indent menu** (FR-4): a native `<select id="indent" aria-label="Indent">` with the values `2`, `4` and `tab` replaces the radio fieldset. It is styled as a plain 6 px control with a down arrow. `selectedIndent()` in `main.js` reads `select.value`. A native select keeps keyboard and screen-reader use with no new script.
- **Theme button** (FR-5): one `<button id="theme-toggle">` with a sun and a moon icon. CSS shows the icon for the other theme. `main.js` works out the current theme (the saved choice, else `prefers-color-scheme`), switches to the other on press, saves it as today, and sets `aria-label` and `title`.
- **Flat panels** (FR-6): `.card` padding goes to 0 with `overflow: hidden`. `.panel-head` gets `padding: 6px 12px` and a 1 px outline-variant bottom line. The text areas, the tree and the graph lose their border and radius and fill the rest of the panel. The result message, output label, note and download link keep 8–12 px padding as text blocks. This amends spec 012 FR-5's 12 px panel padding: the padding now belongs to the heading and text blocks, and the code areas are flush. This needs a line in spec 012's Changes.
- **One-bar full screen** (FR-7): `full-screen.js` gains a slot, `<div id="bar-panel-tools">`, inside `.toolbar-end` before the theme button. On open, it moves the panel's full-screen button and (Result only) `#view-switch` into the slot. On close, it moves them back to their heading. A DOM move keeps their listeners and touches no content (spec 011 FR-5). CSS hides `.card.is-full .panel-head`. The pinned bar spans the full window width (`left: 0; right: 0`, square corners), and the panel uses `top: var(--toolbar-bottom)` with no 0.5 rem offset and no radius, so nothing behind shows.
- **Zoom group** (FR-8): `zoomButtons()` in `graph-view.js` builds −, a percentage `<span>` (named "Zoom level"), + and Fit, in that order. `apply()` updates the percentage text. CSS places the group in the bottom-right corner as one neutral box (surface container, 1 px outline-variant edge, 6 px corners) with plain buttons.
- **Status bar** (FR-9, NFR-3): a new `status-bar.js` owns the footer's left part. `setVerdict("valid" | "invalid" | null)` is called by `main.js` where an action's answer is shown. `showFile(name, bytes)` handles a file over 5 MB. Counts come from `line-numbers.js`, which already counts lines: `recount()` now dispatches a `lines` event with the count, and the status bar draws it at once. The size is the UTF-8 length: an ASCII scan (`/[^\x00-\x7f]/`) gives the plain length for ASCII text, else `TextEncoder`. Up to 10 M characters it is measured with the count. Text known to be ASCII stays ASCII after a deletion, a new line or typed ASCII, so its size is its length at once. Any other text above 10 M characters (a paste, typed non-ASCII) shows "…" and is measured 300 ms after the last edit (NFR-3; measured 72-228 ms on 100 MB, and the browser itself stalls 0.4-1.5 s after an edit in a 100 MB box). Typing (`input` event) and opening a file clear the verdict.
- **Quieter results** (FR-11): `show()` in `main.js` writes nothing into `#result` for a valid answer except, for Check JSON, a plain `result note` line "Top-level items: N" and the repeated-key list; Format, Minify and Show tree no longer call `showMessage` on success. `#result:empty` stays hidden. The output label gets the existing `.visually-hidden` class, so the box keeps its name. Errors and refusals keep `showMessage` and the coloured box.
- **No snackbar** (FR-12): the snackbar element, its code in `feedback.js` and its CSS in `style.css` and `motion.css` are removed.
- **Focus line** (FR-13): textareas get `outline: none` on focus; `.card:has(textarea:focus-visible) .panel-head` gets a 2 px primary bottom border (with 1 px less bottom padding, so nothing shifts). Other controls keep their outline.
- **Scale** (FR-14): `html { font-size: 90% }` makes every rem 14.4 px, so body text, headings and code (0.95 rem → 13.7 px; graph 0.85 rem → 12.2 px) shrink together. The fine-pointer block sets controls to 31 px with 13 px labels and 15 px icons; touch keeps the 44 px base. `formatSize` moves from `main.js` into a new `size.js` so both modules share it (rule 1: no copy).
- **App icon** (FR-15): the needed files from `files/json-studio-icons/` are copied into a new `src/pages/icons/` folder (favicon SVG, ICO, 16/32/48 px PNG, 180, 192 and 512 px icons) so they are served with the page from its own host (constitution: no outside host). `index.html` links them (`rel="icon"` SVG first, then PNG sizes and ICO, `apple-touch-icon`) and a new `manifest.webmanifest` (name, short name, the 192 and 512 px icons, theme colour). The heading's braces SVG is replaced by the logo SVG from the set's `header-snippet.html`, inline so its wordmark colours follow the theme through CSS (`.logo-json` text colour, `.logo-studio` primary); the SVG's `aria-label` names the heading. The test server learns the `.svg`, `.png`, `.ico` and `.webmanifest` types. The 1024 px and "with name" pictures stay in `files/` as store and social art.

## 2. Affected modules and files
The repo keeps its own structure; page code lives in `src/pages` (CODEMAP).
- `src/pages/index.html`: toolbar dividers, indent select, theme button, the bar slot, the status bar footer.
- `src/pages/style.css`: radius token, plain buttons, current tint, flat text areas.
- `src/pages/layout.css`: dividers, panel head line, flush panels, one-bar full screen, status bar.
- `src/pages/graph.css`: the zoom group; the graph without its own frame.
- `src/pages/tree.css`: the tree without its own frame.
- `src/pages/main.js`: indent read, theme toggle, verdict and file calls to the status bar, uses `size.js`.
- `src/pages/full-screen.js`: moves the switch and button into the bar slot and back.
- `src/pages/graph-view.js`: zoom group order and percentage.
- `src/pages/line-numbers.js`: dispatches the `lines` event.
- `src/pages/status-bar.js` and `src/pages/size.js` (new).
- `src/pages/feedback.js`, `src/pages/motion.css`: the snackbar removed.
- `src/pages/icons/` (new) and `src/pages/manifest.webmanifest` (new): the app icons; `tests/browser/serve.mjs`: file types for them. `CODEMAP.md` describes the new folder.
- Tests: new `tests/browser/quiet.spec.ts`. The existing suites that click Light/Dark, the indent radios, or check the ring, pills, outlines, zoom place or footer sentence (`workspace`, `compact`, `a11y`, `format`, `material`, `look`, `name`, `graph`) are updated only for those parts.
- `ARCHITECTURE.md`, `CODEMAP.md`: the two new scripts and the status bar.

## 3. Data model and migrations
None. The saved theme value stays `light` or `dark` under the same key, so a saved choice carries over.

## 4. Interfaces and contracts
- `status-bar.js`: `setupStatusBar(footer, textarea)`, `setVerdict(kind)`, `showFile(name, bytes)`.
- `size.js`: `formatSize(bytes)` (moved, unchanged).
- `line-numbers.js`: a `lines` CustomEvent on the textarea, with `detail.count`.
No wasm or contract change.

## 5. Failure modes and edge cases
- Storage blocked: the theme toggle still switches for the visit, as today (spec 005 §7).
- A refused or failed action (too big, unreadable): `setVerdict(null)`; the message shows as today (spec §7).
- Pressing Show tree while full screen: the view switch is already in the bar slot. `main.js` only toggles its `hidden` state, so it appears there.
- Esc while focus is in the bar slot: closes as today; focus returns to the button, now back in its heading.
- A 100 MB paste: the count shows at once; the size waits for a 300 ms pause, so a burst of typing measures once. If the size takes over 1 s, NFR-3 fails and is reported, not hidden.

## 6. Test strategy
Playwright browser tests (existing toolchain): computed styles (background, border, radius), element parents for the slot moves, boxes for the full-screen edges, accessible names, the status text after actions and edits, the saved theme after a reload, contrast via `contrast.ts`, both pointer types, and a 100 MB timing check. The look at the user's scaling is checked by hand (spec §8).

## 7. Rollout and rollback
Ships with the next page deploy. To roll back, revert the commit. The saved theme key is unchanged.
