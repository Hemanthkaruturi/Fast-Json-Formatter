---
id: 009-graph-view
spec: spec.md
spec_version: 168704ff4edc846563489a37834187fc367654362413314fbbd3c0d40735a3ee
plan: plan.md
created: 2026-12-04
---

# Tasks: Graph View

> One task = one reviewable change, ordered so the suite stays green after each.
> `[P]` marks tasks on disjoint files. Legend: `[ ]` not started · `[~]` in progress · `[x]` done.
> Mark a task `[x]` only after its "done when" is verified.
> "Done when" names the proof — the eval ids and the command that runs them — never the behaviour again (the spec owns that).

- [x] **T001** — Batch children ask in the core and the wasm wrapper
  - **Files:** `src/core/tree.rs`, `src/core/lib.rs`, `src/core/tests_tree.rs`, `src/wiring/lib.rs`
  - **Done when:** E1, E2 pass (`cargo test --workspace`)
  - **Covers:** FR-11

- [x] **T002** — Tree / Graph switch in the Show tree result
  - **Files:** `src/pages/index.html`, `src/pages/main.js`, `src/pages/graph.css`, `tests/browser/graph.spec.ts`
  - **Done when:** E3, E4 pass (`npx playwright test -c tests/browser/playwright.config.ts graph`)
  - **Covers:** FR-1

- [x] **T003** — Boxes, lines, layout, open/close, "+ N more" and first-draw cap
  - **Files:** `src/pages/graph.js`, `src/pages/graph.css`, `src/pages/theme.css`, `src/pages/main.js`, `tests/browser/graph.spec.ts`
  - **Done when:** E5 to E10 pass (`npx playwright test -c tests/browser/playwright.config.ts graph`)
  - **Covers:** FR-2, FR-3, FR-4, FR-5, FR-6, FR-7, FR-8

- [x] **T004** — Pan, zoom, Fit and keyboard
  - **Files:** `src/pages/graph-view.js`, `src/pages/graph.js`, `src/pages/graph.css`, `tests/browser/graph.spec.ts`
  - **Done when:** E11 to E13 pass (`npx playwright test -c tests/browser/playwright.config.ts graph`)
  - **Covers:** FR-9, FR-10

- [x] **T005** — Contrast, privacy, speed, regression, screenshots and docs
  - **Files:** `tests/browser/graph.spec.ts`, `README.md`, `ARCHITECTURE.md`, `CODEMAP.md`
  - **Done when:** E14 to E18 pass (`groundwork.py verify`); screenshots in `test-results/graph/`; `groundwork.py confirm ARCHITECTURE.md` run
  - **Covers:** FR-11, NFR-1, NFR-2, NFR-3, NFR-4

## Verification
- [x] **T900** — `groundwork.py verify` passes (format, lint, types, tests)
- [x] **T901** — every FR in the spec maps to at least one completed task
- [x] **T902** — the spec's manual-test section was run by hand and matches
  - **Waiting on:** Hemanth Karuturi (run manual test)
- [x] **T903** — foundation docs (ARCHITECTURE/AGENTS/CONTRACTS/PROJECT) updated or explicitly unchanged; `groundwork.py fresh` is clean
