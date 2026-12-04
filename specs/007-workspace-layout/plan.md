---
id: 007-workspace-layout
spec: spec.md
spec_version: 434d2e54f4675e372d8f1009767ff180473a1932264492a66f34b2da0eab3d70
created: 2026-12-04
---

# Plan: Workspace Layout

## 1. Approach
Markup moves, CSS for sizing, and one small page-script module for feedback. The Rust core and the tree's behaviour are untouched (FR-11).
- **Markup (FR-1, FR-2):** the `header` keeps only the title and intro. A new `<div class="toolbar" role="toolbar" aria-label="Actions">` after it holds, in order, the four action buttons with the indent choice beside Format JSON, then the file picker and the theme switch, moved out of the input card and the header. All ids and labels stay, so the page script and tests still find every control. To fit one row at 1440 px, the file input is visually hidden and its existing label becomes the pill, and the chosen file's name (which the browser used to print beside its picker) shows beside the Input heading. Since spec 008, the file picker sits in the input panel header instead (spec 008 FR-10).
- **Full-window sizing (FR-3, FR-4):** inside `@media (min-width: 62rem) and (min-height: 700px)`, `body` becomes a column of exactly the window height (`100dvh`) with the full width (24 px side padding, no 80 rem cap); `main.workspace` takes the remaining height (`flex: 1; min-height: 0`). Each card is a flex column. The input box takes the input card's free height. In the result card, the message stays at its size, the formatted/minified text box fills the rest, and the tree list fills the rest with `overflow: auto`. With a short window (`min-width: 62rem` and `max-height: 699px`), cards get `min-height: 420px` and the page scrolls (FR-3).
- **Phone (FR-5):** below 62 rem the toolbar wraps, the input box has `min-height: 20rem`, and the result card has `max-height: 75vh` with `overflow: auto`.
- **Current action, busy mark, heading (FR-6, FR-7, FR-9):** every action handler in `main.js` runs through one function `runAction(button, work)`: it marks the button busy (`aria-busy="true"`, class `is-busy`, a small CSS spinner), waits for two animation frames so the mark is painted before the blocking work, runs the work, then clears busy, sets `aria-current="true"` and class `is-current` on this button only, and sets the heading to "Result · " plus the button's text. Opening a file clears the current mark and resets the heading. Errors inside the work still clear the busy mark (spec §7).
- **Ripple (FR-8):** a `pointerdown` listener on the toolbar adds an empty `span.ripple` at the pointer position inside the button and removes it on `animationend`; a 450 ms scale-and-fade keyframe in `motion.css`. Buttons get `overflow: hidden` and `position: relative`. When `matchMedia("(prefers-reduced-motion: reduce)")` matches, no span is added, and CSS also hides `.ripple` there. The span is empty and `aria-hidden`, so button names do not change. Since spec 008, the listener covers every button, segment and the file button (spec 008 FR-7).
- **Tree look (FR-10):** `tree.js` adds a class naming the value type (`value-string`, `value-number`, `value-boolean`, `value-null`) to the value span; no behaviour change. CSS draws the arrow with `::before` on rows with `aria-expanded` (rotated 90° when `"true"`, 180 ms transition), a same-width spacer on leaf rows, and the level guide lines as a repeating gradient background sized by the row's existing `--depth`. Type colours are new tokens in `theme.css` for both themes, measured against the opaque tree background (NFR-1).
- Floating panels move only upward (0 to −6 px), so they cannot push the page past the window bottom (FR-3).

## 2. Affected modules and files
The repo keeps its own structure; all code changes are in `src/pages/` (role: pages) and `tests/browser/`.
- `src/pages/index.html`: title bar, new toolbar, controls moved into it.
- `src/pages/layout.css` (new): title bar, toolbar, full-window and phone sizing. Split out to keep `style.css` under the 400-line limit.
- `src/pages/tree.css` (new): the tree rules moved from `style.css`, plus arrows, guide lines and type colours.
- `src/pages/style.css`: tree rules and old header/layout rules removed; current and busy marks on buttons.
- `src/pages/theme.css`: tree type colour tokens, current-mark tint.
- `src/pages/motion.css`: ripple keyframes, spinner keyframes, arrow turn; ripple off under reduced motion.
- `src/pages/feedback.js` (new): `runAction`, the ripple listener and the heading text. Kept out of `main.js`, which is near its size limit.
- `src/pages/main.js`: action handlers call `runAction`; file open calls the reset.
- `src/pages/tree.js`: the type class on value spans.
- `tests/browser/workspace.spec.ts` (new): the checks of this feature.
- `tests/browser/look.spec.ts`, `a11y.spec.ts` and any test that checks positions, the 80 rem cap or the tab order: updated to this layout (AC-11).
- Docs: `README.md`, `ARCHITECTURE.md` (page layout, new files), `CODEMAP.md` (page file list).

## 3. Data model and migrations
None.

## 4. Interfaces and contracts
None outside the page. Inside it: `runAction(button, work)` and `resetCurrent()` exported from `feedback.js` for `main.js`.

## 5. Failure modes and edge cases
- The work throws: `runAction` clears busy in a `finally` and the existing error message shows (spec §7).
- A second press while busy: the button is busy and the work is synchronous, so the second press runs after the first finishes; each result replaces the last (spec 005 FR-2).
- Huge inputs: the spinner may freeze during the work; it is painted first (spec §7).
- Short windows: the min-height rule applies and the page scrolls (spec §7).
- Keyboard presses (Enter, Space) give no `pointerdown`, so no ripple; current and busy marks still apply (FR-8 names pointer clicks).

## 6. Test strategy
- Playwright in Chromium as today, with reduced motion by default (spec 006 plan §6); ripple tests turn motion on.
- Automated: title bar height and toolbar order at 1280; one toolbar row at 1440; panel bottoms within 24 px of the window bottom and no page scroll at 1280 × 800 and 1920 × 1080 with the 10,000-item tree open; inner scroll of the tree and text; minimum heights at 1280 × 600; phone sizes at 390 × 844; current mark moves and clears; busy mark present in the frame before the work and gone after; ripple appears and is removed within 500 ms, none under reduced motion; heading text; arrow rotation and transition; guide line present; five distinct type colours and their contrast; existing suites.
- Speed: the existing speed tests of specs 002 to 004 rerun.
- Not automated: whether it looks tidy. Screenshots at 390, 1280 and 1920 in both themes are saved to `test-results/workspace/` and reviewed by Hemanth: toolbar tidy; panels fill the window; current action clear; tree readable.

## 7. Rollout and rollback
Ships with the next push to `main` through the Pages workflow. Rollback: revert the commit; nothing is stored.
