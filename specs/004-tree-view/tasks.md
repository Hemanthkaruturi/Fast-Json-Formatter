---
id: 004-tree-view
spec: spec.md
spec_version: 1fcf50e41ff08660f1cfab189c4e39b307dcd81b8dd76fcdf61172e3c549a35a
plan: plan.md
created: 2026-12-04
---

# Tasks: Tree View

> One task = one reviewable change, ordered so the suite stays green after each.
> `[P]` marks tasks on disjoint files. Legend: `[ ]` not started · `[~]` in progress · `[x]` done.
> Mark a task `[x]` only after its "done when" is verified.
> "Done when" names the proof — the eval ids and the command that runs them — never the behaviour again (the spec owns that).

- [x] **T001** — Write the core tree tests first (rows for objects and lists, repeated keys, escaped keys, number text, empty containers, the 5 MB limit, invalid input). They go through the public `tree` function, so they fail until T002.
  - **Files:** `src/core/tests_tree.rs`, `src/core/lib.rs`
  - **Done when:** E1 to E9 are written and fail (`cargo test tree_`).
  - **Covers:** FR-2, FR-3, FR-4, FR-6, FR-9

- [x] **T002** — Add the `Rows` output mode and the row record to the scanner, and the `tree` function that refuses input over 5 MB before scanning. Text and minify output stay the same.
  - **Files:** `src/core/scanner.rs`, `src/core/tree.rs`, `src/core/lib.rs`
  - **Done when:** E1 to E9 pass (`cargo test tree_`); E1 to E11 of spec 003 and E1 to E4 of spec 002 still pass (`cargo test --workspace`).
  - **Covers:** FR-1, FR-2, FR-3, FR-4, FR-6, FR-9

- [x] **T003** — Add `tree_answer_for` and `tree_json` to the wiring, with the same refusal objects as `validate` and a `tree_not_shown` object for files over 5 MB. Write the wiring test first.
  - **Files:** `src/wiring/lib.rs`
  - **Done when:** E10 passes (`cargo test --workspace`).
  - **Covers:** FR-1, FR-9

- [x] **T004** — Write the browser tests for every page acceptance criterion (AC-1 to AC-11), including the 5 MB timing and the keyboard path. They fail until T005.
  - **Files:** `tests/browser/tree.spec.ts`
  - **Done when:** E11 to E21 are written and fail (`npx playwright test tree`).
  - **Covers:** FR-1, FR-2, FR-3, FR-4, FR-5, FR-6, FR-7, FR-8, FR-9, FR-10, NFR-1, NFR-2, NFR-3

- [x] **T005** — Add the Tree section to the page: the row list, opening and closing, the 80-character cut with its control, the repeat note, the keyboard handling, the 5 MB note, and the read-only rule. Draw only the open rows. Put the drawing code in its own file.
  - **Files:** `src/pages/index.html`, `src/pages/tree.js`, `src/pages/main.js`, `src/pages/style.css`
  - **Done when:** E11 to E21 pass (`npx playwright test tree`); `npx eslint src/pages tests/browser` and `npx prettier --check src/pages tests/browser` pass.
  - **Covers:** FR-1, FR-2, FR-3, FR-4, FR-5, FR-6, FR-7, FR-8, FR-9, FR-10, NFR-1, NFR-2, NFR-3
  - **Waiting on:** Hemanth Karuturi (confirms how it looks on the page, see T902)

- [x] **T006** — Add the native row-building timing for a 5 MB file to the perf test. It prints the time; it is a guide, not a gate.
  - **Files:** `tests/perf/large_input.rs`
  - **Done when:** E23 runs and prints the time (`cargo test --release --test perf tree_ -- --ignored --nocapture`).
  - **Covers:** NFR-1

- [x] **T007** — Update ARCHITECTURE.md (§4 tree call, performance line) and README.md (feature list, limits). Then run `groundwork.py confirm ARCHITECTURE.md`.
  - **Files:** `ARCHITECTURE.md`, `README.md`
  - **Done when:** `groundwork.py fresh` shows ARCHITECTURE.md as FRESH.
  - **Covers:** FR-10

## Verification
- [ ] **T900** — `groundwork.py verify` passes (format, lint, types, tests), and `groundwork.py check --strict` has no errors (every automated eval, E1 to E21, passes).
- [x] **T901** — every FR in the spec maps to at least one completed task
- [x] **T902** — the spec's manual test was run by hand (E22 to E24 recorded in evals.md)
  - **Waiting on:** Hemanth Karuturi (runs the manual test)
- [ ] **T903** — foundation docs (ARCHITECTURE/AGENTS/CONTRACTS/PROJECT) updated or explicitly unchanged; `groundwork.py fresh` is clean
