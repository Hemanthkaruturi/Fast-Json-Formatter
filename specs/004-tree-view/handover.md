# Handover — Tree View

> Repo-local facts for one spec, kept in `specs/004-tree-view/handover.md`. A handover is a snapshot:
> lasting facts live in ARCHITECTURE.md, the contracts and the decision record — link, don't copy.
> Test: a new engineer can continue without asking why each major decision was made.

**Status:** open
**RFC:** RFC-0004 (`DECISIONS/RFC-0004-tree-view.md`) — rationale, rejected alternatives and deploy order live there, not here.
**Cross-repo handover:** none — internal RFC

## What this repo changed
- `src/core/scanner.rs`: a third output mode, `Rows`, records one row per value (depth, key, type, count, text, and where its items end). Text and minify modes are unchanged.
- `src/core/tree.rs` (new): `tree` (all rows) and `tree_part` (the top row, or the children of one row). Refuses input over 5 MB before scanning.
- `src/core/lib.rs`, `src/core/tests_tree.rs` (new, E1–E10).
- `src/core/tests_fuzz.rs`: unchanged in this feature.
- `src/wiring/lib.rs`: `tree_json(bytes, parent)` and `tree_answer_for`, with tests (E10).
- `src/pages/index.html`, `src/pages/main.js`, `src/pages/style.css`: the Tree section. The page draws the top row after a valid check.
- `src/pages/tree.js` (new): draws the open rows, opens and closes them, handles the keyboard and the 80-character cut.
- `tests/browser/tree.spec.ts` (new): E11–E21.
- `tests/perf/large_input.rs`: native timing for a 5 MB file (E23).
- `README.md`, `ARCHITECTURE.md`: feature list, limits, the tree call.
- `specs/004-tree-view/`: spec, plan, tasks, evals (status `passed`), this file.

Nothing is committed. `DECISIONS/RFC-0004-tree-view.md` and its row in `DECISIONS/README.md` are also uncommitted.

## State: done / in progress / deliberately deferred
- Done: all tasks, the automated evals (E1–E21, E23), and the manual test (steps 1–8, run by Hemanth Karuturi, passed).
- Open: `groundwork.py check --strict` shows one warning, GW103, on the generated file `src/pages/pkg/jsonformatter_web.js` (wasm-pack output). Strict mode fails on any warning. Feedback was drafted on 2026-12-04 and not yet confirmed as sent.
- Deferred: browser timing was measured on the developer machine only. Hemanth checked other browsers; he did not name them.

## Contracts used or provided
- The page calls the WebAssembly module through `tree_json` (ARCHITECTURE.md §4). One repo, so no separate contract file.

## Known limitations and edge cases
- Opening a list with about 2 million items builds every child at once. This may freeze the page briefly. Not measured in a browser.
- Each open re-scans the input in the core. About 0.07 s for the top row of 5 MB natively. Not a problem at this size.
- Long strings are cut on the first 80 characters of the text, which may split an escape sequence such as `é` in the middle. The full text appears with "Show the whole value".
- Only the top row appears until a row is opened. Nothing is cached between opens.

## How to run, test and deploy
- Core and wiring tests: `cargo test --workspace`
- Build the WebAssembly module: `wasm-pack build src/wiring --target web --out-dir ../pages/pkg`
- Browser tests: `npx playwright test -c tests/browser/playwright.config.ts tree`
- Native timing (run by hand): `cargo test --release --test perf tree_ -- --ignored --nocapture`
- Deploy: GitHub Actions publishes `src/pages` to GitHub Pages after the tests pass. Not pushed yet.

## Ownership and support
**Owner:** Hemanth Karuturi
**Requested by:** Hemanth Karuturi
**Implemented by:** Hemanth Karuturi (with Claude Code)
**Deployed by / how to deploy:** Hemanth Karuturi, through the GitHub Actions pipeline on push to `main`
**Support (first contact, escalation, hours):** Hemanth Karuturi. No separate escalation or hours.

## Next three recommended actions
1. Decide on the GW103 warning: send the drafted GroundWork feedback, or accept leaving the strict check open.
2. Review the diff, then commit and push to `main` when ready (not done yet).
3. Watch the first deploy and open a large list (for example the 10,000-record sample) once on the live site.
