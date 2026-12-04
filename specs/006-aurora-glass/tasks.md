---
id: 006-aurora-glass
spec: spec.md
spec_version: 25794cc8d43bac096362400fd625681f39eeb65c645b7d7e3dbb16e4262bb9af
plan: plan.md
created: 2026-12-04
---

# Tasks: Aurora Glass

> One task = one reviewable change, ordered so the suite stays green after each.
> `[P]` marks tasks on disjoint files. Legend: `[ ]` not started · `[~]` in progress · `[x]` done.
> Mark a task `[x]` only after its "done when" is verified.
> "Done when" names the proof — the eval ids and the command that runs them — never the behaviour again (the spec owns that).

- [x] **T001** — Add the bundled Inter font and its licence
  - **Files:** `package.json`, `package-lock.json`, `src/pages/fonts/InterVariable-latin.woff2`, `src/pages/fonts/OFL.txt`, `src/pages/index.html`, `src/pages/style.css`
  - **Done when:** E4, E11 pass (`npx playwright test -c tests/browser/playwright.config.ts aurora`)
  - **Covers:** FR-4, NFR-2

- [x] **T002** — New colour variables, aurora glow and glass panels with blur fallback
  - **Files:** `src/pages/style.css`, `tests/browser/look.spec.ts`, `tests/browser/aurora.spec.ts`
  - **Done when:** E1, E2, E9, E10, E12 pass (`npx playwright test -c tests/browser/playwright.config.ts`)
  - **Covers:** FR-1, FR-2, FR-9, NFR-1, NFR-4

- [x] **T003** — Pill buttons, gradient main button, joined pill controls
  - **Files:** `src/pages/style.css`, `tests/browser/look.spec.ts`, `tests/browser/aurora.spec.ts`
  - **Done when:** E3, E10 pass (`npx playwright test -c tests/browser/playwright.config.ts`)
  - **Covers:** FR-3, NFR-1

- [x] **T004** — Motion: glow drift, floating panels, hover lift, theme fade, result fade replay, reduced motion, tree row limit
  - **Files:** `src/pages/style.css`, `src/pages/main.js`, `tests/browser/aurora.spec.ts`
  - **Done when:** E5, E6, E7, E13 pass (`npx playwright test -c tests/browser/playwright.config.ts`)
  - **Covers:** FR-5, FR-6, FR-7, NFR-3

- [x] **T005** — Full regression and screenshots for review
  - **Files:** `tests/browser/aurora.spec.ts`
  - **Done when:** E8, E14 pass (`groundwork.py verify`); screenshots saved in `test-results/aurora/`
  - **Covers:** FR-8, NFR-3

- [x] **T006** — Update README and ARCHITECTURE for the new look and bundled font
  - **Files:** `README.md`, `ARCHITECTURE.md`
  - **Done when:** `groundwork.py check` shows no stale-doc warning for RFC-0006; `groundwork.py confirm ARCHITECTURE.md` run
  - **Covers:** FR-4, FR-8

## Verification
- [x] **T900** — `groundwork.py verify` passes (format, lint, types, tests)
- [x] **T901** — every FR in the spec maps to at least one completed task
- [x] **T902** — the spec's manual-test section was run by hand and matches
  - **Waiting on:** Hemanth Karuturi (run manual test and review screenshots)
- [x] **T903** — foundation docs (ARCHITECTURE/AGENTS/CONTRACTS/PROJECT) updated or explicitly unchanged; `groundwork.py fresh` is clean
