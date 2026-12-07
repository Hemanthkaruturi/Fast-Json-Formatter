# Handover — Compact Layout

**Status:** open
**RFC:** [RFC-0013](../../DECISIONS/RFC-0013-compact-layout.md) — why one bar and compact mouse sizes, and the rejected options, live there.
**Cross-repo handover:** none — internal RFC.

## What this repo changed
- Page: `index.html` (name moved into the toolbar, footer, view switch in the Result heading, hidden input label with a placeholder), `layout.css` (one bar, footer, fine-pointer sizes, spacing), `line-numbers.js` (nearest-row rounding for wrapped rows).
- Tests: `tests/browser/compact.spec.ts` (new); older suites updated where they pinned the title bar or 44 px mouse sizes.
- Much of the look was refined right after by spec 013 (status bar footer, 31 px / 13 px mouse sizes at a 90% scale, flush code areas); see [its handover](../013-quiet-pro-look/handover.md). Lasting picture: ARCHITECTURE.md, "Page layout".

## State: done / in progress / deliberately deferred
- Done: every task; evals passed. The hand test was closed by the user on 2026-12-07 as covered by spec 013's hand test of the same page.

## Contracts used or provided
None.

## Known limitations and edge cases
- Touch screens keep 44 px controls; only a fine pointer (mouse) gets the compact sizes, so a touch laptop used with a mouse may show touch sizes.
- Short windows (under 700 px high) fall back to page scrolling, as spec 007 set.

## How to run, test and deploy
- Run: build the WebAssembly, then `node tests/browser/serve.mjs` and open http://localhost:4173.
- Test: `npx playwright test -c tests/browser/playwright.config.ts compact` (or `groundwork.py verify`).
- Deploy: push to `main` with the other page changes.

## Ownership and support
**Owner:** Hemanth Karuturi
**Requested by:** Hemanth Karuturi
**Implemented by:** Hemanth Karuturi (via claude-code)
**Deployed by / how to deploy:** not deployed yet; push to `main`
**Support (first contact, escalation, hours):** Hemanth Karuturi

## Next three recommended actions
1. Commit and deploy together with spec 013.
2. After deploying, fold this handover into ARCHITECTURE.md and set it closed.
3. Nothing else is open on this feature.
