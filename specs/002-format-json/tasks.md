---
id: 002-format-json
spec: spec.md
spec_version: bde8b3b8922caa5374e1df60a22b4d706548a856c8f3550c2c6f670a088e95cf
plan: plan.md
created: 2026-12-04
---

# Tasks: Format JSON

> One task = one reviewable change, ordered so the suite stays green after each.
> `[P]` marks tasks on disjoint files. Legend: `[ ]` not started · `[~]` in progress · `[x]` done.
> Mark a task `[x]` only after its "done when" is verified.
> "Done when" names the proof: the eval ids and the command that runs them, never the behaviour again.

## Core (Rust, no I/O)

- [x] **T001** — Write the tests first for refusal and failure cases (input over 100 MB, empty input, invalid input returns the validator's line and column). Then add the `format` entry point, the `Indent` choice and the `Formatted` result, reusing `validate` for the checks.
  - **Files:** `src/core/format.rs`, `src/core/lib.rs`, `src/core/tests_format.rs`
  - **Done when:** E10 to E13 pass (`cargo test format_refusal`).
  - **Covers:** FR-1, FR-4, FR-8

- [x] **T002** — Write the tests first for the indent output (two spaces, four spaces, tab; `:` with one space after; empty `{}` and `[]` kept on one line). Then write the one-pass whitespace writer.
  - **Files:** `src/core/format.rs`, `src/core/tests_format.rs`
  - **Done when:** E1 to E4 pass (`cargo test format_indent`).
  - **Covers:** FR-2, FR-3

- [x] **T003** — Write the tests first for value preservation: numbers `1.0`, `1e3`, `-0.50` unchanged; repeated keys in order; escaped strings copied byte for byte; a fuzz-style round trip. Then make the writer pass them.
  - **Files:** `src/core/format.rs`, `src/core/tests_format.rs`
  - **Done when:** E5 to E8 pass (`cargo test format_keep`).
  - **Covers:** FR-3

- [x] **T004** — Add the 100 MB timing and memory check for `format` to the perf test (run by hand in release).
  - **Files:** `tests/perf/large_input.rs`
  - **Done when:** E19 runs and prints time and peak memory (`cargo test --release --test perf -- --ignored --nocapture`).
  - **Covers:** NFR-1, NFR-2
  - **Waiting on:** Hemanth Karuturi (runs it on the reference laptop)

## Wiring (WebAssembly)

- [x] **T005** — Write the wiring tests first (indent names `"2"`, `"4"`, `"tab"`; unknown name refused; success and failure objects). Then add `format_json`, sharing the failure-object code with `validate`.
  - **Files:** `src/wiring/lib.rs`
  - **Done when:** `cargo test --workspace` passes, including E9 (unknown indent name refused).
  - **Covers:** FR-2, FR-4, FR-5

## Page

- [x] **T006** — Add the indent choice (default 2 spaces), the Format button, the output box, and the download control to the page. Show the output only at 5 MB or less; show "too large to show" above that and keep the download. Build the download name with the FR-7 rule.
  - **Files:** `src/pages/index.html`, `src/pages/main.js`, `src/pages/style.css`
  - **Done when:** E14 to E18 and E20 pass (`npx playwright test format`), and the page passes `npx eslint src/pages` and `npx prettier --check src/pages`.
  - **Covers:** FR-1, FR-5, FR-6, FR-7, NFR-3

- [x] **T007** — Write the browser tests first for every acceptance criterion in the page (AC-1 to AC-8, AC-11, AC-12), then make the page pass them.
  - **Files:** `tests/browser/format.spec.ts`, `src/pages/main.js`
  - **Done when:** E14 to E18, E20, E21, E26 and E27 pass (`npx playwright test format`).
  - **Covers:** FR-1 to FR-9, NFR-3

- [x] **T008** — Write the hand-run browser speed script: it builds a 100 MB input in the page, presses Format, and prints the time.
  - **Files:** `tests/perf/browser_format.mjs`
  - **Done when:** the script runs and prints a time (E22 is recorded from it).
  - **Covers:** NFR-1
  - **Waiting on:** Hemanth Karuturi (runs it on the reference laptop)

## Documents

- [x] **T009** — Update ARCHITECTURE.md (§4: format call and download) and README.md (features and limits). Run `groundwork.py confirm ARCHITECTURE.md`.
  - **Files:** `ARCHITECTURE.md`, `README.md`
  - **Done when:** `groundwork.py fresh` shows ARCHITECTURE.md as FRESH.
  - **Covers:** FR-9

## Closing

- [x] **T900** — Run `groundwork.py verify` and `groundwork.py check --strict`; fix every failure.
  - **Files:** none
  - **Done when:** `groundwork.py verify` passes with no failures, and `check --strict` reports 0 errors (every automated eval, E1 to E21, E26 and E27, passes).
  - **Covers:** NFR-3, NFR-4

- [x] **T901** — Run the spec's manual test by hand, and record the result in evals.md (E23 to E25).
  - **Files:** `specs/002-format-json/evals.md`
  - **Done when:** E23 to E25 are recorded as passed or failed.
  - **Covers:** FR-1 to FR-9
  - **Waiting on:** Hemanth Karuturi
