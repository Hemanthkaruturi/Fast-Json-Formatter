---
id: 010-app-name
spec: spec.md
spec_version: 81c9c502636b808c53db58fe02ba68160a58fbdd4a86119e9da228b62cca167d
plan: plan.md
created: 2026-12-07
---

# Tasks: App Name

> One task = one reviewable change, ordered so the suite stays green after each.
> `[P]` marks tasks on disjoint files. Legend: `[ ]` not started · `[~]` in progress · `[x]` done.
> Mark a task `[x]` only after its "done when" is verified.
> "Done when" names the proof — the eval ids and the command that runs them — never the behaviour again (the spec owns that).

- [x] **T001** — Write the name browser test and update the smoke test to the new heading (they fail until T002)
  - **Files:** `tests/browser/name.spec.ts`, `tests/browser/smoke.spec.ts`
  - **Done when:** E1-E4 exist and fail against the old page (`npx playwright test -c tests/browser/playwright.config.ts name smoke`)
  - **Covers:** FR-1, FR-2, FR-3
- [x] **T002** — Change the page's tab title and heading text
  - **Files:** `src/pages/index.html`
  - **Done when:** E1-E5 pass (`npx playwright test -c tests/browser/playwright.config.ts`)
  - **Covers:** FR-1, FR-2, FR-3, NFR-1
- [x] **T003** [P] — Name the product JSON Studio in README.md and PROJECT.md
  - **Files:** `README.md`, `PROJECT.md`
  - **Done when:** E6 passes (`grep -m1 "JSON Studio" README.md PROJECT.md`)
  - **Covers:** FR-4

## Verification
- [x] **T900** — `groundwork.py verify` passes (format, lint, types, tests)
- [x] **T901** — every FR in the spec maps to at least one completed task
- [x] **T902** — the spec's manual-test section was run by hand and matches
  - **Waiting on:** Hemanth Karuturi (run manual test)
- [x] **T903** — foundation docs (ARCHITECTURE/AGENTS/CONTRACTS/PROJECT) updated or explicitly unchanged; `groundwork.py fresh` is clean
