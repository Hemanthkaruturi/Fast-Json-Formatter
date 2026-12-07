# Handover — Panel Full Screen

**Status:** open
**RFC:** RFC-0012 — why full screen fills the browser window (not the device screen), and the rejected options, live there.
**Cross-repo handover:** none — internal RFC.

## What this repo changed
- Page: `full-screen.js` (new: open, close, Esc, 250 ms grow/shrink), `line-numbers.js` (new: input line numbers, wrap for lines over 1 MB); `index.html` (button in each panel head, editor wrapper), `main.js` (wiring; opened files go through `setInputText`), `layout.css` (pinned toolbar, fixed panel), `style.css` (gutter, button).
- Tests: `full-screen.spec.ts`, `line-numbers.spec.ts` (new); `a11y.spec.ts`, `look.spec.ts` include the new button.
- Bug 002 (`bugs/002-full-screen-reopen.md`): reopening during the shrink-back left the panel short; fixed in commit 6eb7add.
- Lasting picture: ARCHITECTURE.md, "Line numbers" and "Full screen".

## State: done / in progress / deliberately deferred
Done: all tasks; verify passes; live since 2026-12-07 (GitHub issue #1 closed); Hemanth ran the manual test on 2026-12-07 ("everything is working as expected"). Spec changed twice during the build (pinned toolbar; wrap only lines over 1 MB) — see the spec's Changes. Deferred: as RFC-0012 §9.

## Contracts used or provided
None.

## Known limitations and edge cases
- While a line is over 1 MB the box wraps, and line numbers are worked out from character counts: beside wide characters (some Chinese characters, emoji) they may drift by a row.
- The 100 ms numbering target is timed for counting only, not for the browser laying out 100 MB of text.
- Tests run in Chrome only; wrapped-mode numbers may sit slightly off in other browsers.

## How to run, test and deploy
- Run: build the WebAssembly, then `node tests/browser/serve.mjs`, open http://localhost:4173.
- Test: `groundwork.py verify`; this feature only: `npx playwright test -c tests/browser/playwright.config.ts full-screen line-numbers`.
- Deploy: push to `main`; `.github/workflows/pages.yml` publishes `src/pages`. If the publish step says it cannot find the "github-pages" package, start a fresh run (`gh workflow run pages.yml`) rather than re-running the job, which uploads a second copy and fails again.

## Ownership and support
**Owner:** Hemanth Karuturi
**Requested by:** Hemanth Karuturi (GitHub issue #1)
**Implemented by:** Hemanth Karuturi (via Claude Code)
**Deployed by / how to deploy:** Hemanth Karuturi, 2026-12-07; push to `main`
**Support (first contact, escalation, hours):** Hemanth Karuturi

## Next three recommended actions
1. Try the page in Firefox and Safari, especially a file with a line over 1 MB.
2. Fold this handover's facts into ARCHITECTURE.md and close it.
3. Pick up the tree-tools RFC (RFC-0010), still in draft.
