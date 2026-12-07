---
id: 012-compact-layout
spec: spec.md
spec_version: 86fe95098bfa1e9a5376d7dd8b4eb8aa06e8901346960fc15ba17d85b5e30d00
status: passed
created: 2026-12-07
---

# Evaluations: Compact Layout

| ID | Scenario | Input | Expected | Covers | How checked |
| --- | --- | --- | --- | --- | --- |
| E1 | One top bar, wide | 1440 × 900, mouse | `h1` "JSON Studio" is inside the toolbar; the name, every action and the theme button share one row (centres within 8 px); the theme button is at the right end (spec 013 FR-5); no `.title-bar` element | AC-1 | automated: `compact.spec.ts` |
| E2 | Name on its own row, phone | 390 × 844 | the `h1` bottom is above the top of every toolbar control | AC-2 | automated |
| E3 | Footer | 1280 × 800 | the footer is the status bar (spec 013 FR-9) and contains "Stays on this device"; one line (height ≤ 1.6 × line height); font size ≥ 12.6 px (0.875 rem at spec 013's 90% scale); its bottom within the window; page `scrollHeight` ≤ window height | AC-3 | automated |
| E4 | Compact and touch sizes | mouse context; then `hasTouch: true` context (coarse pointer) | mouse: toolbar buttons, menu, file label, full-screen and graph buttons are 30-32 px high, labels 13 px (spec 013 FR-14); touch: each ≥ 44 px | AC-4 | automated |
| E5 | Padding and gaps | 1280 × 800 | panel heading side padding 10-14 px (the code areas are flush since spec 013 FR-6); workspace gap ≤ 12 px; toolbar-to-panel gap ≤ 12 px; body side padding ≤ 12 px | AC-5 | automated |
| E6 | Heading rows | `{"a":1}`; before and after Show tree | before: view switch hidden; after: switch is a child of the Result panel head, left of the full-screen button, same row as "Result · Show tree"; Input head holds "Input", file label and full-screen button in one row | AC-6 | automated |
| E7 | Hidden label | page load | no visible text "Paste JSON" (the label's box is 1 × 1 px or clipped); `getByRole("textbox", {name: "Paste JSON"})` finds the input; placeholder = "Paste JSON" | AC-7 | automated |
| E8 | Full screen with the merged bar | 1280 × 800 and 390 × 844, Result full screen | toolbar top = 0 (±1 px) and holds the name; panel bottom = window bottom (±1 px) | AC-8 | automated |
| E9 | Code text keeps its rem size | page load, tree, graph | input box, output text and line numbers 13.68 px (0.95 rem at spec 013's 90% scale); tree rows 14.4 px; graph boxes 12.24 px | AC-9 | automated |
| E10 | Room gained | 1440 × 900, mouse | the input box's top ≤ 120 px | AC-10 | automated |
| E11 | Contrast and no sideways scroll | light and dark; widths 390, 1280, 1920 | footer text ≥ 4.5:1 on its background; page `scrollWidth` ≤ window width | AC-11 | automated (`contrast.ts`) |
| E12 | Nothing else broke | existing browser suites (44 px checks moved to touch) | all pass | AC-9 | automated: full Playwright run |
| E13 | Looks right at 150% scaling | spec §8 steps 2-7 | matches | AC-1, AC-4, AC-10 | manual: Hemanth Karuturi |
| E14 | Privacy guardrail holds | existing `privacy.spec.ts` | no network request or console output carries the input | guardrail: user JSON never leaves the device | automated |

## Scenario catalogue (things real users will do that nobody wrote down)
- Browser zoom at 150% or 200%: the bar wraps like a narrower window, and nothing overlaps.
- A long file name next to the file button in the Input head: the name truncates and the head stays one row.
- A touch laptop used with a mouse: it gets the compact sizes (the browser reports a fine pointer).
- A short window (under 700 px high): the page scrolls, with the footer at the end.
- Switching Tree ↔ Graph while full screen: the switch stays in the head and works.
