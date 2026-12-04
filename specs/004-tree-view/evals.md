---
id: 004-tree-view
spec: spec.md
spec_version: 765b5bb09752014287670f63ba9c50c02fb0926681edcc58ce11035094537b69
status: passed
created: 2026-12-04
---

# Evaluations: Tree View

| ID | Scenario | Input | Expected | Covers | How checked |
| --- | --- | --- | --- | --- | --- |
| E1 | Rows for a small object | `{"name": "Ada", "tags": ["x", "y"]}` | 5 rows: object (count 2, depth 0, end 5); "Ada" string (depth 1, end 2); tags array (count 2, depth 1, end 5); "x" and "y" (depth 2) | FR-2, FR-3, FR-4 | `cargo test tree_` |
| E2 | Rows for a list | `[10, 20, 30]` | array row with count 3 and end 4; three number rows at depth 1 with text `10`, `20`, `30` | FR-3 | `cargo test tree_` |
| E3 | Empty containers | `{"a": {}, "b": []}` | object count 2; `{}` and `[]` rows with count 0 and end = index + 1 | FR-3 | `cargo test tree_` |
| E4 | Repeated key | `{"id": 1, "id": 2}` | two rows in order; the first `repeated` false, the second true | FR-6 | `cargo test tree_` |
| E5 | Number text kept | `[1.0, 1e3]` | rows with text `1.0` and `1e3` | FR-4 | `cargo test tree_` |
| E6 | Escaped key | `{"ab": 1}` | key `ab` (decoded); text of the value `1` | FR-4 | `cargo test tree_` |
| E7 | Top-level scalar | `"hello"` | one string row at depth 0 with text `"hello"` (quotes kept) | FR-4 | `cargo test tree_` |
| E8 | Over 5 MB, not scanned | 5 MB + 1 byte of `x` (not JSON) | `NotShown`; not `Invalid`, which proves nothing was scanned | FR-9 | `cargo test tree_` |
| E9 | Invalid input | `{"a": 1,}` | `Invalid` at line 1, column 9, same message as the validator | FR-9 | `cargo test tree_` |
| E10 | Top row, then children; wiring answers | `[1, 2]`; `{"name": "Ada", "tags": ["x", "y"]}`; invalid object; 5 MB + 1 byte | top row only, then the children of a row; the validator's invalid object; `tree_not_shown` | FR-1, FR-2, FR-9 | `cargo test tree_` and `cargo test --workspace` |
| E11 | Closed top level, then open | `{"name": "Ada", "tags": ["x", "y"]}` pasted, Check JSON, Show tree | one closed row for the file; opening it shows `name` "Ada" and `tags: array (2 items)` | AC-1 | `npx playwright test tree` |
| E12 | List opens to its items | `[1, 2, 3]` | closed row reads "array (3 items)"; opening shows three items | AC-2 | `npx playwright test tree` |
| E13 | Long text is cut | an object whose value is 200 `a` characters | 80 characters shown, and a control that shows the rest | AC-3 | `npx playwright test tree` |
| E14 | Repeated key in the tree | `{"id": 1, "id": 2}` opened | both `id` entries in order, the second marked as a repeat | AC-4 | `npx playwright test tree` |
| E15 | Invalid input | `{"a": 1,}` | the validator's error; no tree rows | AC-5 | `npx playwright test tree` |
| E16 | 5 MB shows its top level in time | generated 5 MB valid list | top-level row visible within 2 seconds of Show tree | AC-6 | `npx playwright test tree` |
| E17 | Over 5 MB, no tree | generated valid list of about 5.2 MB | the note says the tree is not shown for input that large; no rows | AC-7 | `npx playwright test tree` |
| E18 | Keyboard path | Tab to the tree, arrow keys, Enter | arrows move the focus between rows; Enter opens and closes; focus outline visible | AC-8 | `npx playwright test tree` |
| E19 | No network request carries the input | `{"a": "zztreemarker"}`, network log open | no request URL or body contains the marker; the input is not stored | AC-9 | `npx playwright test tree` |
| E20 | Input and other sections unchanged | click and type on the rows | the input text and the Format and Minify results are unchanged | AC-11 | `npx playwright test tree` |
| E21 | Empty input | only spaces | "Empty input" message; no tree rows | FR-9 | `npx playwright test tree` |
| E22 | Manual test steps 1 to 6 | as spec §8 steps 1 to 6 | as written in spec §8 | AC-1, AC-2, AC-4, AC-5 | spec §8 steps 1–6 (by hand) |
| E23 | Row building time for 5 MB, native | generated 5 MB list | time printed; no gate | NFR-1 (guide) | `cargo test --release --test perf tree_ -- --ignored --nocapture` |
| E24 | Manual test steps 7 and 8 | the sample file, then keyboard only | top level within 2 seconds; focus visible; text and controls meet WCAG AA contrast | AC-6, AC-8, AC-10 | spec §8 steps 7–8 (by hand) |

## Scenario catalogue (things real users will do that nobody wrote down)
- Opening a list of 100,000 items: the children appear in one batch; the page stays responsive.
- Opening and closing the same row many times: no duplicate rows appear.
- Pressing arrow keys at the first or last row: focus stays on that row.
- A key with a space in it (`"first name"`): shown with the space.
- Deep nesting (200 levels): rows indent further, and nothing is cut off.
- A file that is valid but has only whitespace inside a key: shown as written.

## Results so far (run on this machine, 2026-12-04)
- E1 to E10 (`cargo test tree_`, `cargo test --workspace`): pass. E10 also covers the top-row and children split (the plan's change).
- E11 to E21 (`npx playwright test tree`): pass, 11 tests, the whole run about 6 seconds, including the 4.6 MB and 5.4 MB files.
- E23 (native, 5 MB): top row 0.067 s; its 873,813 children 0.139 s. Guide only.
- E22 and E24 (manual steps 1 to 8, run by Hemanth Karuturi): pass. Every step gave the expected result. He also checked other browsers, which he did not name.
- Status set to `passed`.
