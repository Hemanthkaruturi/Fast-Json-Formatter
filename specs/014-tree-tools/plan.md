---
id: 014-tree-tools
spec: spec.md
spec_version: 0712c1626f9e9b741cdb494fbaa55889ebce4eaba603104c98e25b6b2d3e7756
created: 2026-12-07
---

# Plan: Tree Tools

## 1. Approach
The core does all whole-document work, using the scan the tree already uses (`tree.rs`'s `scan`, one pass per call,
about 15 ms per 1.6 MB, RFC-0010 §7). Four new core functions: search, reveal, first rows and path. Each runs once per user
action, never per key press (FR-5). The page draws only what the core returns, so it never builds all rows (NFR-1).

- **Search (FR-4):** walk all rows; a row matches when its decoded key or its scalar text, both lower-cased
  (`str::to_lowercase`), contains the lower-cased query as plain text (`str::contains`, no pattern syntax). Containers
  match on key only. Returns matching row indexes in document order; the count is their number (FR-6).
- **Reveal (FR-7):** for one row index, its ancestor indexes from the top (found by `end`: an ancestor is a row with
  `index < target < end`) and the direct children of each ancestor, from the same scan as `tree_parts`. The page opens
  only the ancestors not yet open, inserting the given children, so going to a match costs one scan. The page shows
  "n of m" first and opens the way on the next frame, so a big list does not hold back the count (NFR-1); only the
  latest request is opened. The match becomes the active row without taking focus (FR-7).
- **First rows (FR-2):** the first 5,000 rows in document order and whether more exist. The page draws them as one
  list; every container whose first child (`index + 1`) is among them is marked open, others closed.
- **Path (FR-10):** for one row index, ancestors as above; each step is `.key` when the key matches
  `[A-Za-z_][A-Za-z0-9_]*`, otherwise `['key']` with `'` and `\` escaped; an array item's step is `[n]`, where n
  counts the earlier siblings, which are found by following `end` from the parent's first child. Path text is
  business logic, so it lives in the core and is tested there.
- **Page:** a new `tree-tools.js` owns the bar: debounced search (300 ms, 2+ characters, FR-5), the "n of m" state and
  wrap-round (FR-6), marks (FR-8), Escape and clear (FR-9), Expand all and Collapse all (FR-2, FR-3), the path line and
  copy (FR-10, FR-11), and reset (FR-12). `tree.js` gains small hooks; its existing behaviour stays (FR-13).
- **Marks (FR-8):** the page keeps the match indexes in a `Set`. Each time rows are inserted (draw, open, reveal,
  expand) `tree.js` calls an `onRows(items)` hook; for rows in the set, the tools wrap the matching text inside the key
  and value spans in `<mark>` elements made with `textContent` only (FR-15). The current match gets class `current` plus
  an outline, so it differs by more than colour (NFR-2). A cut value (spec 004 FR-5) marks only what is shown.
- **Copy (FR-11):** `navigator.clipboard.writeText`. On rejection the code selects the path text with a `Range` and
  shows "Copy failed"; the rejection is handled there, not swallowed. A `aria-live="polite"` status element carries the
  count and the copy result (NFR-2).
- **Look (FR-14):** the bar reuses the plain button, icon and size classes from `style.css` and `layout.css` (spec
  013); only bar layout, marks, the note and the path line are new CSS, in `tree.css`, with colours from `theme.css`
  tokens. In full screen the bar is part of the panel content, so it stays above the tree with no extra code.

## 2. Affected modules and files
- `src/core/tree_tools.rs` (core, new): search, reveal, first rows and path. Pure; no I/O.
- `src/core/tree.rs` (core): `scan` and `child_indexes` become `pub(crate)` so `tree_tools.rs` reuses them.
- `src/core/lib.rs` (core): declares the module and re-exports the four functions.
- `src/core/tests_tree_tools.rs` (core tests, new).
- `src/wiring/lib.rs` (wiring): four exports in the existing style, refusals through `set_no_tree`.
- `src/pages/tree-tools.js` (pages, new): the bar.
- `src/pages/tree.js` (pages): `drawTree` takes hooks `{ onRows, onChoose }`; exports `revealRows`, `drawFirstRows`,
  `collapseAll`; `onChoose` fires on click and on focus moves (FR-10).
- `src/pages/main.js` (pages): wires the tools to Show tree (reset, FR-12) and to the Tree / Graph switch (FR-1).
- `src/pages/index.html` (pages): bar, note, path line and live region above `#tree-view`.
- `src/pages/tree.css` (pages): bar, marks, note, path line.
- `tests/browser/tree-tools.spec.ts` (tests, new); `tests/perf/browser_format.mjs` gains a `tree-tools` mode.
- Docs: `ARCHITECTURE.md` (API and page notes), `README.md` (tree tools), `CODEMAP.md` Holds (new page file).

## 3. Data model and migrations
None. Matches and the chosen path live only in page memory until the next Show tree (FR-12, FR-15).

## 4. Interfaces and contracts
All take the input bytes; refusals are the same objects as `tree_json` (one repo, so the API lives in ARCHITECTURE.md).
- `tree_search_json(bytes, query)` → `{ kind: "tree", ok: true, matches: Uint32Array }`.
- `tree_reveal_json(bytes, index)` → `{ kind: "tree", ok: true, ancestors: number[], parts: Row[][] }`.
- `tree_first_json(bytes, limit)` → `{ kind: "tree", ok: true, rows: Row[], more: boolean }`; the page passes 5,000.
- `tree_path_json(bytes, index)` → `{ kind: "tree", ok: true, path: string }`.
Core: `tree_search(&[u8], &str)`, `tree_reveal(&[u8], usize)`, `tree_first(&[u8], usize)`, `tree_path(&[u8], usize)`,
each `Result<_, Tree>`. An unknown index gives empty ancestors and `$`.

## 5. Failure modes and edge cases
User-visible outcomes are spec §7.
- Refusal from the core (the input changed between Show tree and a tool use is not possible, since tools read the bytes
  kept at Show tree): treated as a failed search; the code clears marks and shows the plain message.
- A wasm call throws: caught at the tools' entry point, message shown, tree left as is; never retried.
- Typing during a search: the debounce timer restarts; a scan in progress finishes first (calls are synchronous).
- Query under 2 characters, or only whitespace counting toward 2: no call, marks cleared (FR-5).
- Clipboard API missing or refused: the selection fallback (FR-11).
- Very many matches: only indexes cross to the page; only rows on screen are marked.

## 6. Test strategy
- Rust unit tests through the public core functions (`cargo test`): search rules, reveal, first rows, path forms and
  escapes, refusals.
- Wiring tests in `src/wiring/lib.rs` for the answer shapes, as the existing E10 tests do.
- Playwright (`tree-tools.spec.ts`): bar, search flow, keys, marks, expand and collapse, path, copy (clipboard
  permission granted and denied), reset, graph switch, full screen, sizes, contrast (`contrast.ts`), privacy (no
  requests, no storage, no console), reduced motion as the other suites.
- Timing (NFR-1): `node tests/perf/browser_format.mjs tree-tools` on a generated 5 MB input, run by hand on the
  reference machine; CI only checks behaviour.
- Not automated: screen reader announcements are checked by `aria-live` attributes only; listening is by hand.

## 7. Rollout and rollback
Ships with the next push to main (GitHub Pages workflow). Rollback: redeploy the previous good commit. No data to
migrate.
