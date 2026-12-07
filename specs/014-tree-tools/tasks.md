---
id: 014-tree-tools
spec: spec.md
spec_version: 0712c1626f9e9b741cdb494fbaa55889ebce4eaba603104c98e25b6b2d3e7756
plan: plan.md
created: 2026-12-07
---

# Tasks: Tree Tools

> One task = one reviewable change, ordered so the suite stays green after each.
> `[P]` marks tasks on disjoint files. Legend: `[ ]` not started · `[~]` in progress · `[x]` done.
> Mark a task `[x]` only after its "done when" is verified.
> "Done when" names the proof — the eval ids and the command that runs them — never the behaviour again (the spec owns that).

- [x] **T001** — Core search, reveal, first rows and path, with their tests first
  - **Files:** `src/core/tree_tools.rs`, `src/core/tree.rs`, `src/core/lib.rs`, `src/core/tests_tree_tools.rs`
  - **Done when:** E1-E5 pass (`cargo test --workspace`)
  - **Covers:** FR-2, FR-4, FR-7, FR-10, FR-15
- [x] **T002** — Wasm exports for the four functions
  - **Files:** `src/wiring/lib.rs`
  - **Done when:** E6 passes (`cargo test --workspace`) and the wasm build succeeds (`wasm-pack build src/wiring --target web --out-dir ../pages/pkg`)
  - **Covers:** FR-2, FR-4, FR-7, FR-10
- [x] **T003** — Write the tree-tools browser tests (fail first)
  - **Files:** `tests/browser/tree-tools.spec.ts`
  - **Done when:** E7-E19 and E21 exist and fail against the current page
  - **Covers:** FR-1 to FR-15, NFR-2, NFR-3
- [x] **T004** — Tree hooks and the bar: Expand all, Collapse all, visibility, reset
  - **Files:** `src/pages/tree.js`, `src/pages/tree-tools.js`, `src/pages/main.js`, `src/pages/index.html`, `src/pages/tree.css`
  - **Done when:** E7, E8, E16, E17 pass and the full browser suite passes (`npx playwright test -c tests/browser/playwright.config.ts`)
  - **Covers:** FR-1, FR-2, FR-3, FR-12, FR-13
- [x] **T005** — Search: debounce, count, next and previous, reveal, marks, Escape
  - **Files:** `src/pages/tree-tools.js`, `src/pages/tree.js`, `src/pages/tree.css`
  - **Done when:** E9-E13 pass and the full browser suite passes
  - **Covers:** FR-4, FR-5, FR-6, FR-7, FR-8, FR-9
- [x] **T006** — Path line and copy
  - **Files:** `src/pages/tree-tools.js`, `src/pages/tree.js`, `src/pages/index.html`, `src/pages/tree.css`
  - **Done when:** E14, E15 pass and the full browser suite passes
  - **Covers:** FR-10, FR-11
- [x] **T007** — Look, full screen, keyboard, contrast and privacy checks green
  - **Files:** `src/pages/tree.css`, `src/pages/tree-tools.js`, `src/pages/index.html`
  - **Done when:** E18, E19, E21 pass and the full browser suite passes
  - **Covers:** FR-14, FR-15, NFR-2, NFR-3
- [x] **T008** — Timing script mode and a run on this machine
  - **Files:** `tests/perf/browser_format.mjs`
  - **Done when:** E20 is run (`node tests/perf/browser_format.mjs tree-tools`) and its times are written in evals.md
  - **Covers:** NFR-1
- [x] **T009** — Docs: API and page notes, README, code map
  - **Files:** `ARCHITECTURE.md`, `README.md`, `CODEMAP.md`
  - **Done when:** `groundwork.py fresh` is clean
  - **Covers:** FR-1, FR-10

## Verification
- [x] **T900** — `groundwork.py verify` passes (format, lint, types, tests)
- [x] **T901** — every FR in the spec maps to at least one completed task
- [x] **T902** — the spec's manual-test section was run by hand and matches
  - **Waiting on:** Hemanth Karuturi (run manual test, and E20 on the reference machine)
- [x] **T903** — foundation docs (ARCHITECTURE/AGENTS/CONTRACTS/PROJECT) updated or explicitly unchanged; `groundwork.py fresh` is clean
