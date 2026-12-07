---
id: 013-quiet-pro-look
spec: spec.md
spec_version: a3f0e9b8038d9902976c23410bfaf91d22d9c7f95cbf31fe8a9f11f0dd2ffd5f
status: passed
created: 2026-12-07
---

# Evaluations: Quiet Pro Look

| ID | Scenario | Input | Expected | Covers | How checked |
| --- | --- | --- | --- | --- | --- |
| E1 | Plain buttons | page load | Check JSON, Format, Minify, Show tree background transparent, border 0, box-shadow none (also on hover); radius 6 px on every button, file label, menu, segmented part | AC-1 | automated: `quiet.spec.ts` |
| E2 | Dividers | 1440 × 900 | two 1 px dividers: one between `h1` and Check JSON, one between Show tree and the right end | AC-2 | automated |
| E3 | Current tint | Format, then Minify | Format: background ≠ transparent (primary tint), colour = primary, `aria-current="true"`, outline style none; after Minify only Minify has it | AC-3 | automated |
| E4 | Indent menu | choose "Tab", press Format on `{"a":1}` | combobox named "Indent" shows "2 spaces" first; output `{\n\t"a": 1\n}`; no visible text "Indent" | AC-4 | automated |
| E5 | Theme button | dark scheme; press; reload | name "Switch to light theme" → page light, name "Switch to dark theme"; after reload still light | AC-5 | automated |
| E6 | Flat panels | page load; after Format and Show tree, Graph | `#input-text`, `#output-text`, `#tree-view`, `#graph-view` border width 0 and radius 0; each `.panel-head` has a 1 px bottom border | AC-6 | automated |
| E7 | One-bar full screen | graph drawn, Result full screen at 1280 × 800 and 390 × 844; then Esc | no visible `.panel-head`; `#view-switch` and the exit button inside `.toolbar`; panel top = bar bottom ±1, left 0, right = width, bottom = height ±1; after Esc both back inside `#output-panel .panel-head` | AC-7 | automated |
| E8 | Zoom group | graph drawn; press Zoom in | group children in order Zoom out, level, Zoom in, Fit; group's bottom-right within 16 px of the graph's; level "100%" then "125%" | AC-8 | automated |
| E9 | Status verdict and counts | `{"a":1}` + Check; `{"a":}` + Check; type one character | "Valid JSON" and "1 line · 7 bytes"; "Invalid JSON"; verdict gone and "1 line · 7 bytes" updated; right side "Stays on this device" with an svg | AC-9 | automated |
| E10 | Big file in status | open a generated 6 MB file | status shows its file name and "6.0 MB", no "line" | AC-9 | automated |
| E11 | Contrast | light and dark | current-action text, status text, zoom level ≥ 4.5:1; theme icon, zoom icons, menu edge ≥ 3:1 | AC-11 | automated (`contrast.ts`) |
| E12 | Sizes and sideways scroll | mouse and touch; 390, 1280, 1920 | menu, theme button, zoom buttons 30-32 px (mouse) / ≥ 44 px (touch); no sideways scroll | AC-12 | automated |
| E13 | 100 MB status speed and privacy | 100 MB text placed in input, then one Enter typed | the input event's handling (count included) takes under 100 ms and the line count is right right after it; the size shows within 1 s; status text never contains a marker string from the input | AC-13 | automated (timed in browser) |
| E16 | Quiet results | `{"a":1}`: Format; Check; then `{"a":}`: Check | Format: `#output-text` named "Formatted JSON", its label not visible, `#result` empty and not shown, download visible; Check: panel text exactly "Top-level items: 1", no coloured border; invalid: "Invalid JSON. Line 1, column 6: …" in the panel | AC-14 | automated: `quiet.spec.ts` |
| E17 | No snackbar | Format, Minify, Check, an error | `#snackbar` never visible (or absent) | AC-15 | automated |
| E18 | Focus line | click into input; then Tab | input outline style none; input panel `.panel-head` bottom border 2 px in primary; after Tab, 1 px outline-variant | AC-16 | automated |
| E19 | 10% smaller | mouse; then touch | body 14.4 px; Check JSON 30-32 px high, 13 px text; input text 13.7 px; graph box 12.2 px; touch: Check ≥ 44 px | AC-17 | automated |
| E20 | App icon | page load, light and dark | icon (SVG, PNG, ICO), `apple-touch-icon` and `manifest` links are same-origin and load (200); manifest names JSON Studio with 192 and 512 px icons; `h1` named "JSON Studio" with the logo SVG; `.logo-json` and `.logo-studio` fills ≥ 4.5:1 on the bar, "Studio" = primary | AC-18 | automated: `quiet.spec.ts` |
| E14 | Nothing else broke | existing suites, updated only for the replaced look | all pass | AC-10 | automated: full Playwright run |
| E15 | Looks professional | spec §8 steps 2-7 at the user's scaling | matches; user agrees | AC-1, AC-7 | manual: Hemanth Karuturi |

## Scenario catalogue (things real users will do that nobody wrote down)
- Press Show tree while already in full screen: the switch appears in the bar.
- Switch theme while in full screen: the slot keeps the switch and exit button.
- Keyboard: Tab across the bar in full screen reaches the switch and the exit button.
- An old saved theme value from the Light/Dark switch: the toggle starts from it.
- Open a big file, then type into the empty box: the file is replaced by typed text and the status shows lines again.
