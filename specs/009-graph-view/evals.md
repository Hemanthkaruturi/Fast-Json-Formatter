---
id: 009-graph-view
spec: spec.md
spec_version: 168704ff4edc846563489a37834187fc367654362413314fbbd3c0d40735a3ee
status: passed
created: 2026-12-04
---

# Evaluations: Graph View

| ID | Scenario | Input | Expected | Covers | How checked |
| --- | --- | --- | --- | --- | --- |
| E1 | Batch children in one scan | `[{"a":[1]},{"b":2},3]`, parents [1, 0, 99] | parts in asked order: children of row 1 (`a`), of row 0 (three items), and an empty list for 99 | FR-11 | `cargo test --workspace` |
| E2 | Batch refusals | `{"a":1,}`; empty; 5 MB + 1 byte | invalid with line 1, column 8; empty; not shown — same as `tree_part` | FR-11 | `cargo test --workspace` |
| E3 | Switch shows and resets | valid JSON, Show tree; choose Graph; Show tree again | switch present with Tree chosen; Graph shows `.graph`, hides tree; after the next Show tree, Tree is chosen again | AC-1, FR-1 | `npx playwright test graph` |
| E4 | No switch without a tree | `{"a": 1,}`; empty input | no switch; validator's message shows | AC-1, FR-1 | `npx playwright test graph` |
| E5 | Structure | `[{"id": 1, "name": "Ada", "tags": ["x"]}, {"id": 2}]` | 4 boxes: "[2]", "0 {3}", "1 {1}", "tags [1]"; box lines as AC-2; 3 lines (paths); every child box's left edge is right of its parent's right edge; no two box rectangles overlap | AC-2, FR-2, FR-3, FR-4 | `npx playwright test graph` |
| E6 | Edge values | `5`; `{}`; `{"id":1,"id":2}`; a 200-character string | one box holding `5`; a box with "empty"; both `id` lines marked repeated; 80 characters then "…" | FR-3 | `npx playwright test graph` |
| E7 | Open and close | E5 input; press the "0 {3}" dot; press again; Enter on it | closes "0 {3}" and "tags [1]" and their lines; reopens; Enter toggles; dot `aria-expanded` and name follow | AC-3, FR-5 | `npx playwright test graph` |
| E8 | "+ N more" | 10,000-record sample | top box: 20 lines and "+ 9980 more"; press: 40 and "+ 9960 more"; a 45-item list ends with no "more" line after 3 presses | AC-4, FR-6 | `npx playwright test graph` |
| E9 | First-draw cap | a list of 30 lists of 30 lists | exactly 100 boxes at first, in document order level by level | AC-4, FR-7 | `npx playwright test graph` |
| E10 | Header colours | both themes, E5 input | object header bg/text and list header bg/text equal FR-8 | AC-5, FR-8 | `npx playwright test graph` |
| E11 | Pan | drag background by (100, 50) with the mouse; touch-drag on a 390 px page | world translate changes by (100, 50); finger drag also moves it | AC-6, FR-9 | `npx playwright test graph` |
| E12 | Zoom and Fit | Zoom in ×1; Zoom out ×10; Zoom in ×10; Fit on the sample after "+ 9980 more"; Ctrl+wheel | 125%; floor 25%; ceiling 200%; every drawn box inside the viewport; wheel zooms; no sideways page scroll at 390, 1280, 1920 px | AC-6, FR-9 | `npx playwright test graph` |
| E13 | Keyboard | Tab from the switch through the graph; arrow keys on the graph area; focus a dot outside the view | focus reaches dots, "more" lines and the three buttons with visible focus; arrows move the picture; the focused dot is scrolled into view | AC-7, FR-10 | `npx playwright test graph` |
| E14 | Contrast | both themes | header pairs, box text and tree colours on the box ≥ 4.5:1; dots, lines, focus ≥ 3:1 | AC-5, NFR-2 | `npx playwright test graph` |
| E15 | Input stays on the device | sample file; record requests, storage and console while using the graph | only same-origin page files requested; no request body; localStorage, sessionStorage unchanged; no console output | AC-8, FR-11, guardrail: user JSON never leaves the device or is stored or logged | `npx playwright test graph` |
| E16 | Speed | sample file; time Graph choice to first picture and one "+ 9980 more" | under 1 s and 200 ms here; reference machine by hand | AC-9, NFR-1 | `npx playwright test graph`; manual |
| E17 | No third-party code; regression | full suite | only same-origin files; all suites of specs 001 to 008 pass | AC-10, NFR-3, NFR-4, guardrail: no third-party scripts | `groundwork.py verify` |
| E18 | Look by a person | screenshots light/dark at 390, 1280, 1920 px | judged by Hemanth | spec §8 steps 3, 6, 7 | manual |

## Scenario catalogue (things real users will do that nobody wrote down)
- Switch to Graph, open many boxes, switch to Tree and back: the graph is as left.
- Press Show tree again while Graph is chosen: view resets to Tree, the old graph is gone.
- Drag starting on a box's text: it selects text, it does not pan (only background drags pan).
- Press "+ N more" many times on a 10,000-item list: stays responsive; Fit still works.
- Change theme while the graph shows: colours change, layout stays.
- Resize the window: the viewport keeps the same zoom and buttons stay in the corner.
