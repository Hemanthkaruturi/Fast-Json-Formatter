---
id: 007-workspace-layout
spec: spec.md
spec_version: 434d2e54f4675e372d8f1009767ff180473a1932264492a66f34b2da0eab3d70
plan: plan.md
created: 2026-12-04
---

# Tasks: Workspace Layout

> One task = one reviewable change, ordered so the suite stays green after each.
> `[P]` marks tasks on disjoint files. Legend: `[ ]` not started · `[~]` in progress · `[x]` done.
> Mark a task `[x]` only after its "done when" is verified.
> "Done when" names the proof — the eval ids and the command that runs them — never the behaviour again (the spec owns that).

- [x] **T001** — Title bar, toolbar and full-window / phone sizing
  - **Files:** `src/pages/index.html`, `src/pages/layout.css`, `src/pages/style.css`, `tests/browser/workspace.spec.ts`, `tests/browser/look.spec.ts`, `tests/browser/a11y.spec.ts`
  - **Done when:** E1, E2, E3, E4, E5, E13 pass (`npx playwright test -c tests/browser/playwright.config.ts`)
  - **Covers:** FR-1, FR-2, FR-3, FR-4, FR-5, NFR-2

- [x] **T002** — Current action, busy mark and result heading
  - **Files:** `src/pages/feedback.js`, `src/pages/main.js`, `src/pages/style.css`, `src/pages/theme.css`, `src/pages/motion.css`, `tests/browser/workspace.spec.ts`
  - **Done when:** E6, E7, E9, E14 pass (`npx playwright test -c tests/browser/playwright.config.ts workspace`)
  - **Covers:** FR-6, FR-7, FR-9

- [x] **T003** — Press ripple
  - **Files:** `src/pages/feedback.js`, `src/pages/motion.css`, `tests/browser/workspace.spec.ts`
  - **Done when:** E8 passes (`npx playwright test -c tests/browser/playwright.config.ts workspace`)
  - **Covers:** FR-8

- [x] **T004** — Tree arrows, guide lines and type colours
  - **Files:** `src/pages/tree.js`, `src/pages/tree.css`, `src/pages/style.css`, `src/pages/theme.css`, `src/pages/motion.css`, `tests/browser/workspace.spec.ts`
  - **Done when:** E10, E12 pass (`npx playwright test -c tests/browser/playwright.config.ts workspace`)
  - **Covers:** FR-10, NFR-1

- [x] **T005** — Full regression and screenshots
  - **Files:** `tests/browser/workspace.spec.ts`
  - **Done when:** E11, E15 pass (`groundwork.py verify`); screenshots in `test-results/workspace/`
  - **Covers:** FR-11, NFR-3

- [x] **T006** — README, ARCHITECTURE and CODEMAP for the new layout and files
  - **Files:** `README.md`, `ARCHITECTURE.md`, `CODEMAP.md`
  - **Done when:** `groundwork.py check` shows no stale-doc warning for RFC-0007; `groundwork.py confirm ARCHITECTURE.md` run
  - **Covers:** FR-11

## Verification
- [x] **T900** — `groundwork.py verify` passes (format, lint, types, tests)
- [x] **T901** — every FR in the spec maps to at least one completed task
- [x] **T902** — the spec's manual-test section was run by hand and matches
  - **Waiting on:** Hemanth Karuturi (run manual test and review screenshots)
- [x] **T903** — foundation docs (ARCHITECTURE/AGENTS/CONTRACTS/PROJECT) updated or explicitly unchanged; `groundwork.py fresh` is clean
