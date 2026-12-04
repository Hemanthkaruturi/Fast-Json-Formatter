---
id: 002-format-json
spec: spec.md
created: 2026-12-04
spec_version: bde8b3b8922caa5374e1df60a22b4d706548a856c8f3550c2c6f670a088e95cf
---

# Plan: Format JSON

## 1. Approach
Formatting first runs the validator's check (`validate` from feature 001), so the same input gives the same error (FR-1, FR-4). Only then a second pass copies the input to the output and changes whitespace only (FR-3). Strings and every other token (numbers, `true`, `false`, `null`) are copied byte for byte, so number text, key text and key order stay as they were, including repeated keys. The pass drops the input's whitespace, writes a line break and indent after `{`, `[` and `,`, and writes a line break and indent before a closing `}` or `]`. Empty `{}` and `[]` stay on one line. No value tree is built, which keeps memory down (NFR-2). Running in the browser keeps the input on the device (FR-9).

## 2. Affected modules and files
Layout: web profile, code root `src/` (see ARCHITECTURE.md). Roles are the same as feature 001.
- `src/core/format.rs` (new) — role core. The `Indent` choice (two spaces, four spaces, tab), the `Formatted` result, and the one-pass whitespace writer.
- `src/core/lib.rs` — role core. Adds the `format` module and re-exports its public types. `validate` is unchanged.
- `src/core/tests_format.rs` (new, test only) — role core tests, through the public `format` function.
- `src/wiring/lib.rs` — role wiring. Adds `format_json(bytes, indent)`. It reads the indent name once, at entry, and refuses any name other than `"2"`, `"4"` or `"tab"`. It shares the failure-object code with `validate` instead of copying it.
- `src/pages/index.html`, `src/pages/main.js`, `src/pages/style.css` — role pages. Adds the indent choice (default 2 spaces), a Format button, an output box, and a download control. The page uses `textContent` only for input-derived text (FR-4 display reuses the validator's `show`).
- `tests/browser/format.spec.ts` (new) — Playwright tests for AC-1 to AC-8, AC-11 and AC-12.
- `tests/perf/large_input.rs` — adds a release timing and memory check for `format` on 100 MB (AC-10 in the core).
- `tests/perf/browser_format.mjs` (new) — a hand-run Playwright script. It builds a 100 MB input in the page, presses Format, and prints the time (spec §8 step 7). It is outside `tests/browser/`, so it does not run with the suite.
- `ARCHITECTURE.md` — §4 gains the format call and the download (doc update, see §7).
- `README.md` — the feature list and limits (doc update in the same change).
- `connectors/`, `config/` — not used. The format step talks to no outside system.

## 3. Data model and migrations
None. The output lives in memory until the user downloads it or leaves the page. Nothing is stored (CONSTITUTION).

## 4. Interfaces and contracts
- Core: `pub enum Indent { TwoSpaces, FourSpaces, Tab }` and `pub fn format(bytes: &[u8], indent: Indent) -> Formatted`.
- Core result: `Formatted::Output(Vec<u8>)`, or `Invalid { line, column, message }`, `Empty` and `TooLarge`, which mirror `Report` (FR-4, FR-8).
- Wiring: `format_json(bytes: Uint8Array, indent: string)`. For success it returns `{ kind: "formatted", ok: true, output: Uint8Array }`. For failure it returns the same objects as `validate` (`invalid`, `empty`, `too_large`), with `ok: false`. An unknown indent name throws.
- Page: the output box shows the result only when `output.byteLength` is 5 MB or less (FR-5). Above that it shows "too large to show" and offers only the download (FR-6).
- Output format details the spec does not fix: one space after `:`, no space before `:` or `,`, line feed (`\n`) line breaks, no trailing line break, and no byte-order mark in the output (the mark is not part of the value).
- Download (FR-7): the file name is built on the page. It removes a trailing `.json` (any case), then adds `.formatted.json`. Pasted text is named `formatted.json`. The download uses a temporary object URL, revoked after the click.
- No CONTRACTS entry: one repo.

## 5. Failure modes and edge cases
- Invalid input: `format` returns the validator's failure unchanged, so the line, column and message match feature 001 (FR-4).
- Input over 100 MB: `format` refuses it before any work, as `validate` does (FR-8).
- Empty or whitespace-only input: returns `Empty` before any work.
- Result over 5 MB (FR-6): the output is still built and kept for download. The page only skips the text box.
- The second pass sees only input that the validator accepted. If it meets a byte it did not expect, it returns `Invalid` with a fixed message and does not panic. It must never panic on any input.
- Memory (NFR-2): the output is written into one buffer that is reserved up front from the input size times a factor. The buffer may grow. The peak is the input plus the output, plus one copy made when the bytes move to the page. The peak is measured (§6). If it is over 500 MB, the copy is removed (see §7).
- Read failure in the browser: as feature 001 (the page shows the message).

## 6. Test strategy
- Core unit tests (`cargo test`, in `tests_format.rs`): one case per indent choice; numbers with `1.0`, `1e3` and `-0.50` unchanged; repeated keys in order; escaped strings copied unchanged; empty `{}` and `[]`; nested arrays and objects; a BOM dropped; invalid input returns the validator's line and column; empty input; a fuzz-style case that random valid JSON round-trips to the same values when re-read by `validate` (keeps values unchanged).
- Core timing and memory (`cargo test --release --test perf -- --ignored --nocapture`): format a generated 100 MB input and report time and peak memory. The native target is under 1 second (stricter than the browser target in NFR-1, which is 2 seconds).
- Browser tests (Playwright, `tests/browser/format.spec.ts`): default indent; each indent choice; invalid input shows the error and no output; output box shows at 5 MB or less; "too large" message above 5 MB with the download still offered; file name rule (`data.json` to `data.formatted.json`, pasted text to `formatted.json`); 100 MB refusal; no network request carries the input (AC-11); keyboard-only path (AC-12).
- Browser speed (AC-10, NFR-1): `tests/perf/browser_format.mjs` (hand run). Its result is recorded in evals.md.
- Cannot be automated fully: the visible focus marker and WCAG AA contrast on the new controls are checked by hand (spec §8 step 6) and with the contrast check used in feature 001.

## 7. Rollout and rollback
- Rollout: the same pipeline as feature 001 (GitHub Actions to GitHub Pages) after all gates pass.
- Rollback: redeploy the previous commit. No data to migrate.
- Risk, decided in advance: the browser speed target (NFR-1) includes validation and formatting. If the measured time is over the target, the fix is to merge the two passes into one. That changes the design, so it goes back to the user as a decision and the spec is not changed quietly.
  - 2026-12-04: the browser run on this machine took 2.12 s (validation 638 ms of a 1055 ms format call). The user chose to merge the passes. The scanner now writes the output while it checks, so there is one pass. The spec is unchanged. A timing breakdown script is added for development use only, with no page change.
- Risk, decided in advance: if peak memory is over 500 MB (NFR-2), the copy into the page is removed (the page reads the wasm memory directly, before anything else runs). That also needs a decision, because it changes how the download is built.
- Doc updates after approval: ARCHITECTURE.md §4 (format call and download) and README.md (feature list, limits). Run `groundwork.py confirm ARCHITECTURE.md` after the change.
