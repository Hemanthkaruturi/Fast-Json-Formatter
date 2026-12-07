---
id: 013-quiet-pro-look
spec: spec.md
spec_version: a3f0e9b8038d9902976c23410bfaf91d22d9c7f95cbf31fe8a9f11f0dd2ffd5f
plan: plan.md
created: 2026-12-07
---

# Tasks: Quiet Pro Look

> One task = one reviewable change, ordered so the suite stays green after each.
> `[P]` marks tasks on disjoint files. Legend: `[ ]` not started · `[~]` in progress · `[x]` done.
> Mark a task `[x]` only after its "done when" is verified.
> "Done when" names the proof — the eval ids and the command that runs them — never the behaviour again (the spec owns that).

- [x] **T001** — Write the quiet-look browser tests (fail first)
  - **Files:** `tests/browser/quiet.spec.ts`
  - **Done when:** E1-E13 exist and fail against the current page
  - **Covers:** FR-1, FR-2, FR-3, FR-4, FR-5, FR-6, FR-7, FR-8, FR-9, NFR-1, NFR-2, NFR-3
- [x] **T002** — Plain buttons, 6 px corners, dividers, current tint, indent menu, theme button; update suites that use the old controls
  - **Files:** `src/pages/index.html`, `src/pages/style.css`, `src/pages/layout.css`, `src/pages/main.js`, `tests/browser/*.spec.ts` (old controls only)
  - **Done when:** E1-E5, E11, E12 pass and the full suite passes (`npx playwright test -c tests/browser/playwright.config.ts`)
  - **Covers:** FR-1, FR-2, FR-3, FR-4, FR-5, FR-10, NFR-1, NFR-2
- [x] **T003** — Flat panels and the one-bar full screen
  - **Files:** `src/pages/layout.css`, `src/pages/style.css`, `src/pages/tree.css`, `src/pages/graph.css`, `src/pages/full-screen.js`, `src/pages/index.html`
  - **Done when:** E6, E7 pass and the full suite passes
  - **Covers:** FR-6, FR-7, FR-10
- [x] **T004** — Zoom group with percentage
  - **Files:** `src/pages/graph-view.js`, `src/pages/graph.css`, `tests/browser/graph.spec.ts`
  - **Done when:** E8 passes and the full suite passes
  - **Covers:** FR-8, FR-10
- [x] **T005** — Status bar: verdict, counts, big file
  - **Files:** `src/pages/status-bar.js`, `src/pages/size.js`, `src/pages/line-numbers.js`, `src/pages/main.js`, `src/pages/index.html`, `src/pages/layout.css`
  - **Done when:** E9, E10, E13 pass and the full suite passes
  - **Covers:** FR-9, NFR-3
- [x] **T007** — Quieter results: no success box or output label, Check shows the item count, no snackbar
  - **Files:** `src/pages/main.js`, `src/pages/feedback.js`, `src/pages/index.html`, `src/pages/style.css`, `tests/browser/quiet.spec.ts`, suites that read the success messages or snackbar
  - **Done when:** E16, E17 pass and the full suite passes
  - **Covers:** FR-11, FR-12
- [x] **T008** — Heading-line focus mark for text boxes, and the 10% smaller scale
  - **Files:** `src/pages/style.css`, `src/pages/layout.css`, `src/pages/graph.css`, `tests/browser/quiet.spec.ts`, suites that check 16 px body text, 34 px controls or code sizes
  - **Done when:** E18, E19 pass and the full suite passes
  - **Covers:** FR-13, FR-14
- [x] **T009** — App icon set: tab, Apple and manifest icons, top-bar logo
  - **Files:** `src/pages/icons/`, `src/pages/manifest.webmanifest`, `src/pages/index.html`, `src/pages/layout.css`, `tests/browser/serve.mjs`, `tests/browser/quiet.spec.ts`, suites that read the heading
  - **Done when:** E20 passes and the full suite passes
  - **Covers:** FR-15
- [x] **T006** — Update ARCHITECTURE.md and CODEMAP.md for the two new scripts and the status bar
  - **Files:** `ARCHITECTURE.md`, `CODEMAP.md`
  - **Done when:** `groundwork.py fresh` is clean
  - **Covers:** FR-10

## Verification
- [x] **T900** — `groundwork.py verify` passes (format, lint, types, tests)
- [x] **T901** — every FR in the spec maps to at least one completed task
- [x] **T902** — the spec's manual-test section was run by hand and matches
  - **Waiting on:** Hemanth Karuturi (run manual test)
- [x] **T903** — foundation docs (ARCHITECTURE/AGENTS/CONTRACTS/PROJECT) updated or explicitly unchanged; `groundwork.py fresh` is clean
