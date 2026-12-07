---
id: 010-app-name
spec: spec.md
spec_version: 81c9c502636b808c53db58fe02ba68160a58fbdd4a86119e9da228b62cca167d
created: 2026-12-07
---

# Plan: App Name

## 1. Approach
Change the name text in place; no code logic changes. The page's `<title>` and the title-bar heading carry the new name (FR-1, FR-2). The README heading and PROJECT.md heading name the product (FR-4). Nothing else in the markup is touched (FR-3).

## 2. Affected modules and files
- `src/pages/index.html` (pages): the `<title>` element and the `<h1>`, now the app logo named "JSON Studio" since spec 013 FR-15 (FR-1, FR-2).
- `tests/browser/smoke.spec.ts` (browser tests): looks for the heading by its new name (FR-2).
- `tests/browser/name.spec.ts` (browser tests, new): checks the tab title, the heading, the absence of the old name and the unchanged intro line (FR-1 to FR-3).
- `README.md`, `PROJECT.md` (repo root docs): the top heading names "JSON Studio" (FR-4).
- `specs/010-app-name/changes.md`: change log entry.

## 3. Data model and migrations
None.

## 4. Interfaces and contracts
None. No function, wasm export or file name changes.

## 5. Failure modes and edge cases
No run-time failure is possible; a stale cached page is covered by spec §7. The title-bar height test in `tests/browser/workspace.spec.ts` already guards NFR-1; "JSON Studio" is shorter than "JSON validator", so the bar cannot grow.

## 6. Test strategy
Playwright browser tests (existing toolchain) for FR-1 to FR-3 and NFR-1. FR-4 is a document check, by reading the files (manual and a grep in evals). Full `groundwork.py verify` must pass.

## 7. Rollout and rollback
Ships with the next page deploy. Rollback: revert the commit; no data is involved.
