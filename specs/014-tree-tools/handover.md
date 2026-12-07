# Handover — Tree Tools

> Repo-local facts for one spec, kept in `specs/NNN-slug/handover.md`. A handover is a snapshot:
> lasting facts live in ARCHITECTURE.md, the contracts and the decision record — link, don't copy.

**Status:** open
**RFC:** [RFC-0010](../../DECISIONS/RFC-0010-tree-tools.md) — rationale, rejected alternatives and the four decisions taken during the build (interview rows 14 to 18) live there.
**Cross-repo handover:** none — internal RFC.

## What this repo changed
- Core: new `src/core/tree_tools.rs` (search, reveal, first rows, path) and `src/core/tests_tree_tools.rs`; `tree.rs` shares `scan` and `child_indexes` with it; `lib.rs` exports.
- Wiring: `src/wiring/lib.rs` adds `tree_search_json`, `tree_reveal_json`, `tree_first_json`, `tree_path_json`.
- Page: new `src/pages/tree-tools.js`; `tree.js` (hooks `onRows`/`onChoose`, `revealRow`, `drawFirstRows`, `collapseAll`, clicked values become the active row); `main.js`, `index.html`, `tree.css`.
- Tests: new `tests/browser/tree-tools.spec.ts`; `tests/perf/browser_format.mjs` gains a `tree-tools` mode.
- Docs: README, ARCHITECTURE.md (API and page notes), CODEMAP.md. The lasting picture is in [ARCHITECTURE.md](../../ARCHITECTURE.md).

## State: done / in progress / deliberately deferred
- Done: every task; evals passed, the hand test and speed check by Hemanth Karuturi on 2026-12-07 included.
- Not checked by ear: the screen-reader announcement of the count and copy result; the user accepted the automated live-region check.
- Deferred by the RFC (§9): tools in the graph, regex or case options, filtering to matches.

## Contracts used or provided
None across repos. The four wasm calls are described in ARCHITECTURE.md (Boundaries).

## Known limitations and edge cases
- Going to a match inside a list of tens of thousands of items takes seconds (about 4 s for 76,000 records here), because opening a row shows all its children (spec 004). The count shows first, within 0.5 s. A virtual list would fix both; it was offered and not chosen.
- Every tool call rescans the input (about 50-150 ms for 5 MB). Arrow keys through rows rescan for each path.
- Text whose lower case has a different length (for example `İ`) counts as a match but is not marked.
- A match beyond a value's 80-character cut is counted and focused but not marked until "Show the whole value".
- The path line keeps its space while hidden: showing it on a row's mouse-down moved the tree under the pointer and the click landed on another row.
- `content-visibility: auto` on rows was tried for speed and made search 52 s; do not add it back.

## How to run, test and deploy
- Run: `wasm-pack build src/wiring --target web --out-dir ../pages/pkg`, then `node tests/browser/serve.mjs`, open http://localhost:4173.
- Test: `groundwork.py verify`; this feature alone: `cargo test -p jsonformatter-core tree_tools` and `npx playwright test -c tests/browser/playwright.config.ts tree-tools`.
- Speed (by hand, page served): `node tests/perf/browser_format.mjs tree-tools`.
- Deploy: push to `main` (GitHub Pages workflow).

## Ownership and support
**Owner:** Hemanth Karuturi
**Requested by:** Hemanth Karuturi
**Implemented by:** Hemanth Karuturi (via claude-code)
**Deployed by / how to deploy:** not deployed yet; push to `main`
**Support (first contact, escalation, hours):** Hemanth Karuturi

## Next three recommended actions
1. Commit and deploy (nothing is committed yet).
2. Listen once with a screen reader to the count and copy result.
3. If slow reveals in big lists bother users, open an RFC for a virtual tree list.
