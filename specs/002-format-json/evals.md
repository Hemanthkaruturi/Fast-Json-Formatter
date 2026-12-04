---
id: 002-format-json
spec: spec.md
spec_version: bde8b3b8922caa5374e1df60a22b4d706548a856c8f3550c2c6f670a088e95cf
status: passed
created: 2026-12-04
---

# Evaluations: Format JSON

| ID | Scenario | Input | Expected | Covers | How checked |
| --- | --- | --- | --- | --- | --- |
| E1 | Default two-space indent | `{"a":1,"b":[true,null]}` | Lines `{`, `  "a": 1,`, `  "b": [`, `    true,`, `    null`, `  ]`, `}` | AC-1 | `cargo test format_indent` |
| E2 | Four-space indent | same input, four spaces | Same lines, indented by four spaces | AC-2 | `cargo test format_indent` |
| E3 | Tab indent | same input, tab | Same lines, one tab per level | AC-2 | `cargo test format_indent` |
| E4 | Empty containers stay on one line | `{"a":{},"b":[]}` | `"a": {},` and `"b": []` on one line each | FR-2 | `cargo test format_indent` |
| E5 | Number text kept | `[1.0, 1e3, -0.50]` | Output contains `1.0`, `1e3`, `-0.50` unchanged | AC-3 | `cargo test format_keep` |
| E6 | Repeated key kept in order | `{"id": 1, "id": 2}` | Both entries, `1` then `2` | AC-4 | `cargo test format_keep` |
| E7 | Escaped string copied byte for byte | `{"k":"a\"bé"}` | `"a\"bé"` unchanged | FR-3 | `cargo test format_keep` |
| E8 | Round trip keeps values | random valid JSON from the fuzz generator | Output with JSON whitespace removed outside strings equals the input with the same removed | FR-3 | `cargo test format_keep` |
| E9 | Unknown indent name refused | indent `"3"` | The wrapper throws; nothing is formatted | FR-2 | `cargo test --workspace` (wiring tests) |
| E10 | Invalid input gives the validator's error | `{"a": 1,}` | Invalid at line 1, column 9, same message as `validate` | AC-5 | `cargo test format_refusal` |
| E11 | Empty input | only spaces and line breaks | Empty; nothing formatted | FR-4 | `cargo test format_refusal` |
| E12 | One byte over the limit | 100 MiB + 1 byte | TooLarge; nothing formatted | AC-9 | `cargo test format_refusal` |
| E13 | Byte-order mark dropped | BOM followed by `[1]` | Output `[`, `  1`, `]` with no BOM | FR-3 | `cargo test format_refusal` |
| E14 | Default indent in the page | `{"a":1}` pasted, Format pressed, indent untouched | Indent selected is "2 spaces"; output shows two-space indent | AC-1 | `npx playwright test format` |
| E15 | Each indent choice in the page | `{"a":1}` pasted, each choice in turn | Output uses four spaces, then a tab | AC-2 | `npx playwright test format` |
| E16 | Invalid input in the page | `{"a": 1,}` pasted, Format pressed | Error "line 1, column 9"; no output box text; no download control | AC-5 | `npx playwright test format` |
| E17 | Result of 5 MB or less shown | a generated input whose output is about 1 MB | Output box shows the text | AC-6 | `npx playwright test format` |
| E18 | Result over 5 MB not shown | a generated input whose output is about 6 MB | Output box says "too large to show"; download control still present | AC-7 | `npx playwright test format` |
| E19 | 100 MB format in the core | generated 100 MB input, release build | Under 1 second; peak under 500 MB | AC-10 | `cargo test --release --test perf -- --ignored --nocapture` on the reference laptop |
| E20 | Download file names | file `data.json`; file `data.txt`; pasted text | `data.formatted.json`; `data.txt.formatted.json`; `formatted.json` | AC-8 | `npx playwright test format` |
| E21 | No network request carries input or output | any valid input formatted, network log open | No request body or URL contains the input or the output | AC-11 | `npx playwright test format` |
| E22 | 100 MB format in the browser | generated 100 MB input | Under 2 seconds on the reference laptop, Chrome | AC-10 | `node tests/perf/browser_format.mjs` (run by Hemanth) |
| E23 | Manual test steps 1 to 4 | as spec §8 steps 1 to 4 | As written in spec §8 | AC-1, AC-2, AC-5 | spec §8 steps 1–4 |
| E24 | Manual test step 5 | sample file `tests/data/sample-10000-records.json` | Output box or "too large to show", as the size decides; download named `sample-10000-records.formatted.json` | AC-6, AC-7, AC-8 | spec §8 step 5 |
| E25 | Manual test step 6 | keyboard only | Every control reachable; focus visible | AC-12 | spec §8 step 6 |
| E26 | 100 MB file refused in the page | 100 MB + 1 byte file | Refused; not formatted; message shown | AC-9 | `npx playwright test format` |
| E27 | Keyboard path in the page | Tab and Enter only | Indent chosen, formatted, downloaded; focus visible; contrast meets WCAG AA | AC-12 | `npx playwright test format` |
