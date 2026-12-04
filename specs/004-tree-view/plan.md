---
id: 004-tree-view
spec: spec.md
spec_version: 765b5bb09752014287670f63ba9c50c02fb0926681edcc58ce11035094537b69
created: 2026-12-04
---

# Plan: Tree View

<!-- HOW. Cite the spec's requirement ids (FR-n, NFR-n) for every decision. The spec owns what the
user sees; this file owns the mechanism. Never restate a requirement, an acceptance criterion or the
spec's failure behaviour: cite its id. The RFC owns the constitution check. -->

## 1. Approach
The validator's one-pass scanner (spec 001) already sees every key and value in order. A third output mode
for the scanner, `Rows`, records one row per value while it scans: its depth, its key, its type, its count
and the index where its subtree ends. No value tree is built. The page gets a flat list of rows and draws
only the rows that are open (FR-1, FR-2, FR-3). Opening a row adds its direct children to the drawn list.
Closing it removes them. Only one level is ever added at a time, so the work stays small even for large files.
Rows are built only for input the validator has already accepted (FR-1), so the tree adds no new error path.

## 2. Affected modules and files
Layout: web profile, code root `src/`. Roles follow features 001 to 003.
- `src/core/scanner.rs` — role core. Adds the `Rows` output mode and the `Row` record. Collects rows only in that mode.
  Text and minify modes are unchanged; their tests are the guard.
- `src/core/tree.rs` (new) — role core. `tree(bytes) -> Tree`. Refuses input over 5 MB before scanning (FR-9).
  Returns `Rows`, or the same refusals as the validator.
- `src/core/lib.rs` — role core. Declares `tree`, re-exports `Tree`, `Row`, `RowKind`, and the 5 MB constant.
- `src/core/tests_tree.rs` (new, test only) — core tests through `tree`.
- `src/wiring/lib.rs` — role wiring. Adds `tree_answer_for` (plain Rust, testable) and `tree_json(bytes)` (the JavaScript object).
- `src/pages/index.html` — role pages. Adds the Tree section below Minify: a message line and the list.
- `src/pages/tree.js` (new) — role pages. Draws the rows and handles the keyboard and the open and close actions (FR-2, FR-3, FR-5, FR-8).
  Imported by `main.js`. It has no data fetching; it only receives rows.
- `src/pages/main.js` — role pages. Calls `tree_json` when the user presses Show tree, and only for input the last check accepted (FR-1, FR-9; RFC-0005 §4). Clears the Tree section otherwise.
- `src/pages/style.css` — role pages. Indentation by depth, focus marker, contrast of the new rows (NFR-2).
- `tests/browser/tree.spec.ts` (new) — Playwright tests for AC-1 to AC-11.
- `ARCHITECTURE.md` (§4 tree call, performance line), `README.md` (feature list, limits) — doc updates (§7).
- `connectors/`, `config/` — not used.

## 3. Data model and migrations
None. Rows exist only while the page shows the tree. Nothing is stored (FR-10).

## 4. Interfaces and contracts
- Core, `pub enum Tree { Rows(Vec<Row>), Invalid { line, column, message }, Empty, TooLarge, NotShown }`.
  `NotShown` means input over 5 MB, which is not scanned for rows (FR-9).
- Core, `pub struct Row { depth: usize, key: Option<String>, repeated: bool, kind: RowKind, count: usize, text: String, end: usize }`.
  `key` is the key with escapes decoded; `None` for array items and the top value. `text` is the scalar's text exactly as written
  (FR-4); empty for containers. `count` is the number of items (array) or keys (object). `end` is the index of the first row after
  this row's subtree; for a scalar it is `index + 1`.
- Core, `pub enum RowKind { Object, Array, String, Number, Literal }`. `Literal` covers true, false and null.
- Wiring, `tree_json(bytes, parent)`: `parent` is absent for the top-level row, or the index of an open row for that row's
  direct children. For valid input, `kind` "tree", `ok` true and `rows`, an array of plain objects with the fields `index`,
  `depth`, `key` (string or null), `repeated`, `type` ("object", "array", "string", "number", "literal"), `count`, `text`, `end`.
  Refusals use the same objects as `validate`. A file over 5 MB gets `kind` "tree_not_shown".
  Change from the first plan (2026-12-04): building every row in JavaScript took 7.4 s for a 4.6 MB file, so the page
  asks for the top row first and the children of each row when it is opened. Each call re-scans the input in the core
  (about 0.1 s for 5 MB natively).
- Page: draws `rows`. The list is one flat list of rows in document order, each with its depth. Keys and types are shown as written.
- Download, speed and memory: nothing new. The tree is not a download.

## 5. Failure modes and edge cases
- Input over 5 MB: refused before scanning (FR-9). The page shows the note from spec §7.
- Input the validator refuses: the tree is not built; the page shows the validator's answer as today (FR-9).
- A key that repeats in one object: `repeated` is set on the later entries, which is what the validator reports (FR-6).
- A string containing escapes: `text` keeps the escapes as written; a key's `key` has them decoded, the same as the validator.
- Very many rows: only open rows are drawn, so a closed top level costs one row. Opening a very large list draws its children
  in one batch; the speed check in §6 covers this.
- Long text: the page cuts the displayed text at 80 characters; the full `text` stays in memory (FR-5).

## 6. Test strategy
- Core unit tests (`cargo test tree_`, `tests_tree.rs`): rows for a small object (depths, kinds, counts, `end` indexes); key escapes
  decoded; number text kept (`1.0`); empty containers have count 0; a repeated key is marked; a top-level scalar is one row;
  input over 5 MB gives `NotShown` without scanning; invalid input gives the validator's line and column.
- Formatter and minify guard: the existing tests must still pass after the scanner change (`cargo test --workspace`).
- Wiring tests (`cargo test --workspace`): `tree_answer_for` for valid, invalid, empty and not-shown inputs.
- Browser tests (Playwright, `tests/browser/tree.spec.ts`): AC-1 to AC-11, including a 5 MB file timed to the top level (NFR-1),
  the keyboard path (AC-8), and the network check (AC-9).
- Native speed (`cargo test --release --test perf tree_ -- --ignored --nocapture`): row building for a 5 MB file, to see
  where the time goes. Not a pass or fail gate; the gate is the browser timing (NFR-1).
- Cannot be automated fully: how the tree looks, and whether the focus marker is clear. Checked by hand (spec §8 step 8).

## 7. Rollout and rollback
- Rollout: the same pipeline as features 001 to 003 (GitHub Actions to GitHub Pages) after all gates pass. The workflow needs no change.
- Rollback: redeploy the previous commit. No data to migrate.
- Risk, decided in advance: if the browser time misses the 2-second target for 5 MB (NFR-1), the response goes back to the user as a
  decision, as for the formatter (ADR-0001). The spec is not changed quietly.
- Doc updates after approval: ARCHITECTURE.md §4 (the tree call) and the performance line; README.md (feature list and limits).
  Run `groundwork.py confirm ARCHITECTURE.md` after the change.
