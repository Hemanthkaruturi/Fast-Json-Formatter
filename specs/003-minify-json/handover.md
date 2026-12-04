# Handover — Minify JSON

> Repo-local facts for one spec, kept in `specs/003-minify-json/handover.md`. A handover is a snapshot:
> lasting facts live in ARCHITECTURE.md, the contracts and the decision record — link, don't copy.
> Test: a new engineer can continue without asking why each major decision was made.

**Status:** open
**RFC:** RFC-0003 (`DECISIONS/RFC-0003-minify-json.md`) — rationale, rejected alternatives and deploy order live there, not here.
**Cross-repo handover:** none — internal RFC

## What this repo changed
- `src/core/scanner.rs`: the one-pass scanner now takes an output choice (`Output::None`, `Indented`, `Minified`) instead of an optional indent unit. Minified mode writes no line breaks, no indent and no space after `:`.
- `src/core/minify.rs` (new): `minify(bytes) -> Formatted`. Shares the result type and the refusal mapping with formatting (`to_formatted` in `format.rs`).
- `src/core/lib.rs`, `src/core/format.rs`: pass the output choice; formatting behaviour unchanged.
- `src/core/tests_minify.rs` (new): E1–E11. `src/core/tests_fuzz.rs`: the random generator is now shared (`Rng::new`).
- `src/wiring/lib.rs`: `minify_json` with the same refusal objects as `validate`; formatting and minifying share `rewrite_object`.
- `src/pages/index.html`, `src/pages/main.js`: Minify section. Output box, result line and download code are one shared "output section" for Format and Minify.
- `tests/browser/minify.spec.ts` (new): E14–E24.
- `tests/perf/large_input.rs`: native minify timing (E12). `tests/perf/browser_format.mjs`: takes `format` or `minify`.
- `README.md`, `ARCHITECTURE.md` (§4 and cross-cutting performance line).
- `specs/003-minify-json/`: plan, tasks, evals (status `passed`), this file.

Nothing is committed. `DECISIONS/RFC-0003-minify-json.md` and `DECISIONS/README.md` were still uncommitted from before.

## State: done / in progress / deliberately deferred
- Done: all 12 tasks, the manual test (steps 1–6 by Hemanth Karuturi), and the evals (E1–E28).
- Open: `groundwork.py check --strict` shows one warning, GW103, on the generated file `src/pages/pkg/jsonformatter_web.js` (wasm-pack output). It is not hand-written code. Strict mode fails on any warning, so T900 stays open until GroundWork allows generated output to be excluded or the rule changes.
- Deferred: the timing numbers come from the developer machine, which was accepted as the reference on 2026-12-04. The other laptop has not been checked.

## Contracts used or provided
- Page calls the WebAssembly module through `minify_json` (documented in ARCHITECTURE.md §4). No separate contract file: one repo.

## Known limitations and edge cases
- Timing input in `large_input.rs` has no whitespace, so it measures the copy path, not a real indented file.
- Browser memory is not measured. Only the native peak (201 MB for 100 MB) is known.
- Only Chromium was tested. Firefox and Safari are not tested.
- The output box shows results up to 5 MB; larger results are download only (FR-6).

## How to run, test and deploy
- Core and wiring tests: `cargo test --workspace`
- Build the WebAssembly module: `wasm-pack build src/wiring --target web --out-dir ../pages/pkg`
- Browser tests: `npx playwright test -c tests/browser/playwright.config.ts`
- Speed (run by hand, page served): `node tests/perf/browser_format.mjs minify`
- Deploy: GitHub Actions publishes `src/pages` to GitHub Pages after the tests pass. Nothing has been pushed for this feature yet.

## Ownership and support
**Owner:** Hemanth Karuturi
**Requested by:** Hemanth Karuturi
**Implemented by:** Hemanth Karuturi (with Claude Code)
**Deployed by / how to deploy:** Hemanth Karuturi, through the GitHub Actions pipeline on push to `main`
**Support (first contact, escalation, hours):** Hemanth Karuturi. No separate escalation or hours.

## Next three recommended actions
1. Decide on the GW103 warning: send GroundWork feedback about generated output, or accept leaving T900 open.
2. Review the diff, then commit and push to `main` when ready (not done yet).
3. Watch the first GitHub Pages deploy and run the minify steps once on the live site.
