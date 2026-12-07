# Handover — App Name

**Status:** open
**RFC:** RFC-0011 — why "JSON Studio" and the names turned down live there, not here.
**Cross-repo handover:** none — internal RFC.

## What this repo changed
- `src/pages/index.html`: tab title and page heading say "JSON Studio" (braces icon kept).
- `README.md` and `PROJECT.md` headings and wording use the name; the repository is still `jsonformatter` / `Fast-Json-Formatter`.
- Tests: `tests/browser/name.spec.ts` (new); `smoke.spec.ts` looks for the new heading.

## State: done / in progress / deliberately deferred
Done: all tasks; verify passes; live since 2026-12-07 (commit 782c080, GitHub issue #2 closed); Hemanth ran the manual test on 2026-12-07 ("everything is working as expected"). Deferred: as RFC-0011 §9 (repository and site address keep their old names).

## Contracts used or provided
None.

## Known limitations and edge cases
- The live address still contains "Fast-Json-Formatter"; old bookmarks keep working.

## How to run, test and deploy
- Run: build the WebAssembly, then `node tests/browser/serve.mjs`, open http://localhost:4173.
- Test: `groundwork.py verify`; this feature only: `npx playwright test -c tests/browser/playwright.config.ts name smoke`.
- Deploy: push to `main`; `.github/workflows/pages.yml` publishes `src/pages`.

## Ownership and support
**Owner:** Hemanth Karuturi
**Requested by:** Hemanth Karuturi (GitHub issue #2)
**Implemented by:** Hemanth Karuturi (via Claude Code)
**Deployed by / how to deploy:** Hemanth Karuturi, 2026-12-07; push to `main`
**Support (first contact, escalation, hours):** Hemanth Karuturi

## Next three recommended actions
1. Decide whether to rename the GitHub repository and site address to match (needs its own RFC).
2. Fold this handover's facts into PROJECT.md and close it.
3. None further.
