# Handover — Format JSON

> Repo-local facts for one spec. Lasting facts live in ARCHITECTURE.md, and the decisions live in the RFC and ADR-0001.

**Status:** open
**RFC:** RFC-0002 — rationale, rejected alternatives and the decision on speed live there and in ADR-0001.
**Cross-repo handover:** none — internal RFC.

## What this repo changed
- `src/core/format.rs` (new): the `format` entry point and its options (two spaces, four spaces, tab).
- `src/core/scanner.rs`: the same pass now writes the formatted text while it checks. Columns are counted only on an error. Digit runs are scanned as slices. The output buffer is reserved up front (twice the input size).
- `src/core/lib.rs`: shared check used by `validate` and `format`. Refusal reasons are in one place.
- `src/core/tests_format.rs` (new): tests for each format rule and a random round-trip test.
- `src/wiring/lib.rs`: `format_json(bytes, indent)`, sharing the failure objects with `validate`.
- `src/pages/index.html`, `main.js`, `style.css`: indent choice, Format button, output box, download link.
- `tests/browser/format.spec.ts` (new): browser tests for the page.
- `tests/perf/large_input.rs`: native timing test for formatting.
- `tests/perf/browser_format.mjs` (new): the browser speed check, run by hand.
- `ARCHITECTURE.md`, `README.md`, `PROJECT.md`: formatter details and the 2-second target.

## State: done / in progress / deliberately deferred
- **Done:** all 11 tasks except the ones that need a person (see below). Every automated eval passes. Manual test steps 1 to 6 confirmed by the owner; step 7 (speed) passes.
- **Deferred:** removing the output copy (needs `unsafe` code in the wrapper). Minify and tree view are separate features.

## Contracts used or provided
None. The formatter is part of the one repository and uses the validator's rules from spec 001.

## Known limitations and edge cases
- Speed: 100 MB takes about 1.5 to 1.7 s on the reference machine. The target is 2 seconds (ADR-0001).
- Output over 5 MB is not shown on the page. It is download only.
- Memory: peak memory is 251 MB natively for 100 MB. Peak memory in the browser was not measured.
- Browsers: tested in Chromium only. Firefox and Safari were not tested.
- The WebAssembly loader in `src/pages/pkg/` is flagged by the conformance check (GW103). It is generated code.

## How to run, test and deploy
- Build: `wasm-pack build src/wiring --target web --out-dir ../pages/pkg`
- Run locally: `node tests/browser/serve.mjs`, then open http://localhost:4173
- Tests: `cargo test --workspace` and `npx playwright test -c tests/browser/playwright.config.ts`
- Native speed (by hand): `cargo test --release --test perf format_ -- --ignored --nocapture`
- Browser speed (by hand, page served): `node tests/perf/browser_format.mjs`
- Deploy: not set up yet. Deployment is planned in ARCHITECTURE.md (GitHub Actions to GitHub Pages).

## Ownership and support
**Owner:** Hemanth Karuturi
**Requested by:** Hemanth Karuturi
**Implemented by:** Hemanth Karuturi (with an AI coding agent)
**Deployed by / how to deploy:** not deployed yet
**Support (first contact, escalation, hours):** Hemanth Karuturi. Hours and escalation path not set.

## Next three recommended actions
1. Deploy the site through GitHub Pages (spec 001 T903 is still open for the same step), then check the page on the live address.
2. Measure browser memory for a 100 MB format, and test in Firefox.
3. Decide whether to remove the output copy (needs `unsafe` code) once there is a reason to tighten the 2-second target.
