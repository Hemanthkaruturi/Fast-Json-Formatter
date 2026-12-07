---
id: 008-material-theme
spec: spec.md
spec_version: 6b2e43ece46732a1d9a5bb09898890959cc36ad1c756b9bd0444264159ced6b2
plan: plan.md
created: 2026-12-04
---

# Tasks: Material Theme

> One task = one reviewable change, ordered so the suite stays green after each.
> `[P]` marks tasks on disjoint files. Legend: `[ ]` not started · `[~]` in progress · `[x]` done.
> Mark a task `[x]` only after its "done when" is verified.
> "Done when" names the proof — the eval ids and the command that runs them — never the behaviour again (the spec owns that).

- [x] **T001** — Swap Inter for bundled Roboto
  - **Files:** `package.json`, `package-lock.json`, `src/pages/fonts/`, `src/pages/index.html`, `src/pages/style.css`
  - **Done when:** E2 passes (`npx playwright test -c tests/browser/playwright.config.ts material`)
  - **Covers:** FR-2, NFR-2

- [x] **T002** — Material colour tokens, surfaces, borders; remove glow, glass and floating
  - **Files:** `src/pages/theme.css`, `src/pages/style.css`, `src/pages/layout.css`, `src/pages/motion.css`, `tests/browser/aurora.spec.ts`, `tests/browser/look.spec.ts`, `tests/browser/workspace.spec.ts`, `tests/browser/material.spec.ts`
  - **Done when:** E1, E8, E10 pass (`npx playwright test -c tests/browser/playwright.config.ts`)
  - **Covers:** FR-1, FR-9, FR-11, NFR-1

- [x] **T003** — Filled, tonal and outlined buttons with icons; segmented buttons; file button in the input panel
  - **Files:** `src/pages/index.html`, `src/pages/style.css`, `src/pages/layout.css`, `tests/browser/material.spec.ts`, `tests/browser/workspace.spec.ts`
  - **Done when:** E3, E4, E9 pass (`npx playwright test -c tests/browser/playwright.config.ts`)
  - **Covers:** FR-3, FR-4, FR-10

- [x] **T004** — State layers, elevation and ripple on every control
  - **Files:** `src/pages/style.css`, `src/pages/motion.css`, `src/pages/feedback.js`, `tests/browser/material.spec.ts`
  - **Done when:** E5, E6 pass (`npx playwright test -c tests/browser/playwright.config.ts material`)
  - **Covers:** FR-5, FR-6, FR-7

- [x] **T005** — Snackbar
  - **Files:** `src/pages/index.html`, `src/pages/feedback.js`, `src/pages/style.css`, `src/pages/motion.css`, `tests/browser/material.spec.ts`
  - **Done when:** E7, E12 pass (`npx playwright test -c tests/browser/playwright.config.ts material`)
  - **Covers:** FR-8

- [x] **T006** — Regression, screenshots and docs
  - **Files:** `tests/browser/material.spec.ts`, `README.md`, `ARCHITECTURE.md`, `CODEMAP.md`
  - **Done when:** E11, E13 pass (`groundwork.py verify`); screenshots in `test-results/material/`; `groundwork.py confirm ARCHITECTURE.md` run
  - **Covers:** FR-12, NFR-3, NFR-4

- [x] **T007** — Shadow-only cards and toolbar; single 2 px current-action ring (spec Changes, manual-test finding)
  - **Files:** `src/pages/style.css`, `src/pages/layout.css`, `tests/browser/material.spec.ts`
  - **Done when:** E1, E10 pass (`npx playwright test -c tests/browser/playwright.config.ts material`); screenshots refreshed
  - **Covers:** FR-1, FR-4, FR-11

## Verification
- [x] **T900** — `groundwork.py verify` passes (format, lint, types, tests)
- [x] **T901** — every FR in the spec maps to at least one completed task
- [x] **T902** — the spec's manual-test section was run by hand and matches
  - **Waiting on:** Hemanth Karuturi (run manual test and review screenshots)
- [x] **T903** — foundation docs (ARCHITECTURE/AGENTS/CONTRACTS/PROJECT) updated or explicitly unchanged; `groundwork.py fresh` is clean
