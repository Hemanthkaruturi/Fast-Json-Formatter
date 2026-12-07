---
id: 009-graph-view
spec: spec.md
spec_version: 718acc669dd20844418e3a2f023f3d5578f5e765c21027a7c0bd55caaaa86df9
created: 2026-12-04
---

# Plan: Graph View

## 1. Approach
- **Data (FR-11):** the graph uses the tree rows the core already makes (spec 004). A new core function returns the direct children of several rows in one scan, so the page asks once per level, not once per box (RFC-0009 §6, Changes). The page keeps each box's children in memory while the graph lives, so "+ N more" and re-opening need no new ask (FR-6, NFR-1).
- **Switch (FR-1):** `main.js` adds a segmented Tree / Graph control (the spec 008 segmented style) above `#tree-view`, shown only after a tree is drawn, reset to Tree on every Show tree. The graph is built the first time Graph is chosen and kept until the next Show tree; switching only hides one view.
- **Layout (FR-2, FR-7):** a simple left-to-right tidy layout in `graph.js`: each box's x is its depth × (box width + gap); y is placed by walking the open boxes in document order, giving each box the height of its own lines or of its open children's stack, whichever is taller, centred on its children. Boxes have a fixed width (18 rem) and a measured height; lines are 24 px. Re-layout runs after every open, close or "+ N more"; with at most a few hundred boxes it is cheap.
- **Drawing (FR-3, FR-4, FR-8):** boxes are absolutely placed HTML elements (text stays selectable and uses `textContent` only, as in `tree.js`). Lines are one SVG layer of cubic Bézier paths from each dot to its child's left edge. Both sit in one "world" element moved and scaled by a CSS `transform` (FR-9).
- **First draw (FR-7):** breadth-first over levels 0 to 2: one batch ask for each level's container children, stopping once 100 boxes are placed.
- **Pan and zoom (FR-9, FR-10):** pointer events with pointer capture on the viewport background drive the translate; Ctrl+wheel zooms around the pointer; buttons and keys step ×1.25 within 25–200%. Fit computes the drawn bounds. Focusing a dot or "more" line outside the viewport pans it into view. `touch-action: none` on the viewport lets a finger drag (RFC-0009 §9: no pinch).
- **Look (FR-8, NFR-2):** new tokens `--graph-object`, `--on-graph-object`, `--graph-array`, `--on-graph-array` in `theme.css` per theme; the rest reuses `--field`, `--md-outline` and tree colour tokens. Dots are 10 px circles in `--md-primary` (open: filled; closed: ring).

## 2. Affected modules and files
This repo keeps its own structure (CODEMAP.md).
- `src/core/tree.rs` (core): `tree_parts(bytes, parents)`, one scan, children per parent; same refusals as `tree_part`. Unit tests in `src/core/tests_tree.rs`.
- `src/wiring/lib.rs` (wasm wrapper): `tree_children_json(bytes, parents: Vec<u32>)` returning `{kind, ok, parts: [[row…]…]}`, reusing `row_object` and the refusal objects.
- `src/pages/graph.js` (new, page): build, layout, open/close, "+ N more", keyboard. `src/pages/graph-view.js` (new, page): viewport pan, zoom, Fit, keep-in-view; split to keep files under 400 lines.
- `src/pages/graph.css` (new, page): boxes, headers, dots, lines, viewport, zoom buttons (one bottom-right group with the zoom percentage since spec 013 FR-8).
- `src/pages/index.html`, `src/pages/main.js`: the switch and the graph container; wire `drawGraph`.
- `src/pages/theme.css`: the graph tokens. `src/pages/motion.css`: none needed (no new motion).
- Tests: `tests/browser/graph.spec.ts` (new).

## 3. Data model and migrations
None. In memory only: per box `{row, children, shown, open}`; dropped on the next Show tree (FR-11).

## 4. Interfaces and contracts
- Core: `pub fn tree_parts(bytes: &[u8], parents: &[usize]) -> Result<Vec<Vec<Row>>, Tree>`; `Err` holds the same no-tree answer as `tree_part` (reuses `Tree`, no new type).
- Wasm: `tree_children_json(bytes: &[u8], parents: Vec<u32>) -> {kind: "tree", ok: true, parts}`.
- Page: `drawGraph(container, topRow, loadChildren(parents) -> rows[][])` in `graph.js`, matching `drawTree`'s style. No CONTRACTS/ change (internal).

## 5. Failure modes and edge cases
- A batch ask that answers a refusal: the affected boxes show the message (spec §7); others stay.
- Unknown parent index (stale): an empty child list, as `tree_part` does.
- Top value simple, empty object or list, repeated keys: rendered per FR-3.
- Very small panel: buttons are fixed in the viewport corner; Fit clamps at 25% (spec §7).

## 6. Test strategy
- Rust: unit tests for `tree_parts` (several parents, order, unknown parent, refusals, over 5 MB) via `cargo test`.
- Browser (Playwright, reduced motion): switch, structure, open/close, "+ N more", first-draw cap, colours and contrast, pan/zoom/Fit, keyboard, no network/storage/console, timing on the sample file, screenshots into `test-results/graph/`.
- Not automated: timing on the reference machine and the look judged by a person (manual test, spec §8).

## 7. Rollout and rollback
Ships with the page on push to `main` (GitHub Pages). Rollback: revert the commit; the tree view is untouched, so removing the switch restores today's page.
