---
id: 005-ui-redesign
spec: spec.md
spec_version: 273ca783027d3a1143f7f1e1295e73a53932f75b9c2b57cbed1276ff177133ef
plan: plan.md
created: 2026-12-04
---

# Tasks: Modern page layout and look

> One task = one reviewable change, ordered so the suite stays green after each.
> `[P]` marks tasks on disjoint files. Legend: `[ ]` not started · `[~]` in progress · `[x]` done.
> Mark a task `[x]` only after its "done when" is verified.
> "Done when" names the proof — the eval ids and the command that runs them — never the behaviour again (the spec owns that).

- [ ] **T001** — Write the layout, look, focus, size and contrast tests first, in `tests/browser/look.spec.ts`. They fail until T002 to T004 are done.
  - **Files:** `tests/browser/look.spec.ts`
  - **Done when:** E1, E2, E3, E8, E10, E12, E13 are written and fail (`npx playwright test look`).
  - **Covers:** FR-1, FR-5, FR-7, FR-8, NFR-1, NFR-2, NFR-3

- [ ] **T002** — Rebuild the page structure: one input area with the text box, file picker and the four action buttons (Check JSON, Format JSON with its indent choice, Minify JSON, Show tree), and one output panel. Remove the Result, Format, Minify and Tree sections. Ids as in plan §4.
  - **Files:** `src/pages/index.html`
  - **Done when:** E7 and E9 pass (`npx playwright test look`), and `npx prettier --check src/pages` passes.
  - **Covers:** FR-2, FR-3, FR-6

- [ ] **T003** — Restyle the page: colour tokens with the dark default and the light media block, the two-column grid from 62 rem, the 80 rem cap, the system font stack, 16 px body text, 44 px buttons, the focus ring, and the existing tree rules. No outside fonts, images or styles.
  - **Files:** `src/pages/style.css`
  - **Done when:** E1, E2, E3, E8, E10, E12, E13 pass (`npx playwright test look`).
  - **Covers:** FR-1, FR-5, FR-7, FR-8, FR-11, NFR-1, NFR-2, NFR-3

- [ ] **T004** — Move every result into the one output panel. Remove the file-open check (spec 001 amended). Add the Show tree handler: it validates the input, then draws the tree only for valid input of 5 MB or less, and otherwise shows the validator's message or the over-5 MB note.
  - **Files:** `src/pages/main.js`, `src/pages/tree.js`
  - **Done when:** E4, E5, E6, E7, E15, E16, E18 pass (`npx playwright test look`), and `npx eslint src/pages tests/browser` passes.
  - **Covers:** FR-2, FR-3, FR-4, FR-10

- [ ] **T005** — Update the browser tests of specs 001 to 004 to the new ids and button names. Add Show tree to the tree tests (the tree is no longer drawn after a check).
  - **Files:** `tests/browser/a11y.spec.ts`, `tests/browser/file.spec.ts`, `tests/browser/format.spec.ts`, `tests/browser/minify.spec.ts`, `tests/browser/paste.spec.ts`, `tests/browser/privacy.spec.ts`, `tests/browser/result.spec.ts`, `tests/browser/smoke.spec.ts`, `tests/browser/tree.spec.ts`
  - **Done when:** E14 passes (`npx playwright test`), and E11 passes (`npx playwright test privacy`).
  - **Covers:** FR-9, FR-10

- [ ] **T006** — Write the screenshot step into `look.spec.ts`: take screenshots at 390, 1280 and 1920 px in light and dark into `test-results/look/`.
  - **Files:** `tests/browser/look.spec.ts`
  - **Done when:** E20 is run by hand: the screenshots exist and match the checklist in plan §8.
  - **Waiting on:** Hemanth Karuturi (reviews the screenshots against the checklist)
  - **Covers:** FR-5, NFR-3

- [ ] **T007** — Update README.md (how to use the page, the Show tree button) and ARCHITECTURE.md (the page layout). Then run `groundwork.py confirm ARCHITECTURE.md`.
  - **Files:** `README.md`, `ARCHITECTURE.md`
  - **Done when:** `groundwork.py fresh` shows ARCHITECTURE.md as FRESH, and E9 still passes.
  - **Covers:** FR-6, FR-10

- [ ] **T008** — Add the light/dark switch (FR-12): a labelled two-state control near the top of the page. It sets a class on the page root, which overrides the computer's setting, and saves only the choice in this browser. Test first in `look.spec.ts`, then build.
  - **Files:** `src/pages/index.html`, `src/pages/style.css`, `src/pages/main.js`, `tests/browser/look.spec.ts`
  - **Done when:** E23 and E24 pass (`npx playwright test look`), and the privacy test still passes (`npx playwright test privacy`).
  - **Covers:** FR-5, FR-7, FR-9, FR-12, NFR-1

## Verification
- [ ] **T900** — `groundwork.py verify` passes (format, lint, types, tests)
- [ ] **T901** — every FR in the spec maps to at least one completed task
- [ ] **T902** — the spec's manual-test section was run by hand and matches (E21)
  - **Waiting on:** Hemanth Karuturi (runs the manual test)
- [ ] **T903** — foundation docs (ARCHITECTURE/AGENTS/CONTRACTS/PROJECT) updated or explicitly unchanged; `groundwork.py fresh` is clean
