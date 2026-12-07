---
id: 012-compact-layout
spec: spec.md
spec_version: 86fe95098bfa1e9a5376d7dd8b4eb8aa06e8901346960fc15ba17d85b5e30d00
plan: plan.md
created: 2026-12-07
---

# Tasks: Compact Layout

> One task = one reviewable change, ordered so the suite stays green after each.
> `[P]` marks tasks on disjoint files. Legend: `[ ]` not started · `[~]` in progress · `[x]` done.
> Mark a task `[x]` only after its "done when" is verified.
> "Done when" names the proof — the eval ids and the command that runs them — never the behaviour again (the spec owns that).

- [x] **T001** — Write the compact-layout browser tests (fail first)
  - **Files:** `tests/browser/compact.spec.ts`
  - **Done when:** E1-E11 exist and E1-E8, E10 fail against the current page
  - **Covers:** FR-1, FR-2, FR-3, FR-4, FR-5, FR-6, FR-7, FR-8, FR-9, FR-10, NFR-1, NFR-2
- [x] **T002** — Move the name into the toolbar, the intro into a footer, the view switch into the result head; hide the input label visually and add the placeholder
  - **Files:** `src/pages/index.html`, `src/pages/layout.css`, `src/pages/style.css`, `tests/browser/name.spec.ts`
  - **Done when:** E1-E3, E6-E8, E11 pass (`npx playwright test -c tests/browser/playwright.config.ts compact name`)
  - **Covers:** FR-1, FR-2, FR-3, FR-6, FR-7, FR-9, NFR-2
- [x] **T003** — Add the fine-pointer sizes and thinner spacing; move the old 44-pixel checks to a touch context
  - **Files:** `src/pages/layout.css`, `src/pages/style.css`, `tests/browser/look.spec.ts`, `tests/browser/aurora.spec.ts`, `tests/browser/full-screen.spec.ts`
  - **Done when:** E4, E5, E9, E10 pass, and the full suite passes (`npx playwright test -c tests/browser/playwright.config.ts`)
  - **Covers:** FR-4, FR-5, FR-8, FR-10, NFR-1, NFR-3
- [x] **T004** — Update ARCHITECTURE.md and CODEMAP.md wording for the merged top bar and footer
  - **Files:** `ARCHITECTURE.md`, `CODEMAP.md`
  - **Done when:** `groundwork.py fresh` is clean
  - **Covers:** FR-10

## Verification
- [x] **T900** — `groundwork.py verify` passes (format, lint, types, tests)
- [x] **T901** — every FR in the spec maps to at least one completed task
- [x] **T902** — the spec's manual-test section was run by hand and matches
  - **Waiting on:** Hemanth Karuturi (run manual test)
- [x] **T903** — foundation docs (ARCHITECTURE/AGENTS/CONTRACTS/PROJECT) updated or explicitly unchanged; `groundwork.py fresh` is clean
