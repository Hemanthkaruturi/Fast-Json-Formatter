---
id: 001-json-validator
spec: spec.md
spec_version: 84f9f84177c2082de38637fc9385094539a4eb9642ac60aa59304f239981c5d6
created: 2026-12-04
---

# Plan: JSON validator

<!-- HOW. Cite the spec's requirement ids (FR-n, NFR-n) for every decision. The spec owns what the
user sees; this file owns the mechanism. Never restate a requirement, an acceptance criterion or the
spec's failure behaviour: cite its id. The RFC owns the constitution check. -->

## 1. Approach
One pass over the input bytes, in Rust, with no tree of values built in memory. A small scanner walks the
bytes once. It checks the grammar, counts top-level items, and keeps a set of key hashes for each open object
to find repeated keys (FR-3, FR-4, FR-7). Working on bytes and not building values keeps memory low (NFR-2)
and speed high (NFR-1). The browser reads the file and hands the bytes to the Rust code. Nothing is sent over the
network (FR-8), and nothing is logged or kept (FR-9).

## 2. Affected modules and files
Layout: web profile, code root `src/` (switched from library during the build; see ARCHITECTURE.md). Rust core in `src/core/` (role core); the wasm wrapper in `src/wiring/` (role wiring); the page in `src/pages/` (role pages).
- `Cargo.toml` (root) — crate `jsonformatter-core`, library path `src/core/lib.rs`; a workspace listing `src/wiring`. Role: build config.
- `src/core/lib.rs` — public entry: `validate(bytes) -> Report`. Role: core (pure, no I/O, no env).
- `src/core/scanner.rs` — the one-pass scanner: grammar, line and column, top-level count, repeated-key detection. Role: core.
- `src/core/report.rs` — the `Report` type: `Valid { size, top_level_items, repeated_keys }` or `Invalid { line, column, message }`. Role: core.
- `src/wiring/Cargo.toml` and `src/wiring/lib.rs` — WebAssembly wrapper: converts `Report` to a JavaScript object. Role: wiring (thin). Built output goes to `src/pages/pkg/` (git-ignored).
- `tests/browser/` — Playwright browser tests and `serve.mjs`, a dependency-free static server for `src/pages`. `playwright.config.ts` and `package.json` at the root.
- `tests/perf/large_input.rs` — the timing and memory check for the 100 MB input (run by hand).
- `src/pages/index.html`, `src/pages/main.js`, `src/pages/style.css` — the page: input, file pick (refuses over 100 MB before reading, FR-6), result panel (FR-10). Role: pages (thin UI).
- `connectors/` — not used: the validator talks to no outside system.
- `config/` — not used: no settings are read.
- `tests/data/sample-10000-records.json` — test file copied from the source named in the RFC.
- `tests/` — browser tests (Playwright) and fixture tests.

Note: the web layout has no prompts role; the earlier `prompts/` folder was removed.

## 3. Data model and migrations
None. The validator keeps nothing between checks.

## 4. Interfaces and contracts
- Rust, core: `validate(bytes: &[u8]) -> Report`. Input is the raw bytes of the text or file.
- WebAssembly wrapper: `validate(bytes: Uint8Array) -> object` with fields `kind` ("valid", "invalid", "empty" or "too_large") and `ok` (true only for "valid"). For valid input also `size_bytes`, `top_level_items`, `repeated_keys: [{key, line}]`; for invalid input also `line`, `column`, `message`. This replaces the "text plus options" wording in ARCHITECTURE.md (see §7).
- Core result (built): `Report` has four cases: `Valid`, `Invalid`, `Empty` (FR-5) and `TooLarge` (FR-6). The first draft listed only the first two; the other two were added while building (T003, T010).
- Column and line: both start at 1. Column counts characters (UTF-8 code points), not bytes, so AC-2 gives column 9.
- Top-level item count (FR-3): object → number of keys; array → number of elements; plain value → 1.
- Whitespace: space, tab, line feed and carriage return only (JSON's own set). Input made only of these is "Empty input" (FR-5).
- A leading UTF-8 byte-order mark is skipped, not counted as an error (FR-11).
- No CONTRACTS entry: one repo.

## 5. Failure modes and edge cases
- Grammar error (FR-4): the scanner stops at the first error and returns its line and column. Message names the problem in a few words.
- Input that is not valid UTF-8: reported as invalid at the first bad byte (FR-12).
- Empty or whitespace-only input (FR-5): returns the "Empty input" error before scanning.
- Input over 100 MB (FR-6): refused in the browser by file size before reading. The core also refuses it, as a second guard, so a caller cannot bypass the limit.
- Repeated key (FR-7): the key is recorded by hash per open object; a second occurrence returns a warning with the key's line. Keys are compared by their decoded text, so `"a"` and `"a"` are the same key. Hash collisions are checked by comparing the bytes before reporting.
- Memory pressure (NFR-2): the input is held once in WebAssembly memory. The core keeps only the key hashes of open objects; no copy of the input is made.
- Read failure in the browser (spec §7): the page shows the message and does nothing else.
- Opened file of 5 MB or less (FR-13): the page reads its text on open and fills the input box, only if it is still the latest file opened. Larger files leave the box empty. The check still reads the whole file from the opened file, not from the box.
- Panics: the Rust code must not panic on any input. Any unexpected state is an error result, not a crash.

## 6. Test strategy
- Unit tests in Rust (`cargo test`): grammar cases; line and column for each error kind; top-level counts for object, array and plain values; repeated keys including escaped keys; BOM and whitespace-only input; invalid UTF-8.
- Fuzz-style test (`cargo test`): random byte inputs must never panic and must always return a result.
- Fixture test: `tests/data/sample-10000-records.json` returns Valid with 10,000 top-level items (AC-1).
- Speed and memory test: a generated 100 MB input (created by the test, not committed) must finish under 1 second in release build and stay under 500 MB (NFR-1, NFR-2, AC-7). This is run on the reference laptop (spec NFR-1); CI may only report it.
- Browser tests (Playwright, `npx playwright test`) in current Chromium: paste, file open, result panel, refusal over 100 MB, keyboard use, no network request carrying input (AC-1 to AC-8, AC-10, AC-11).
- Cannot be automated fully: the WCAG AA contrast check is run with a contrast tool on the final colours; the visible focus marker is checked by hand (manual test steps 7 in the spec).

## 7. Rollout and rollback
- Rollout: the page is published by the pipeline in ARCHITECTURE.md (GitHub Actions to GitHub Pages) after all gates pass.
- Rollback: redeploy the previous good commit. No data to migrate.
- Doc updates needed after this plan is approved: ARCHITECTURE.md §4 (validate takes bytes, not text plus options) and the layout note in `CODEMAP.md` once folders hold code.
