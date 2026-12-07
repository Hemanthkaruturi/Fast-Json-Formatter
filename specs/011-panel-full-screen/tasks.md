---
id: 011-panel-full-screen
spec: spec.md
spec_version: c798ce35da737c1edf4bdce680638b9f0d693c4bc73bc4b6831dd8d7607fc7c8
plan: plan.md
created: 2026-12-07
---

# Tasks: Panel Full Screen

> One task = one reviewable change, ordered so the suite stays green after each.
> `[P]` marks tasks on disjoint files. Legend: `[ ]` not started · `[~]` in progress · `[x]` done.
> Mark a task `[x]` only after its "done when" is verified.
> "Done when" names the proof — the eval ids and the command that runs them — never the behaviour again (the spec owns that).

- [x] **T001** — Write the line-number browser tests (fail first)
  - **Files:** `tests/browser/line-numbers.spec.ts`
  - **Done when:** E10-E15, E19 exist and fail against the current page
  - **Covers:** FR-8, FR-9, FR-10, NFR-1
- [x] **T002** — Add the gutter, no-wrap input with the giant-line wrap, and line counting; route file loads through it
  - **Files:** `src/pages/line-numbers.js`, `src/pages/main.js`, `src/pages/index.html`, `src/pages/layout.css`, `src/pages/style.css`
  - **Done when:** E10-E15, E19, E20 pass (`npx playwright test -c tests/browser/playwright.config.ts line-numbers tree`)
  - **Covers:** FR-8, FR-9, FR-10, NFR-1
- [x] **T003** — Write the full-screen browser tests (fail first)
  - **Files:** `tests/browser/full-screen.spec.ts`
  - **Done when:** E1-E9 exist and fail against the current page
  - **Covers:** FR-1, FR-2, FR-3, FR-4, FR-5, FR-6, FR-7, NFR-3
- [x] **T004** — Add the full-screen buttons, layout, animation, Esc and focus
  - **Files:** `src/pages/full-screen.js`, `src/pages/main.js`, `src/pages/index.html`, `src/pages/layout.css`, `src/pages/style.css`
  - **Done when:** E1-E9 pass (`npx playwright test -c tests/browser/playwright.config.ts full-screen`)
  - **Covers:** FR-1, FR-2, FR-3, FR-4, FR-5, FR-6, FR-7, NFR-3
- [x] **T005** — Update CODEMAP.md and ARCHITECTURE.md for the two new scripts
  - **Files:** `CODEMAP.md`, `ARCHITECTURE.md`
  - **Done when:** `groundwork.py fresh` is clean
  - **Covers:** FR-11

## Verification
- [x] **T900** — `groundwork.py verify` passes (format, lint, types, tests); E16 holds
- [x] **T901** — every FR in the spec maps to at least one completed task
- [ ] **T902** — the spec's manual-test section was run by hand and matches
  - **Waiting on:** Hemanth Karuturi (run manual test)
- [x] **T903** — foundation docs (ARCHITECTURE/AGENTS/CONTRACTS/PROJECT) updated or explicitly unchanged; `groundwork.py fresh` is clean
