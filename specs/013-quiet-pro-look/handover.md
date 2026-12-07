# Handover — Quiet Pro Look

> Repo-local facts for one spec, kept in `specs/NNN-slug/handover.md`. A handover is a snapshot:
> lasting facts live in ARCHITECTURE.md, the contracts and the decision record — link, don't copy.

**Status:** open
**RFC:** [RFC-0014](../../DECISIONS/RFC-0014-quiet-pro-look.md) — rationale and rejected alternatives live there.
**Cross-repo handover:** none — internal RFC.

## What this repo changed
- Page: `src/pages/index.html` (logo heading, dividers, indent menu, theme button, bar slot, status bar, icon links), `style.css`, `layout.css`, `graph.css`, `tree.css`, `motion.css`, `main.js`, `feedback.js` (snackbar removed), `full-screen.js`, `graph-view.js`, `line-numbers.js` (`lines` event).
- New: `status-bar.js`, `size.js`, `manifest.webmanifest`, `icons/` (copied from `files/json-studio-icons/`).
- Tests: new `tests/browser/quiet.spec.ts` (E1-E20); older suites updated only for the replaced look (logged in `changes.md`); `serve.mjs` serves svg, png, ico and manifest types.
- The lasting picture is in [ARCHITECTURE.md](../../ARCHITECTURE.md) (page layout section) and CODEMAP.md.

## State: done / in progress / deliberately deferred
- Done: every task; all evals passed, the hand test by Hemanth Karuturi on 2026-12-07 included.
- Not done: specs 007, 008, 009, 010, 011 and 012 were amended by this work and wait for re-approval, then `groundwork.py plan-sync` each (spec 010's evals still name the braces icon in E2's wording). Spec 012's own hand test (its T902) is still open.
- Deferred by the RFC: cursor position in the status bar, resizable panels.

## Contracts used or provided
None. No wasm or core change.

## Known limitations and edge cases
- The size of text known to be ASCII is its length, updated at once while typing; a paste or non-ASCII text over 10 M characters is measured after a 300 ms pause. In a 100 MB box Chrome itself stalls 0.4-1.5 s after each edit; nothing on the page can shorten that.
- Code text uses a whole-pixel line height (`round(1.5em, 1px)`, 21 px at the 90% scale). A fractional height drifts from Chrome's real rows over tens of thousands of wrapped rows and puts line numbers on the wrong row.
- The logo's wordmark is drawn as SVG paths (the user's own art), not Roboto text; the heading's name comes from the SVG's `aria-label`.
- The manifest only names the app and its icons: no start URL, display mode or offline use.
- The home-screen icon was not tried on a real phone.

## How to run, test and deploy
- Run: build the WebAssembly (`wasm-pack build src/wiring --target web --out-dir ../pages/pkg`), then `node tests/browser/serve.mjs` and open http://localhost:4173.
- Test: `groundwork.py verify`; this feature alone: `npx playwright test -c tests/browser/playwright.config.ts quiet`. The 100 MB test (E13) takes about 20-70 s.
- Deploy: as other page changes; push to `main`.

## Ownership and support
**Owner:** Hemanth Karuturi
**Requested by:** Hemanth Karuturi
**Implemented by:** Hemanth Karuturi (via claude-code)
**Deployed by / how to deploy:** not deployed yet; push to `main`
**Support (first contact, escalation, hours):** Hemanth Karuturi

## Next three recommended actions
1. Re-approve the amended specs 007, 008, 009, 010, 011 and 012, then plan-sync each and fix spec 010's E2 wording.
2. Commit and deploy; then check the tab and home-screen icon on a phone.
3. Run spec 012's hand test (or close it as replaced by this one) and write its handover.
