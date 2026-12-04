# Handover — Aurora Glass

**Status:** open
**RFC:** RFC-0006 — rationale, rejected alternatives and deploy order live there, not here.
**Cross-repo handover:** none — internal RFC.

## What this repo changed
- `src/pages/theme.css` (colour tokens), `src/pages/style.css` (layout, glass, pill controls), `src/pages/motion.css` (keyframes, transitions, reduced motion, 50-row tree limit).
- `src/pages/fonts/` (Inter, Latin, variable, about 48 KB, plus `OFL.txt`), copied from the dev dependency `@fontsource-variable/inter`.
- `src/pages/index.html` (font preload, two new style links), `src/pages/main.js` (`replayAppear` restarts the result fade).
- Tests: `tests/browser/aurora.spec.ts` (new), `look.spec.ts` (old-look checks moved to spec 006, contrast helper blends see-through layers), `playwright.config.ts` (reduced motion by default).
- Lasting picture: ARCHITECTURE.md, "Web page" section.

## State: done / in progress / deliberately deferred
Done: all tasks, verify passes (78 browser tests), manual test passed by Hemanth on 2026-12-04, live on GitHub Pages (commit 9f1dbc3). Deferred: nothing. The layout is being reworked next by RFC-0007.

## Contracts used or provided
None.

## Known limitations and edge cases
- Browser tests run with reduced motion, because Playwright clicks only still elements; only `aurora.spec.ts` tests motion. A new motion test must set `reducedMotion: "no-preference"` and use `force` clicks.
- The contrast check assumes the worst case: panel over full-strength violet or teal.
- Without `backdrop-filter`, panels fall back to a solid colour (checked by reading the stylesheet rule, not by a browser without blur).

## How to run, test and deploy
- Run: `wasm-pack build src/wiring --target web --out-dir ../pages/pkg`, then `node tests/browser/serve.mjs`, open http://localhost:4173.
- Test: `groundwork.py verify`; motion and look only: `npx playwright test -c tests/browser/playwright.config.ts aurora`. Screenshots go to `test-results/aurora/`.
- Deploy: push to `main`; `.github/workflows/pages.yml` publishes `src/pages`.

## Ownership and support
**Owner:** Hemanth Karuturi
**Requested by:** Hemanth Karuturi
**Implemented by:** Hemanth Karuturi (via Claude Code)
**Deployed by / how to deploy:** Hemanth Karuturi; push to `main`
**Support (first contact, escalation, hours):** Hemanth Karuturi

## Next three recommended actions
1. Build RFC-0007 (full-window workspace, toolbar, press feedback, tree look).
2. Write the follow-up tree-tools RFC (expand all capped at 5,000 rows, whole-document search, path with copy).
3. Fold this handover into ARCHITECTURE.md and close it once RFC-0007 ships.
