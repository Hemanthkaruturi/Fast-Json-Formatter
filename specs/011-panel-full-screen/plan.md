---
id: 011-panel-full-screen
spec: spec.md
spec_version: 05831357be037619f3e710e6efbedd967716c07ede520d32544491884ccb5bdb
created: 2026-12-07
---

# Plan: Panel Full Screen

## 1. Approach
Two small page scripts, no core change (RFC-0012 §7).
- **Full screen** (`full-screen.js`): a button in each panel head toggles an `is-full` class on the panel and on `<body>` (FR-1, FR-2, FR-3). `body.is-full` pins the toolbar with `position: fixed; top: 0` and stops page scroll; the panel gets `position: fixed` from the toolbar's measured bottom edge (a CSS variable set on open and on window resize, spec §7) to the window's bottom, above everything else, so the title bar and the other panel are covered (FR-2, FR-6). The panel's content is never moved or re-drawn, only its box changes, so text, cursor, scroll, tree rows and the graph's transform stay (FR-5). Since spec 013 FR-7 the toolbar spans the full width, the panel sits edge to edge directly under it, its heading row is hidden, and the exit button (and, for Result, the Tree / Graph switch) is moved into the toolbar's `#bar-panel-tools` slot and back on close (see spec 013's plan).
- **Animation** (FR-4): "first, last, invert, play": measure the panel box before and after the class change, then play a 250 ms Web Animations API transform from the old box to the new (reverse on close, the class removed when the animation ends). With `prefers-reduced-motion: reduce` no animation runs, matching `feedback.js`'s `lessMotion` check.
- **Keys and focus** (FR-3, FR-7): one `keydown` listener on `document` closes on Esc; focus is put back on the panel's button after open and close. Button label, `title` and icon swap between "Full screen" and "Exit full screen".
- **Line numbers** (`line-numbers.js`, FR-8 to FR-10, NFR-1): the textarea gets `wrap="off"` (FR-9) inside a wrapper with a gutter `div` on its left (`aria-hidden`, `user-select: none`). The line count is kept as a number: recounted with an `indexOf("\n")` loop on `input` events and whenever the page sets the text (a `setInputText` call replaces `input.value =` in `main.js`). Only the numbers in view are drawn: first = floor(scrollTop / line height), about one screen of numbers, shifted by the leftover scroll offset, re-drawn on `scroll` in `requestAnimationFrame`. The gutter width follows the digit count of the last line. Counting is done on the next frame's draw, never by reading layout during the input event, so a big paste does not force an early layout (NFR-1).
- **Giant-line wrap** (FR-9 exception, NFR-2): the count also finds the longest line. When it is over 1,048,576 characters the box switches to wrapping (`wrap="soft"`, `white-space: pre-wrap`, `word-break: break-all`, so a row breaks after a fixed number of characters in the monospace font) and line lengths are kept. Each line's first row is then the sum of `ceil(length / characters per row)` of the lines before it; characters per row come from the box's text width over one measured character width. Numbers are placed at their line's first row; the first line in view is found by binary search. Below the limit wrapping is switched off again. Wide characters (some CJK and emoji) can make a wrapped number drift; accepted, as the exception only serves huge minified text.

## 2. Affected modules and files
Repo keeps its own structure; page code lives in `src/pages` (CODEMAP).
- `src/pages/index.html`: full-screen buttons in both panel heads; the result heading wrapped in a `.panel-head`; the input wrapped with its gutter; two new scripts loaded by `main.js`.
- `src/pages/full-screen.js` (new): toggle, animation, Esc, focus.
- `src/pages/line-numbers.js` (new): gutter drawing and line count; exports `setInputText`.
- `src/pages/main.js`: imports both; file load uses `setInputText` (FR-10).
- `src/pages/layout.css`: full-screen layout, pinned toolbar, editor wrapper and gutter.
- `src/pages/style.css`: icon button look (44 × 44 px, NFR-3), gutter colours from existing theme tokens.
- `tests/browser/full-screen.spec.ts`, `tests/browser/line-numbers.spec.ts` (new).
- `CODEMAP.md`, `ARCHITECTURE.md`: list the two new scripts.

## 3. Data model and migrations
None. Nothing is saved (RFC-0012 §7).

## 4. Interfaces and contracts
- `full-screen.js`: `setupFullScreen(panels)`, called once from `main.js`.
- `line-numbers.js`: `setupLineNumbers(textarea, gutter)` and `setInputText(text)`.
No wasm or contract change.

## 5. Failure modes and edge cases
- Window resize while full: the toolbar's bottom is re-measured on `resize` (spec §7).
- Esc while the graph or tree has focus: the graph's own keys do not use Esc, so the page listener closes full screen; nothing else used Esc before.
- Animation interrupted (button pressed twice fast): the running animation is cancelled and the final class state wins.
- Huge pasted text: counting is one linear pass; if it exceeds the 100 ms budget on the reference laptop, NFR-1 fails and is reported, not hidden.
- An action's error while full screen shows in the Result panel as usual (spec §7).

## 6. Test strategy
Playwright browser tests (existing toolchain): button names, layout boxes, Esc, focus, state kept (tree rows, graph transform, input cursor), reduced motion via `page.emulateMedia`, animation duration by timing the panel's running animation, gutter numbers and alignment, no-wrap, copy excludes numbers, contrast via the existing `contrast.ts`, a 100 MB pasted input timing check. Existing suites guard spec 001 to 010 behaviour (FR-11, NFR-2). The feel of the animation and phone use are checked by hand (spec §8).

## 7. Rollout and rollback
Ships with the next page deploy. Rollback: revert the commit; nothing is stored.
