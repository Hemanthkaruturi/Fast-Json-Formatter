---
id: 014-tree-tools
spec: spec.md
spec_version: 0712c1626f9e9b741cdb494fbaa55889ebce4eaba603104c98e25b6b2d3e7756
status: passed
created: 2026-12-07
---

# Evaluations: Tree Tools

| ID | Scenario | Input | Expected | Covers | How checked |
| --- | --- | --- | --- | --- | --- |
| E1 | Core search rules | `{"Name":"Ada Lake","x":[1,22,"lake"],"a.b":1,"é":"ÉCOLE"}`; queries `lake`, `LAKE`, `name`, `22`, `a.b`, `a?b`, `école`, `ab` | `lake`/`LAKE`: rows of "Ada Lake" and `"lake"`; `name`: the Name row; `22`: the 22 row; `a.b`: the key row; `a?b`: none; `école`: the É row (case folded); `ab`: none; indexes in document order | AC-4, AC-5, FR-4 | automated: `tests_tree_tools.rs` |
| E2 | Core refusals | `{"a":1,}`; empty; 5 MB + 1 byte | invalid with line and column; empty; not shown (same as `tree_part`) for all four functions | FR-4, FR-13 | automated |
| E3 | Core reveal | `{"a":{"b":[0,{"c":1}]}}`, the `c` row | ancestors top → `[1]` item; parts are each ancestor's direct children; unknown index: no ancestors | AC-4, FR-7 | automated |
| E4 | Core first rows | sample file, limit 5,000; `{"a":[1,2]}`; `[]` | sample: 5,000 rows, rows 0..4999 in order, `more` true; small: 4 rows, `more` false; `[]`: 1 row, `more` false | AC-2, FR-2 | automated |
| E5 | Core path text | `{"users":[{"name":"x"},{"first name":"y","it's":1,"b\\c":2,"_9":3,"9a":4}]}` and the top row | `$`, `$.users[0].name`, `$.users[1]['first name']`, `$.users[1]['it\'s']`, `$.users[1]['b\\c']`, `$.users[1]._9`, `$.users[1]['9a']`; top-level array item `$[2]`; repeated key gives the same path for both | AC-9, FR-10 | automated |
| E6 | Wasm answer shapes | as E1, E3, E4, E5 through the exports; `{"a":1,}` | `kind` "tree", `ok` true with `matches`, `ancestors`/`parts`, `rows`/`more`, `path`; invalid gets the `tree_json` refusal | FR-2, FR-4, FR-7, FR-10 | automated: `src/wiring/lib.rs` tests |
| E7 | Bar visibility | Show tree on `{"a":1}`; choose Graph; back to Tree; then `{"a":1,}` and Show tree | bar visible above `#tree-view`; hidden in Graph; visible again; invalid: no bar | AC-1 | automated: `tree-tools.spec.ts` |
| E8 | Expand and collapse | sample file: Expand all, then Collapse all; `{"a":[1,2]}`: Expand all | sample: 5,000 `treeitem`s, note visible; collapse: 1 row with `aria-expanded="false"`, no note; small: 4 rows all open, no note; closing then reopening the cut top list shows all 10,000 items | AC-2, AC-3 | automated |
| E9 | Search flow | sample file, all closed; type `LAKE`, wait 300 ms | status reads "1 of m", m = count of rows whose key or value contains "lake" (computed in the test from the parsed file); first such row exists, is in view and has `tabindex="0"` (active row); the search box still has focus | AC-4 | automated |
| E10 | Short and literal queries | type `L`; `{"a.b":1,"axb":2}` with `a.b` and `a?b` | `L`: no status text, no `mark`; `a.b`: "1 of 1" on `a.b` only; `a?b`: nothing matches | AC-5 | automated |
| E11 | Step and wrap | `["ab","ab","ab"]`, query `ab`; at 3 press Enter; then Shift+Enter; then the buttons; query `zz` | "1 of 3" → (to 3) → Enter "1 of 3" → Shift+Enter "3 of 3"; buttons the same; `zz`: "No matches" text, no rows opened | AC-6 | automated |
| E12 | Marks | `{"lake":"Lake Ada","x":"lake"}`, query `lake` | every on-screen matching row has `mark` around exactly the matched text; one `mark.current` with an outline, others without | AC-7 | automated |
| E13 | Escape and clear | after E9, press Escape; again with the box emptied | no `mark`, no count; the rows search opened still open | AC-8 | automated |
| E14 | Path line | E5 input: click each row; arrow down through rows | path text as E5 for each; arrow moves update it; top row `$` | AC-9 | automated |
| E15 | Copy | clipboard permission granted, press Copy; then a context where `writeText` rejects | clipboard text equals the path; button shows "Copied" then reverts after ~4 s; rejected: path text selected, button "Copy failed" | AC-10 | automated |
| E16 | Reset | search, path, Expand all note present; press Show tree | search box empty, no `mark`, no count, no path line, no note | AC-11 | automated |
| E17 | Tree unchanged | run `tree.spec.ts`; use every tool, compare input and output text before and after | suite passes unchanged; texts identical | AC-12 | automated |
| E18 | Look and full screen | mouse and touch; Result full screen | tool buttons transparent, radius 6 px, height 30-32 px (mouse) / ≥ 44 px (touch); full screen: bar top = panel content top, above the tree | AC-13 | automated |
| E19 | Privacy and safe text | key `<img src=x onerror=alert(1)>`; search, path, copy | no request after page load; local and session storage unchanged; no console message holds the query or path; no `img` element created; path shows the literal text | AC-14, guardrail: user JSON never leaves the device; guardrail: never logged or stored; guardrail: no third-party scripts | automated |
| E20 | Speed | generated 5 MB valid file (records like the sample), query `lake`; Expand all | on a fresh tree, Expand all ≤ 1 s; then the count ("1 of m") ≤ 0.5 s after the pause; time to reach the match printed, no target | AC-15 | manual: `node tests/perf/browser_format.mjs tree-tools` on the reference machine |
| E21 | Keyboard and contrast | keyboard only; light and dark | Tab reaches search, Previous, Next, Expand all, Collapse all, Copy; names as NFR-2; status element `aria-live="polite"`; text ≥ 4.5:1, marks ≥ 3:1 | AC-16 | automated (`contrast.ts`); listening with a screen reader by hand |

## Scenario catalogue (things real users will do that nobody wrote down)
- Typing fast then pressing Enter before the pause ends: Enter runs the pending search at once, then goes to the first match.
- Searching while the tree is expanded: matches already on screen are marked; the count is for the whole file.
- A match inside a value cut at 80 characters, beyond the cut: the row counts and is focused, but no text is marked until "Show the whole value".
- A query with leading or trailing spaces: spaces are part of the plain text.
- Very many matches (`"e` on the sample): count shows the full number; page stays usable.
- Closing a row that holds the current match, then pressing Enter: the next match reopens its rows.
- Switching to Graph mid-search and back: the bar keeps its search text and count.

## Run log
- 2026-12-07, E20 on the development machine (WSL2, headless Chromium), three runs: Expand all 0.41-0.48 s; search count 0.15-0.31 s after the pause; match reached 3.7-4.9 s after typing (opening a 76,000-record list, as by hand). Still to run on the reference machine (T902).
- 2026-12-07: E1-E19 and E21 pass (`groundwork.py verify`). Manual test (spec §8) and E20 run by Hemanth Karuturi: all steps match. E21's screen-reader announcement was not listened to by ear; the user accepted the automated live-region check.
