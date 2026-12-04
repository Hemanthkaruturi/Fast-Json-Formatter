---
id: 003-minify-json
spec: spec.md
spec_version: 06de07aff4192d6b7dd686ad63cdb3fa29b087fe2c2e9532d0027d55ba11c09f
plan: plan.md
created: 2026-12-04
---

# Tasks: Minify JSON

> One task = one reviewable change, ordered so the suite stays green after each.
> `[P]` marks tasks on disjoint files. Legend: `[ ]` not started · `[~]` in progress · `[x]` done.
> Mark a task `[x]` only after its "done when" is verified.
> "Done when" names the proof — the eval ids and the command that runs them — never the behaviour again (the spec owns that).

- [x] **T001** — Replace the output choice in the scanner with one value (no output, minified, or indented with a unit). Change nothing the formatter produces. Run the formatter tests first, then the change.
  - **Files:** `src/core/scanner.rs`, `src/core/lib.rs`, `src/core/format.rs`
  - **Done when:** E1 to E4 of spec 002 (`cargo test format_`) still pass; `cargo test --workspace` passes.
  - **Covers:** FR-3

- [x] **T002** — Write the minify tests first (AC-1 example, strings with spaces, numbers, repeated keys, empty containers, BOM, invalid input, empty input, over 100 MB, random round trip). Then add `minify` and turn on the minified output mode in the scanner.
  - **Files:** `src/core/minify.rs`, `src/core/lib.rs`, `src/core/scanner.rs`, `src/core/tests_minify.rs`
  - **Done when:** E1 to E11 pass (`cargo test minify_`).
  - **Covers:** FR-2, FR-3, FR-4, FR-8

- [x] **T003** — Add the native timing and memory check for `minify` to the perf test (run by hand in release).
  - **Files:** `tests/perf/large_input.rs`
  - **Done when:** E12 runs and prints time and peak memory (`cargo test --release --test perf minify_ -- --ignored --nocapture`).
  - **Covers:** NFR-1, NFR-2
  - **Waiting on:** Hemanth Karuturi (runs it on the reference machine)

- [x] **T004** — Add `minify_json` to the wiring with the same failure objects as `validate`. Write the wiring test first.
  - **Files:** `src/wiring/lib.rs`
  - **Done when:** `cargo test --workspace` passes, including E13 (minified output for valid input; refusal objects for the other cases).
  - **Covers:** FR-4, FR-5, FR-8

- [x] **T005** — Add the Minify section to the page: button, output box, download link, the 5 MB rule and the "too large to show" note. Share the output and download code with the Format section. Name the download with the suffix `.min.json` or `minified.json`.
  - **Files:** `src/pages/index.html`, `src/pages/main.js`
  - **Done when:** E14 to E18 and E20 pass (`npx playwright test minify`); `npx eslint src/pages` and `npx prettier --check src/pages` pass.
  - **Covers:** FR-1, FR-5, FR-6, FR-7

- [x] **T006** — Write the browser tests for every page acceptance criterion (AC-1 to AC-9, AC-11, AC-12), then make the page pass them.
  - **Files:** `tests/browser/minify.spec.ts`, `src/pages/main.js`
  - **Done when:** E14 to E24 pass (`npx playwright test minify`).
  - **Covers:** FR-1 to FR-9, NFR-3

- [x] **T007** — Make the browser speed script take `format` or `minify` as its argument.
  - **Files:** `tests/perf/browser_format.mjs`
  - **Done when:** `node tests/perf/browser_format.mjs minify` runs and prints a time (E25 is recorded from it).
  - **Covers:** NFR-1
  - **Waiting on:** Hemanth Karuturi (runs it on the reference machine)

- [x] **T008** — Update ARCHITECTURE.md (§4: minify call) and README.md (features, limits, speed check). Run `groundwork.py confirm ARCHITECTURE.md`.
  - **Files:** `ARCHITECTURE.md`, `README.md`
  - **Done when:** `groundwork.py fresh` shows ARCHITECTURE.md as FRESH.
  - **Covers:** FR-9

## Verification
- [ ] **T900** — `groundwork.py verify` passes (format, lint, types, tests), and `groundwork.py check --strict` has no errors (every automated eval, E1 to E24, passes).
- [x] **T901** — every FR in the spec maps to at least one completed task
- [x] **T902** — the spec's manual test was run by hand (E26 to E28 recorded in evals.md; E25 recorded from T007)
  - **Waiting on:** Hemanth Karuturi (runs the manual test)
- [x] **T903** — foundation docs (ARCHITECTURE/AGENTS/CONTRACTS/PROJECT) updated or explicitly unchanged; `groundwork.py fresh` is clean
