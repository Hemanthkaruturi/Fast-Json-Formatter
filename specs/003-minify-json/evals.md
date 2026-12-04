---
id: 003-minify-json
spec: spec.md
spec_version: 06de07aff4192d6b7dd686ad63cdb3fa29b087fe2c2e9532d0027d55ba11c09f
status: passed
created: 2026-12-04
---

# Evaluations: Minify JSON

| ID | Scenario | Input | Expected | Covers | How checked |
| --- | --- | --- | --- | --- | --- |
| E1 | Happy path, minified output | `{"a": 1, "b": [true, null]}` | `{"a":1,"b":[true,null]}` | AC-1 | `cargo test minify_` |
| E2 | Spaces inside a string kept | `{"k": "a  b , c"}` | `{"k":"a  b , c"}` | AC-2 | `cargo test minify_` |
| E3 | Number text kept | `[1.0, 1e3, -0.50]` | `[1.0,1e3,-0.50]` | AC-3 | `cargo test minify_` |
| E4 | Repeated key kept in order | `{"id": 1, "id": 2}` | `{"id":1,"id":2}` | AC-4 | `cargo test minify_` |
| E5 | Empty containers | `{"a": {}, "b": []}` | `{"a":{},"b":[]}` | FR-2 | `cargo test minify_` |
| E6 | Invalid input gives the validator's error | `{"a": 1,}` | Invalid at line 1, column 9, same message as `validate` | AC-5, FR-4 | `cargo test minify_` |
| E7 | Empty input | only spaces and line breaks | Empty; nothing minified | FR-4 | `cargo test minify_` |
| E8 | Byte-order mark dropped | BOM followed by `[1, 2]` | `[1,2]` with no BOM | FR-3 | `cargo test minify_` |
| E9 | One byte over the limit | 100 MiB + 1 byte | TooLarge; nothing minified | FR-8 | `cargo test minify_` |
| E10 | Random round trip | random valid JSON with spaces and line breaks | Output equals the input with the same whitespace removed outside strings; output is valid | FR-2, FR-3 | `cargo test minify_` |
| E11 | Output never bigger than the input | any valid input | Output length is at most the input length | FR-2 | `cargo test minify_` |
| E12 | 100 MB minify in the core | generated 100 MB input, release build | Under 1 second; peak under 500 MB | NFR-1, NFR-2 | `cargo test --release --test perf minify_ -- --ignored --nocapture` on the reference machine |
| E13 | Wiring returns the right objects | valid input; invalid input; too large input | `kind` "minified" with output; invalid object as `validate`; too_large object | FR-4, FR-5, FR-8 | `cargo test --workspace` |
| E14 | Default output in the page | `{"a": 1}` pasted, Minify pressed | Output box shows `{"a":1}` | AC-1 | `npx playwright test minify` |
| E15 | Spaces in strings in the page | `{"k": "a  b"}` pasted, Minify pressed | Output box shows `{"k":"a  b"}` | AC-2 | `npx playwright test minify` |
| E16 | Numbers in the page | `[1.0, 1e3]` pasted, Minify pressed | Output box shows `[1.0,1e3]` | AC-3 | `npx playwright test minify` |
| E17 | Repeated key in the page | `{"id": 1, "id": 2}` pasted, Minify pressed | Output box shows both entries in order | AC-4 | `npx playwright test minify` |
| E18 | Invalid input in the page | `{"a": 1,}` pasted, Minify pressed | Error "line 1, column 9"; no output box; no download | AC-5 | `npx playwright test minify` |
| E19 | Result of 5 MB or less shown | a generated input whose minified output is about 1 MB | Output box shows the text | AC-6 | `npx playwright test minify` |
| E20 | Result over 5 MB not shown | a generated input whose minified output is over 5 MB | Output box says "too large to show"; download still present | AC-7 | `npx playwright test minify` |
| E21 | Download file names | file `data.json`; pasted text | `data.min.json`; `minified.json` | AC-8 | `npx playwright test minify` |
| E22 | 100 MB file refused in the page | 100 MB + 1 byte file | Refused with the validator's message; not minified | AC-9 | `npx playwright test minify` |
| E23 | No network request carries input or output | any valid input minified, network log open | No request body or URL contains the input or output | AC-11 | `npx playwright test minify` |
| E24 | Keyboard path in the page | Tab and Enter only | Minify and download work; focus visible | AC-12 | `npx playwright test minify` |
| E25 | 100 MB minify in the browser | generated 100 MB input | Under 2 seconds on this machine (the reference), Chrome; peak under 500 MB | AC-10 | `node tests/perf/browser_format.mjs minify` (run by Hemanth) |
| E26 | Manual test steps 1 to 4 | as spec §8 steps 1 to 4 | As written in spec §8 | AC-1, AC-2, AC-5 | spec §8 steps 1–4 (by hand) |
| E27 | Manual test step 5 | `tests/data/sample-10000-records.json` | Output box or "too large to show", as the size decides; download named `sample-10000-records.min.json` | AC-6, AC-7, AC-8 | spec §8 step 5 (by hand) |
| E28 | Manual test step 6 | keyboard only | Every control reachable; focus visible; contrast meets WCAG AA | AC-12, NFR-3 | spec §8 step 6 (by hand) |

## Scenario catalogue (things real users will do that nobody wrote down)
- Pasting JSON with tabs and line breaks inside a string value (refused by the validator as invalid; the error should say so).
- Minifying a formatted file that already has spaces inside keys (`"first name"`): the key keeps its space.
- Minifying a file that has a BOM from Windows Notepad: the BOM is dropped from the output.
- Formatting, then minifying the same input: each section keeps its own result; neither clears the other.
- Minifying, then changing the text: the shown result stays as it was until Minify is pressed again.

## Results so far (run on this machine, 2026-12-04)
- E1 to E11 (`cargo test minify_`): pass.
- E13 (`cargo test --workspace`, wiring tests): pass.
- E12 (native, 100 MB): 0.321 s, peak 201 MB. Passes both targets. Reference-machine run still to do (Hemanth).
- E14 to E24 (`npx playwright test minify`): pass, 24 tests. Existing format, paste, file and accessibility tests also pass.
- E25 (browser, 100 MB, `node tests/perf/browser_format.mjs minify`): 1.382 s. Under 2 s. Reference-machine run still to do (Hemanth).
- E26 to E28 (manual steps 1 to 6, run by Hemanth Karuturi): pass. Every step gave the expected result.
- Manual step 7 (100 MB speed, E25): measured on this machine above; the reference-machine run is deferred.
- Decision (Hemanth Karuturi): this machine counts as the reference for E12 and E25. Status set to `passed`.
