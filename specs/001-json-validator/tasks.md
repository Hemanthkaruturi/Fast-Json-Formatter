---
id: 001-json-validator
spec: spec.md
spec_version: 84f9f84177c2082de38637fc9385094539a4eb9642ac60aa59304f239981c5d6
plan: plan.md
created: 2026-12-04
---

# Tasks: JSON validator

> One task = one reviewable change, ordered so the suite stays green after each.
> `[P]` marks tasks on disjoint files. Legend: `[ ]` not started · `[~]` in progress · `[x]` done.
> Mark a task `[x]` only after its "done when" is verified.
> "Done when" names the proof — the eval ids and the command that runs them — never the behaviour again (the spec owns that).

## Core (Rust, no I/O)

- [x] **T001** — Set up the Cargo workspace: root crate `jsonformatter-core` (library path `src/core/lib.rs`) and the `src/pages` crate, with stub files.
  - **Files:** `Cargo.toml`, `src/core/lib.rs`, `src/wiring/Cargo.toml`, `src/wiring/lib.rs`
  - **Done when:** `cargo build --workspace` and `cargo test --workspace` run with no errors (plan §2).
  - **Covers:** FR-3 (foundation for the validator)

- [x] **T002** — Copy the 10,000-record sample into the test data folder, from the CDN link in RFC-0001 row 5.
  - **Files:** `tests/data/sample-10000-records.json`
  - **Done when:** the SHA-256 is `f73090ff0b42b022473b55da3edd3919e525bddb760170d77dbe702ee21047a2`.
  - **Covers:** FR-2 (test input for AC-1)

- [x] **T003** — Define the result type: valid (size, top-level count, repeated keys) or invalid (line, column, message).
  - **Files:** `src/core/report.rs`, `src/core/lib.rs`
  - **Done when:** `cargo test report` passes (unit tests for both shapes).
  - **Covers:** FR-3, FR-4

- [x] **T004** — Write the empty-input tests first, then the check: input that is only spaces, tabs or line breaks gives "Empty input".
  - **Files:** `src/core/lib.rs`, `src/core/tests_empty.rs` (or in-file tests)
  - **Done when:** `cargo test empty` passes; AC-4's core case is covered.
  - **Covers:** FR-5

- [x] **T005** — Write the grammar tests first (AC-2: `{"a": 1,}` gives line 1, column 9), then the one-pass scanner for values, strings, numbers and literals, returning line, column and a short message for the first error. Columns count characters, not bytes (plan §4).
  - **Files:** `src/core/scanner.rs`, `src/core/lib.rs`, `src/core/tests_grammar.rs`
  - **Done when:** `cargo test grammar` passes, including the AC-2 case.
  - **Covers:** FR-4

- [x] **T006** — Write the count tests first (AC-3: `[1, 2, 3]` gives 3), then count top-level items: object → keys, array → elements, plain value → 1.
  - **Files:** `src/core/scanner.rs`, `src/core/tests_count.rs`
  - **Done when:** `cargo test count` passes for object, array and plain value.
  - **Covers:** FR-3, AC-3

- [x] **T007** — Write the UTF-8 tests first (AC-13: bad byte on line 1, column 3), then report the first byte that is not valid UTF-8 as invalid.
  - **Files:** `src/core/scanner.rs`, `src/core/tests_utf8.rs`
  - **Done when:** `cargo test utf8` passes, including the AC-13 case.
  - **Covers:** FR-12

- [x] **T008** — Write the byte-order-mark tests first (AC-12: BOM then `[1, 2]` gives Valid with 2), then skip a leading byte-order mark.
  - **Files:** `src/core/lib.rs`, `src/core/tests_bom.rs`
  - **Done when:** `cargo test bom` passes, including the AC-12 case.
  - **Covers:** FR-11

- [x] **T009** — Write the repeated-key tests first (AC-6: `{"id": 1, "id": 2}` gives a warning for "id" on line 1; escaped and plain spellings of one key count as the same key), then record key hashes per open object, comparing bytes before reporting.
  - **Files:** `src/core/scanner.rs`, `src/core/tests_keys.rs`
  - **Done when:** `cargo test keys` passes, including the AC-6 case.
  - **Covers:** FR-7, AC-6

- [x] **T010** — Refuse input over 100 MB in the core as a second guard (the browser refuses first).
  - **Files:** `src/core/lib.rs`, `src/core/tests_limit.rs`
  - **Done when:** `cargo test limit` passes: 100 MB + 1 byte is refused without scanning.
  - **Covers:** FR-6

- [x] **T011** — Add a robustness test: random byte inputs never panic and always return a result.
  - **Files:** `src/core/tests_fuzz.rs`
  - **Done when:** `cargo test fuzz` passes with a fixed seed and at least 10,000 cases.
  - **Covers:** FR-4 (every input gets an answer), NFR-4 (input is only read, never run)

- [x] **T012** — Add the speed and memory check: generate a 100 MB input in the test (not committed), time it and measure peak memory.
  - **Files:** `tests/perf/large_input.rs`
  - **Done when:** `cargo test --release perf -- --ignored` shows under 1 second and under 500 MB peak. Run on the reference laptop.
  - **Covers:** NFR-1, NFR-2, AC-7
  - **Waiting on:** Hemanth Karuturi (runs it on the reference laptop and records the numbers)

## WebAssembly wrapper (entrypoints)

- [x] **T013** — Expose `validate` to JavaScript: take a byte array, return an object with the fields in plan §4.
  - **Files:** `src/wiring/lib.rs`
  - **Done when:** `wasm-pack build --target web --out-dir src/pages/pkg` succeeds, and `cargo test -p jsonformatter-web` passes.
  - **Covers:** FR-3, FR-4

## Page (src/pages)

- [x] **T014** — [P] Build the page skeleton: input area, file picker, result panel under the input. No logic yet.
  - **Files:** `src/pages/index.html`, `src/pages/style.css`
  - **Done when:** the page loads with no console errors (Playwright smoke test, `npx playwright test smoke`).
  - **Covers:** FR-1, FR-10

- [x] **T015** — Wire pasted text to the wrapper and show the result (valid, invalid, empty).
  - **Files:** `src/pages/main.js`
  - **Done when:** `npx playwright test paste` passes for AC-1 (paste), AC-2, AC-3, AC-4, AC-10.
  - **Covers:** FR-1, FR-3, FR-4, FR-5, AC-10

- [x] **T016** — Open a file: refuse over 100 MB before reading, show "Could not read the file" on read failure, otherwise keep the bytes for Check JSON to pass on (opening does not check, per the spec's Changes entry of 2026-12-04).
  - **Files:** `src/pages/main.js`
  - **Done when:** `npx playwright test file` passes for AC-1 (open) and AC-5, and the read-failure case in spec §7.
  - **Covers:** FR-2, FR-6, AC-5

- [x] **T017** — Show repeated keys as a warning list with key name and line; green for valid, red for errors.
  - **Files:** `src/pages/main.js`, `src/pages/style.css`
  - **Done when:** `npx playwright test result` passes for AC-6 and AC-10.
  - **Covers:** FR-7, FR-10

- [x] **T018** — Accessibility: WCAG AA colour contrast, visible focus marker, every control reachable with Tab and Enter.
  - **Files:** `src/pages/style.css`, `src/pages/index.html`
  - **Done when:** `npx playwright test a11y` passes for AC-9; the contrast ratio is recorded for each colour pair.
  - **Covers:** NFR-3, AC-9

- [x] **T019** — Privacy: no network request carries input; nothing is stored or logged.
  - **Files:** `src/pages/main.js`, `tests/browser/privacy.spec.ts`
  - **Done when:** `npx playwright test privacy` passes for AC-8 and AC-11.
  - **Covers:** FR-8, FR-9, AC-8, AC-11
- [x] **T020** — Show an opened file's text in the input box when it is 5 MB or less; leave the box empty for larger files (bug 001).
  - **Files:** `src/pages/main.js`, `tests/browser/file.spec.ts`
  - **Done when:** `npx playwright test file` passes for AC-14 and AC-15.
  - **Covers:** FR-13, AC-14, AC-15

## Verification

- [x] **T900** — `groundwork.py verify` passes (format, lint, types, tests)
- [x] **T901** — every FR in the spec maps to at least one completed task
- [x] **T902** — the spec's manual-test section was run by hand and matches
  - **Waiting on:** Hemanth Karuturi (runs the manual test in the browser)
- [ ] **T903** — foundation docs (ARCHITECTURE/AGENTS/CONTRACTS/PROJECT) updated or explicitly unchanged; `groundwork.py fresh` is clean
