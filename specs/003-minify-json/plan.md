---
id: 003-minify-json
spec: spec.md
spec_version: 06de07aff4192d6b7dd686ad63cdb3fa29b087fe2c2e9532d0027d55ba11c09f
created: 2026-12-04
---

# Plan: Minify JSON

## 1. Approach
Minify uses the same single pass as the formatter (spec 002). The scanner checks the grammar and copies each token as it
goes. Minify is a second output mode of that pass: it writes no line breaks and no indent, and no space after `:` or `,`.
Strings and all other tokens are copied byte for byte, so spaces inside strings stay (FR-2, FR-3). The validator's rules
apply first, so the same input gives the same error (FR-4). No value tree is built (NFR-2).

## 2. Affected modules and files
Layout: web profile, code root `src/`. Roles follow feature 001 and 002.
- `src/core/scanner.rs` — role core. The output choice becomes one value: no output, minified, or indented with a unit.
  Formatting behaviour does not change; its tests are the guard.
- `src/core/lib.rs` — role core. `check` takes the output choice. `validate` and `format` pass the matching choice.
- `src/core/format.rs` — role core. Passes the indented choice. No change in results.
- `src/core/minify.rs` (new) — role core. `minify(bytes) -> Formatted`. Reuses the `Formatted` result type from format.rs.
- `src/core/tests_minify.rs` (new, test only) — role core tests through `minify`.
- `src/wiring/lib.rs` — role wiring. Adds `minify_json(bytes)`. It shares the failure-object code with `validate` and `format_json`.
- `src/pages/index.html`, `src/pages/main.js` — role pages. Adds a Minify section with its own button, result box, output box and download link. The output and download code is shared with the Format section, not copied.
- `tests/browser/minify.spec.ts` (new) — Playwright tests for AC-1 to AC-9, AC-11 and AC-12.
- `tests/perf/large_input.rs` — adds a native timing and memory check for `minify`.
- `tests/perf/browser_format.mjs` — takes one argument, `format` or `minify`, to choose the button it presses. Same script, no second copy.
- `ARCHITECTURE.md`, `README.md` — doc updates (see §7).
- `connectors/`, `config/` — not used.

## 3. Data model and migrations
None. The output is kept in memory until the user downloads it or leaves the page.

## 4. Interfaces and contracts
- Core: `pub fn minify(bytes: &[u8]) -> Formatted`. Same four results as `format`: `Output`, `Invalid`, `Empty`, `TooLarge`.
- Wiring: `minify_json(bytes: Uint8Array)`. Success: `{ kind: "minified", ok: true, output: Uint8Array }`. Failure: the same objects as `validate` (`invalid`, `empty`, `too_large`).
- Page: the output box shows the text when it is 5 MB or less (FR-5). Above that it shows "too large to show" and only the download (FR-6).
- Download name (FR-7): built on the page. It removes a trailing `.json` (any case), then adds `.min.json`. Pasted text is `minified.json`. The name rule is the formatter's rule with a different suffix, so the page takes the suffix as an argument.
- Output details the spec does not fix: no byte-order mark in the output (as the formatter); no trailing line break.

## 5. Failure modes and edge cases
- Invalid input (FR-4): the validator's failure is returned unchanged.
- Input over 100 MB (FR-8): refused before any work.
- Empty or whitespace-only input: returns `Empty` before any work.
- Result over 5 MB (FR-6): the output is kept for download. The page only skips the text box.
- Output size: minified output is never bigger than the input, so the output buffer is reserved at the input size (the formatter reserves twice that).
- Memory (NFR-2): the input is copied into WebAssembly memory once and the output once. The peak is measured (§6).

## 6. Test strategy
- Core unit tests (`cargo test`, `tests_minify.rs`): the AC-1 example; spaces inside strings kept (AC-2); numbers kept (AC-3); repeated keys in order (AC-4); empty containers; BOM dropped; invalid input gives the validator's line and column; empty input; 100 MiB + 1 refused; a random round trip: the minified output equals the input with the same whitespace removed outside strings, and it is still valid.
- Formatter guard: the existing formatter tests must still pass after the output-mode change (§2).
- Native timing and memory (`cargo test --release --test perf minify_ -- --ignored --nocapture`): 100 MB minified under 1 second natively (stricter than the browser target), peak under 500 MB.
- Browser tests (Playwright, `tests/browser/minify.spec.ts`): default output; string spaces kept; numbers kept; repeated key; invalid input; 5 MB or less shown; over 5 MB "too large" with download; download names; 100 MB refused; no network request carries the input; keyboard path.
- Browser speed (NFR-1): `node tests/perf/browser_format.mjs minify` (hand run, page served). Its result goes in evals.md.
- Cannot be automated fully: visible focus and WCAG AA contrast on the new controls are checked by hand (spec §8 step 6).

## 7. Rollout and rollback
- Rollout: the same pipeline as features 001 and 002 (GitHub Actions to GitHub Pages) after all gates pass. The workflow file needs no change: it already builds and publishes the whole `src/pages` folder.
- Rollback: redeploy the previous commit. No data to migrate.
- Risk, decided in advance: if the browser time misses the 2-second target, the response goes back to the user as a decision, as for the formatter (ADR-0001). The spec is not changed quietly.
- Doc updates after approval: ARCHITECTURE.md §4 (minify call) and README.md (feature list, limits, how to run the browser speed check for minify). Run `groundwork.py confirm ARCHITECTURE.md` after the change.
