# Handover — Material Theme

**Status:** open
**RFC:** RFC-0008 — rationale, rejected alternatives and deploy order live there, not here.
**Cross-repo handover:** none — internal RFC.

## What this repo changed
- `src/pages/theme.css`: Material 3 role tokens (`--md-*`, seed #1A73E8) for dark, light and the switch; older names map to them.
- `src/pages/style.css`: Roboto, cards, filled/tonal/outlined buttons, icons, state layers, segmented buttons, snackbar.
- `src/pages/motion.css`: glow and floating removed; ripple and snackbar slide added. `layout.css`, `tree.css`: Material borders and toolbar.
- `src/pages/index.html`: inline SVG icons, file button in the input panel header, `#snackbar`. `feedback.js`: snackbar and ripple on every control.
- Fonts: `Roboto-latin.woff2` and its `OFL.txt` replace Inter; `@fontsource-variable/roboto` replaces `@fontsource-variable/inter`.
- Tests: `tests/browser/material.spec.ts` (new); `look`, `a11y`, `workspace`, `aurora` specs updated. Lasting picture: ARCHITECTURE.md, "Page layout".

## State: done / in progress / deliberately deferred
Done: all tasks; verify passes; Hemanth ran the manual test on 2026-12-04 ("everything works good"). Not committed or deployed. Deferred: tree tools (expand all, search, path).

## Contracts used or provided
None.

## Known limitations and edge cases
- The snackbar is `aria-hidden`; screen readers read the result panel instead, so nothing is said twice.
- The snackbar shows nothing for a drawn tree, as a tree has no message.
- Browser tests run with reduced motion by default; ripple tests turn motion on.

## How to run, test and deploy
- Run: `wasm-pack build src/wiring --target web --out-dir ../pages/pkg`, then `node tests/browser/serve.mjs`, open http://localhost:4173.
- Test: `groundwork.py verify`; this feature only: `npx playwright test -c tests/browser/playwright.config.ts material`. Screenshots in `test-results/material/`.
- Deploy: push to `main`; `.github/workflows/pages.yml` publishes `src/pages`.

## Ownership and support
**Owner:** Hemanth Karuturi
**Requested by:** Hemanth Karuturi
**Implemented by:** Hemanth Karuturi (via Claude Code)
**Deployed by / how to deploy:** not deployed yet; push to `main`
**Support (first contact, escalation, hours):** Hemanth Karuturi

## Next three recommended actions
1. Commit and deploy specs 007, 008 and 009, then record the deployment.
2. Graph view (spec 009) follows; see its handover.
3. Write the tree-tools RFC (expand all capped at 5,000 rows, whole-document search, path with copy).
