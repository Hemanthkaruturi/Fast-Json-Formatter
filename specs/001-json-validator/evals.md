---
id: 001-json-validator
spec: spec.md
spec_version: 84f9f84177c2082de38637fc9385094539a4eb9642ac60aa59304f239981c5d6
status: not-run
created: 2026-12-04
---

# Evaluations: JSON validator

<!-- How we will know it is right — written BEFORE the code. Expected inputs, edge cases, and
the unplanned ones (empty, huge, hostile, concurrent, repeated). Each row cites an AC/FR and gives
the concrete input and the concrete expected value; it never pastes the AC's sentence. A manual row
cites the step of the spec's Manual test ("spec §8 step 3") instead of repeating it. -->

| ID | Scenario | Input | Expected | Covers | How checked |
| --- | --- | --- | --- | --- | --- |
| E1 | Sample file opens and is valid | `tests/data/sample-10000-records.json` opened as a file, then Check JSON pressed | Valid; size about 1.5 MB; 10000 top-level items | AC-1 | `npx playwright test file` |
| E2 | Missing comma after a trailing comma in an object | `{"a": 1,}` pasted | Error at line 1, column 9 | AC-2 | `cargo test grammar`; spec §8 step 1 |
| E3 | Array of three numbers | `[1, 2, 3]` pasted | Valid; 3 top-level items | AC-3 | `cargo test count`; `npx playwright test paste` |
| E4 | Empty input area | nothing pasted | Error "Empty input" | AC-4 | `cargo test empty`; `npx playwright test paste` |
| E5 | File one byte over the limit | a file of 100 MB + 1 byte | Refused with a message; contents not read | AC-5 | `npx playwright test file`; `cargo test limit` |
| E6 | Object with a repeated key | `{"id": 1, "id": 2}` pasted | Valid; warning naming "id" on line 1 | AC-6 | `cargo test keys`; `npx playwright test result` |
| E7 | 100 MB input speed and memory | generated 100 MB JSON array | Under 1 second; under 500 MB peak | AC-7 | `cargo test --release perf -- --ignored` on the reference laptop; Hemanth runs it |
| E8 | No network request carries input | any valid input checked, network log open | No request body or URL contains the input | AC-8 | `npx playwright test privacy` |
| E9 | Result panel contrast and keyboard use | result panel shown; Tab through controls | WCAG AA contrast; every control reachable and focus visible | AC-9 | `npx playwright test a11y`; spec §8 step 7 |
| E10 | Pasted text shows a result | `[1, 2, 3]` typed into the input | Result panel shows the result for that text | AC-10 | `npx playwright test paste` |
| E11 | Nothing stored or logged | any input checked | Local storage, session storage and console contain no part of the input | AC-11 | `npx playwright test privacy` |
| E12 | Byte-order mark then valid JSON | BOM followed by `[1, 2]` | Valid; 2 top-level items | AC-12 | `cargo test bom` |
| E13 | Bad UTF-8 on line 1 | bytes `[` and `"`, then `0xFF` as the third byte | Error at line 1, column 3 | AC-13 | `cargo test utf8` |
| E14 | Whitespace only | spaces, a tab and a line break | Error "Empty input" | FR-5 | `cargo test empty` |
| E15 | Plain number at top level | `5` | Valid; 1 top-level item | FR-3 | `cargo test count` |
| E16 | Plain string at top level | `"text"` | Valid; 1 top-level item | FR-3 | `cargo test count` |
| E17 | Empty object | `{}` | Valid; 0 top-level items (keys) | FR-3 | `cargo test count` |
| E18 | Empty array | `[]` | Valid; 0 top-level items | FR-3 | `cargo test count` |
| E19 | Repeated key in a nested object | `{"a": {"x": 1, "x": 2}, "a": 3}` | Valid; warnings for "x" on line 1 and for "a" on line 1 | FR-7 | `cargo test keys` |
| E20 | Same key in different objects | `[{"id": 1}, {"id": 2}]` | Valid; no warning | FR-7 | `cargo test keys` |
| E21 | Escaped spelling of a repeated key | `{"a": 1, "a": 2}` | Valid; warning naming "a" | FR-7 | `cargo test keys` |
| E22 | Input ends too early | `{"a": 1` | Error at line 1, column 8 (just past the last character) | FR-4 | `cargo test grammar` |
| E23 | Trailing comma in an array | `[1,2,]` | Error at line 1, column 6 | FR-4 | `cargo test grammar` |
| E24 | Two values with no comma, on line 2 | `{`, newline, `  "a": 1 2`, newline, `}` | Error at line 2, column 10 | FR-4 | `cargo test grammar` |
| E25 | Raw tab inside a string | `"a`, tab, `b"` | Error at line 1, column 3 | FR-4 | `cargo test grammar` |
| E26 | Non-ASCII character before the error | `["é", x]` | Error at line 1, column 7 (characters, not bytes) | FR-4 | `cargo test grammar` |
| E27 | Windows line endings | `{`, CRLF, `"a": 1,`, CRLF, `}` | Error at line 3, column 1 | FR-4 | `cargo test grammar` |
| E28 | Bad byte at the very start | byte `0xFF` alone | Error at line 1, column 1 | FR-12 | `cargo test utf8` |
| E29 | Byte-order mark then nothing | BOM only | Error "Empty input" (the mark is skipped first) | FR-11, FR-5 | `cargo test bom` |
| E30 | File exactly at the limit | a file of exactly 100 MB | Accepted, not refused | FR-6 | `cargo test limit` |
| E31 | Very deep nesting | 10,000 nested `[` then 10,000 `]` | Valid; 1 top-level item; no crash | FR-4 | `cargo test fuzz` (deep case) |
| E32 | Large flat array | 1,000,000 numbers in one array | Valid; 1000000 top-level items | FR-3 | `cargo test count` |
| E33 | Numbers outside normal range | `1e400` and `-0` | Both valid; 1 top-level item each | FR-3 | `cargo test count` |
| E34 | Read failure | a file the browser cannot read | "Could not read the file"; user can pick another file | spec §7 | `npx playwright test file` |
| E35 | Invalid then valid input, one after another | `{` pasted, then `[1]` pasted | Second result shows only `[1]`'s result; no stale error | FR-10 | `npx playwright test result` |
| E36 | Guardrail: no third-party code | page loaded with network log open | Only requests to the page's own address | guardrail: no third-party scripts | `npx playwright test privacy` |
| E37 | Guardrail: input never leaves the device | valid and invalid inputs checked | No request leaves the page; the input never appears in any request | guardrail: user JSON never leaves the device | `npx playwright test privacy` (same as E8) |
| E38 | Guardrail: input never logged or stored | valid and invalid inputs checked | Nothing in storage or the console (same as E11) | guardrail: never logged or stored | `npx playwright test privacy` |
| E39 | Small opened file shows its text | a 15-byte file named `small.json` opened | Input box shows the file's text; name shows | AC-14 | `npx playwright test file -g AC-14` |
| E40 | Large opened file leaves the box empty | a file of about 6 MB opened | Input box stays empty; name shows | AC-15 | `npx playwright test file -g AC-15` |

## Scenario catalogue (things real users will do that nobody wrote down)
- Paste a whole API response that starts with a `<` (HTML error page): expected an error at line 1, column 1.
- Paste JSON with a comment (`// note`): expected an error at the first `/` in the text; JSON has no comments.
- Paste several JSON documents one after another (`{}{}`): expected an error at line 1, column 3.
- Drop a file that is not JSON at all (an image): expected an error at its first bad byte (E28 rule).
- Open the same file twice in a row: expected the same result both times.
- Paste a number with a leading zero (`01`): expected an error at line 1, column 2.
- Out of memory during a check (spec §7): cannot be triggered on demand; check by hand that the page stays usable.

## Results so far (automated rows run by the agent)
Run in this repo on 2026-12-04. Commands: `cargo test --workspace` (46 core tests, 3 wrapper tests) and `npx playwright test -c tests/browser/playwright.config.ts` (15 browser tests), both green. The full `groundwork.py verify` also passes.
- Passed: E1–E6, E8–E13, E14–E35 (automated rows), E36–E38 (privacy tests).
- Not yet run: E7 (speed and memory on the 100 MB input). It runs on the reference laptop: `cargo test --release --test perf -- --ignored --nocapture`. Run on this WSL machine it took 0.171 s and peaked at 101 MB, but that is not the reference laptop.
- Not yet run: the manual steps in spec §8 (steps 1–7). A person runs them in the browser (Hemanth Karuturi).
- Not run: the scenario catalogue items beyond the cases covered above (for example opening the same file twice). Still to check by hand.
- Status stays `not-run` until E7 and the manual steps are recorded.
- E7 run by the agent (not the reference laptop), on an AMD Ryzen AI 9 HX 370 under WSL2, 24 cores, 15.5 GB RAM. Native release build, 3 runs: 0.188 s, 0.193 s, 0.197 s for 100 MB; peak 101 MB (the test's own input included). Browser (Chromium, WebAssembly build, 100 MB): 592 ms, result valid, 17,476,001 top-level items. Browser memory not measured.
- Spec §8 manual test run by the agent in Chromium (headless), all 7 steps: steps 1, 2, 3, 4, 6 and 7 match. Step 5 shows "1.5 MB" where §8 expects "about 1.6 MB" (the file is 1,591,625 bytes, which is 1.52 MiB; the page uses binary units). Screenshots saved in the scratchpad folder. Still to do: Hemanth's own run, to confirm T902.
- Hemanth Karuturi ran the spec §8 manual test and confirmed all steps work as expected (T902 done).
- Speed run again by the agent, same machine (Ryzen AI 9 HX 370, WSL2): native release 100 MB in 0.177 s, 0.167 s, 0.201 s; peak 101 MB (includes the test's own input). Browser (Chromium, WebAssembly, 100 MB): 623 ms, 387 ms, 336 ms; all valid.
- Hemanth accepted the agent's measurements on this machine in place of the reference laptop run (T012 closed).
