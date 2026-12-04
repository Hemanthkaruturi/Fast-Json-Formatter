# Handover — Graph View

**Status:** open
**RFC:** RFC-0009 — rationale, rejected alternatives and the batch-read change live there, not here.
**Cross-repo handover:** none — internal RFC.

## What this repo changed
- Core `src/core/tree.rs`: `tree_parts` returns the children of several rows from one scan; `tree_part` now shares its scan. Tests in `tests_tree.rs`.
- Wasm `src/wiring/lib.rs`: `tree_children_json(bytes, parents)` returns `parts`; the no-tree answer is shared with `tree_json`.
- Page: `graph.js` (boxes, paging, first-draw cap, layout, links), `graph-view.js` (pan, zoom, Fit, keys, reveal), `graph.css`; `index.html` and `main.js` add the Tree / Graph switch; `tree.js` exports value helpers; `tree.css` colours shared; `theme.css` header tones.
- Tests: `tests/browser/graph.spec.ts` (new), `tests/browser/contrast.ts` (shared helper); `aurora.spec.ts` measures visible buttons only.
- Lasting picture: ARCHITECTURE.md, "Graph" and the wasm interface.

## State: done / in progress / deliberately deferred
Done: all tasks; verify passes; Hemanth ran the manual test on 2026-12-04 ("everything works good"). Not committed or deployed. Speed was measured on this machine only, not the reference machine. Deferred: as RFC-0009 §9.

## Contracts used or provided
None.

## Known limitations and edge cases
- Inputs over 5 MB get no tree and no graph (a 100,000-record file is about 16 MB).
- Layout is top-aligned: a box sits level with its first open child, so long lists read from the top; lines fan out from a long box.
- Each ask to the core re-reads the whole input; the graph asks once per level, but each dot or "+ N more" still costs one read.

## How to run, test and deploy
- Run: `wasm-pack build src/wiring --target web --out-dir ../pages/pkg`, then `node tests/browser/serve.mjs`, open http://localhost:4173.
- Test: `groundwork.py verify`; this feature only: `npx playwright test -c tests/browser/playwright.config.ts graph`. Screenshots in `test-results/graph/`.
- Deploy: push to `main`; `.github/workflows/pages.yml` publishes `src/pages`.

## Ownership and support
**Owner:** Hemanth Karuturi
**Requested by:** Hemanth Karuturi
**Implemented by:** Hemanth Karuturi (via Claude Code)
**Deployed by / how to deploy:** not deployed yet; push to `main`
**Support (first contact, escalation, hours):** Hemanth Karuturi

## Next three recommended actions
1. Commit and deploy specs 007, 008 and 009, then record the deployment.
2. Time the sample file on the reference machine (spec 009 NFR-1).
3. Write the tree-tools RFC (expand all, whole-document search, path with copy).
