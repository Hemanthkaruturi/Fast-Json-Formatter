# Handover — Workspace Layout

**Status:** open
**RFC:** RFC-0007 — rationale, rejected alternatives and deploy order live there, not here.
**Cross-repo handover:** none — internal RFC.

## What this repo changed
- `src/pages/index.html`: slim title bar, one toolbar (`role="toolbar"`), file name beside the Input heading.
- `src/pages/layout.css` (new): toolbar and full-window / phone sizing. `src/pages/tree.css` (new): tree look, moved out of `style.css`.
- `src/pages/feedback.js` (new): `runAction` (busy mark, two-frame wait, current mark, heading), `resetCurrent`, the ripple.
- `src/pages/main.js` (actions through `runAction`, file name), `tree.js` (`value-<type>` classes), `style.css`, `theme.css`, `motion.css`.
- Tests: `tests/browser/workspace.spec.ts` (new); `look`, `a11y`, `tree`, `aurora` specs updated for the layout, tab order and the one-frame delay.
- Lasting picture: ARCHITECTURE.md, "Web page" section.

## State: done / in progress / deliberately deferred
Done: all tasks; verify passes (94 browser tests); Hemanth checked the page on 2026-12-04 ("looks ok"). Not yet committed or deployed. Next: RFC-0008 replaces the aurora look with Material 3 and moves the file button into the input panel.

## Contracts used or provided
None.

## Known limitations and edge cases
- Actions start two animation frames after the press, so the busy mark is painted first; tests must wait for results rather than read them right after a click.
- The busy spinner cannot turn while wasm works on a huge input (RFC-0007 §6).
- The file input is visually hidden; its label is the visible button.

## How to run, test and deploy
- Run: `wasm-pack build src/wiring --target web --out-dir ../pages/pkg`, then `node tests/browser/serve.mjs`, open http://localhost:4173.
- Test: `groundwork.py verify`; this feature only: `npx playwright test -c tests/browser/playwright.config.ts workspace`. Screenshots in `test-results/workspace/`.
- Deploy: push to `main`; `.github/workflows/pages.yml` publishes `src/pages`.

## Ownership and support
**Owner:** Hemanth Karuturi
**Requested by:** Hemanth Karuturi
**Implemented by:** Hemanth Karuturi (via Claude Code)
**Deployed by / how to deploy:** not deployed yet; push to `main`
**Support (first contact, escalation, hours):** Hemanth Karuturi

## Next three recommended actions
1. Build RFC-0008 (Material 3 theme, file button in the input panel).
2. Write the tree-tools RFC (expand all capped at 5,000 rows, whole-document search, path with copy).
3. Commit and deploy, then record the deployment.
