---
id: 002-full-screen-reopen
title: Reopening a panel while it shrinks back leaves it short of full screen
status: closed
severity: medium
classification: code-bug
violates: [FR-2@011-panel-full-screen, AC-2@011-panel-full-screen, FR-4@011-panel-full-screen]
amends: []
rfc:
regression_test: tests/browser/full-screen.spec.ts
reported_by: Hemanth Karuturi
owner: karuturihemanth@gmail.com
fixed_by: karuturihemanth@gmail.com
author: karuturihemanth@gmail.com
created: 2026-12-07
---

# Bug 002-full-screen-reopen — Reopening a panel while it shrinks back leaves it short of full screen

<!-- status: open -> diagnosed (diagnosis done; code edits allowed) -> fixed (regression test exists and passes) -> closed.
classification: code-bug (spec is right, code is wrong: list the violated requirements in `violates` as ID@feature,
e.g. FR-2@001-widgets or AC-1@api/003-x — several allowed, across features) | spec-gap (the spec is silent or wrong: list the specs in
`amends`, edit and re-approve them, and add a line for this bug in their "Changes" section) | design-flaw (the RFC decision was wrong:
set `rfc` to a new or amending APPROVED RFC). `regression_test` is the path of the test that fails before the fix and passes after. -->

## 1. Report
**Expected:** pressing Full screen always makes the panel cover the window below the pinned toolbar, down to the window's bottom.
**Actual:** if the panel is reopened while it is still shrinking back (the 250 ms close animation), it stays in its normal place size, 46 px short of the bottom in CI.
**Reported by / when / where seen:** Hemanth Karuturi, 2026-12-07: the GitHub Actions publish run for commit 782c080 failed on browser test E5 (`full-screen.spec.ts`).

## 2. Reproduction
`npx playwright test -c tests/browser/playwright.config.ts full-screen -g "bug 002"` at 1280 × 800 with normal motion: open Result full screen, wait for the grow, then close and reopen in one task. The panel keeps the `is-leaving` class and does not reach the window bottom. By hand: press the button twice quickly (close, then open within 250 ms). E5 hit it in CI because Playwright judged the button still once the shrink's last frames barely moved.

## 3. Diagnosis
`src/pages/full-screen.js:69` removes `is-leaving` only when the close animation fires `finish`. Reopening calls `animateFrom` (`full-screen.js:16`), which cancels the running animation; a cancelled animation never fires `finish`, so `is-leaving` stays. In `src/pages/layout.css` `.card.is-leaving { position: relative }` comes after `.card.is-full { position: fixed }` with the same specificity, so it wins and the panel is no longer fixed to the window.

## 4. Classification
code-bug. Spec 011 FR-2 and AC-2 say the panel covers everything below the toolbar to the window's bottom; FR-4 says opening grows to the full area. The spec is right; the class clean-up is missing.

## 5. Fix plan
In `open()` in `src/pages/full-screen.js`, remove `is-leaving` before adding `is-full`, so a reopen during the shrink starts from a clean state. One line. Could regress: the close animation's stacking (still set by `close()`), covered by E4, E5 and E7. No other feature depends on these classes.

## 6. Regression test and cases
**Test:** `tests/browser/full-screen.spec.ts`, "bug 002 (AC-2, AC-4): reopening while the panel still shrinks back fills the window".
**Cases around the root cause** (one bullet each; say "covered by <test>" or "not covered" and why):
- Reopen during the shrink with normal motion — covered by the bug 002 test.
- Reopen after the shrink finished — covered by E4 and E5.
- Reduced motion (no animation, so nothing is cancelled) — covered by E5.
- Opening the other panel during the first panel's shrink — not covered: the other panel's button is under the shrinking panel (raised by `is-leaving`), and the click handler only opens when no panel is full; its `is-leaving` is removed by its own finish, which is not cancelled.

## 7. Verification
Before the fix the bug 002 test failed (panel kept `is-leaving`). After it, the full-screen tests passed 100 of 100 runs (each test 10 times), and `groundwork.py verify` passed format, lint, types and every Rust and browser test. Checked by hand by Hemanth Karuturi on 2026-12-07 on the live site: everything works as expected. Docs unchanged: the fix changes no described behaviour.
