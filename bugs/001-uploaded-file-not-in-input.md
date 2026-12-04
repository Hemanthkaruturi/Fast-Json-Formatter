---
id: 001-uploaded-file-not-in-input
title: Uploaded JSON file is formatted but does not appear in the Paste JSON input box
status: closed
severity: medium
classification: spec-gap
violates: []
amends: [001-json-validator]
rfc:
regression_test: tests/browser/file.spec.ts
reported_by: Hemanth Karuturi
owner: karuturihemanth@gmail.com
fixed_by:
author: karuturihemanth@gmail.com
created: 2026-12-04
---

# Bug 001-uploaded-file-not-in-input — Uploaded JSON file is formatted but does not appear in the Paste JSON input box

<!-- status: open -> diagnosed (diagnosis done; code edits allowed) -> fixed (regression test exists and passes) -> closed.
classification: code-bug (spec is right, code is wrong: list the violated requirements in `violates` as ID@feature,
e.g. FR-2@001-widgets or AC-1@api/003-x — several allowed, across features) | spec-gap (the spec is silent or wrong: list the specs in
`amends`, edit and re-approve them, and add a line for this bug in their "Changes" section) | design-flaw (the RFC decision was wrong:
set `rfc` to a new or amending APPROVED RFC). `regression_test` is the path of the test that fails before the fix and passes after. -->

## 1. Report
**Expected:** After a JSON file is opened, its text appears in the Paste JSON box.
**Actual:** The file is checked and formatted correctly and its name shows, but the Paste JSON box stays empty.
**Reported by / when / where seen:** Hemanth Karuturi, 2026-12-04, with a 1.5 MB file (minified.json) in the browser.

## 2. Reproduction
1. Open the page, then open a 1.5 MB file (for example `tests/data/sample-10000-records.json`).
2. Expected: the text shows in Paste JSON. Actual: the box is empty.
Regression test before the fix: opening a small file leaves `#input-text` empty (AC-14 fails with `""`).

## 3. Diagnosis
The file-open handler (`src/pages/main.js`, `change` listener on `#file-input`) stored the file and showed its name, but never wrote the file's text into `#input-text`. The text was only read later, when an action ran (`readSource`).

## 4. Classification
**spec-gap.** Spec 001 accepts a file (FR-2) and says opening only loads it, but it never says the text must show in the box. Nothing is violated as written. The user confirmed the text should show, for files up to 5 MB (the output panel's limit). Added FR-13, AC-14 and AC-15 to spec 001 with a dated Changes line. The fix counts only after the user re-approves spec 001. No RFC decision is wrong.

## 5. Fix plan
Change: the change handler in `src/pages/main.js` reads the file as text when it is 5 MB or less, and fills the box only if it is still the latest file. A read failure shows the existing "Could not read the file" message (shared constant `READ_FAILURE`).
Could regress: typing and pasting are unchanged. Features 002-004 read the box only when an action runs. Re-check with `groundwork.py deps 001-json-validator` after the re-approval.

## 6. Regression test and cases
**Test:** `tests/browser/file.spec.ts`, AC-14 (fails before the fix, passes after) and AC-15 (guards the large-file case).
**Cases around the root cause** (one bullet each; say "covered by <test>" or "not covered" and why):
- Empty file (zero bytes): not covered; the box is set to an empty string, which is correct.
- File exactly 5 MB: not covered; the rule is `size <= 5 MB`. A test would need a 5 MB fixture.
- File cannot be read: the existing spec §7 test covers the check path; the open path shows the same message (not separately tested).
- Two files picked quickly: the newer one wins because the handler checks it is still the latest. Not covered; the race is hard to script reliably.

## 7. Verification
_Filled after the fix: how it was verified by hand and by test; docs updated (ARCHITECTURE/AGENTS/CONTRACTS) or unchanged._

- Browser tests `file.spec.ts`: 5 of 5 pass (AC-1, AC-5, §7 read failure, AC-14, AC-15).
- Full `groundwork.py verify`: format, lint, types and Rust tests pass. One browser timing test (tree E16, 2.105 s against a 2 s limit) failed under full-suite load. It pastes text and does not open a file. It passes alone (2.3 s and 2.1 s). A second full run passed all four checks.
- Manual test: open `tests/data/sample-10000-records.json`; expect its text in Paste JSON. Then open a file over 5 MB; expect the box empty and the name shown.
- Spec 001 re-approved by the user; plan, tasks and evals pinned to it (`plan-sync 001-json-validator`). New tasks T020; evals E39 and E40.
