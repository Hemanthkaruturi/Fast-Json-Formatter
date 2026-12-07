---
id: 012-compact-layout
spec: spec.md
spec_version: 86fe95098bfa1e9a5376d7dd8b4eb8aa06e8901346960fc15ba17d85b5e30d00
created: 2026-12-07
---

# Plan: Compact Layout

## 1. Approach
Markup and CSS only; no script logic and no Rust change (RFC-0013 §7).
Since spec 013 (see its plan): the footer became the status bar, the mouse sizes are 31 px with 13 px labels at a 90% page scale, panel padding sits on the heading with the code areas flush, and the theme and indent choices are one button and a menu.
- **One top bar** (FR-1, FR-2): the `<header class="title-bar">` goes. Its `<h1>` (mark and name) becomes the first child of `.toolbar`, before `.actions`. Below 62 rem the `h1` takes `flex-basis: 100%`, so it sits on its own row and the controls wrap below (FR-2). The toolbar's role stays `toolbar`. The `h1` is not a control, so it sits outside the `.actions` group.
- **Footer** (FR-3): the intro `<p class="intro">` moves into a `<footer class="page-footer">` after `<main>`, at 14 px, one line (`white-space: nowrap; overflow: hidden; text-overflow: ellipsis` on narrow screens so the page never scrolls sideways, NFR-2). In the full-height layout of spec 007 FR-3, the body is a flex column; the footer is `flex: none`, so the workspace shrinks to make room.
- **Compact sizes** (FR-4, FR-8): the existing 44-pixel rules stay as the base. One `@media (pointer: fine)` block in `layout.css` sets `height: 34px` and `font-size: 0.875rem` (14 px) on buttons, segmented parts, the file label, the full-screen button (34 × 34) and the graph controls, and 16 px icons. Touch and "no pointer" devices keep 44 px, so the safer size is the default.
- **Thinner chrome** (FR-5, NFR-1): body padding goes to `0 12px 8px`; the toolbar padding goes to 6 px, its bottom margin to 12 px, and its top margin to 8 px; `.card` padding goes to 12 px; the workspace gap goes to 12 px; the panel-head bottom margin goes to 8 px; the `h2` size stays and its margins go to 0. Estimated input-box top at 1440 × 900: 8 + 46 + 12 + 12 + 34 + 8 ≈ 120 px, checked by a test (NFR-1).
- **Panel heads** (FR-6): `#view-switch` moves from above the tree into the Result `.panel-head`, between `h2` and the full-screen button. `main.js` already only toggles `hidden` on it by id, so the code does not change. The extra result-head margin rule goes.
- **Paste JSON label** (FR-7): the `<label for="input-text">` stays but gets a new `.visually-hidden` class (clip pattern), so the accessible name and the existing `getByLabel("Paste JSON")` tests keep working. The textarea gets `placeholder="Paste JSON"`.
- **Full screen** (FR-9): `body.is-full .toolbar` already pins the toolbar; with the name inside it, nothing more is needed. `full-screen.js` measures the toolbar's bottom, which now includes the name row on phones.
- **Unchanged text** (FR-10): the `textarea`, `.editor`, `.line-numbers`, tree and graph font sizes are not touched.

## 2. Affected modules and files
The repo keeps its own structure; page code lives in `src/pages` (CODEMAP).
- `src/pages/index.html`: the name moves into the toolbar, the footer is added, the view switch moves into the result head, the label is visually hidden, and the placeholder is added.
- `src/pages/layout.css`: the title-bar rules are removed; new rules for the name in the bar, the footer, the fine-pointer sizes and the spacing.
- `src/pages/style.css`: body and card padding, `h2` margin, and the `.visually-hidden` helper class.
- `src/pages/graph.css`: graph controls follow the fine-pointer size (via the shared block in `layout.css`).
- `tests/browser/compact.spec.ts` (new). Existing tests are updated only where they pin the old layout: `name.spec.ts` (`.title-bar .intro`), and the 44-pixel checks in `look.spec.ts`, `aurora.spec.ts` and `full-screen.spec.ts`, which move to a touch context (`hasTouch: true`) because the 44-pixel rule now applies to touch screens (spec 012 FR-4).
- `ARCHITECTURE.md` and `CODEMAP.md`: no new files or folders, so the folder list stays; the wording "title bar" is updated if present.

## 3. Data model and migrations
None.

## 4. Interfaces and contracts
None. No script API changes; the element ids used by `main.js`, `full-screen.js` and the tests stay the same.

## 5. Failure modes and edge cases
- A hybrid laptop with touch and mouse reports `pointer: fine` and gets compact sizes; a touch-only device gets 44 px (spec §7 has no new messages).
- A window narrower than the one-row bar: the bar wraps (FR-2, spec 007 FR-5).
- A very narrow phone: the footer sentence truncates with an ellipsis rather than wrapping onto several rows or scrolling sideways (NFR-2).
- Short windows (under 700 px high): spec 007 FR-3's scroll fallback holds, with the footer at the end.

## 6. Test strategy
Playwright browser tests (the existing toolchain), with a desktop context for the fine pointer and `hasTouch: true` for the coarse pointer. They measure element boxes, computed font sizes and padding, the input box's top edge at 1440 × 900, the switch's parent row, the accessible name and placeholder, the footer contrast via `contrast.ts`, and sideways scroll at three widths. Code font sizes are compared with fixed expected values from today's CSS. The existing suites guard behaviour (FR-10, NFR-3). The overall look at 150% display scaling is checked by hand (spec §8).

## 7. Rollout and rollback
Ships with the next page deploy. To roll back, revert the commit; nothing is stored.
