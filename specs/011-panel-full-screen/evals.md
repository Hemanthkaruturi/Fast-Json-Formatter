---
id: 011-panel-full-screen
spec: spec.md
spec_version: 05831357be037619f3e710e6efbedd967716c07ede520d32544491884ccb5bdb
status: passed
created: 2026-12-07
---

# Evaluations: Panel Full Screen

| ID | Scenario | Input | Expected | Covers | How checked |
| --- | --- | --- | --- | --- | --- |
| E1 | Buttons present | 1280 × 800 and 390 × 844 | two buttons named `Full screen`, empty visible text, each inside a panel head | AC-1 | automated: `full-screen.spec.ts` |
| E2 | Result full screen, toolbar works | 1280 × 800, `{"a":1}`, press Result's button, then Format JSON | toolbar top = 0 (±1 px); panel top = toolbar bottom (±16 px), panel bottom = window bottom (±1 px); result shows formatted text | AC-2 | automated |
| E3 | Phone, scrolled | 390 × 844, scroll to bottom, press Input's button | toolbar top = 0; panel fills below it; page scroll locked | AC-2 | automated |
| E4 | Exit by button and Esc | Input full screen | name reads `Exit full screen` (the button sits in the top bar while full, spec 013 FR-7); press it → panel back at its old box (±1 px) with the button back in its heading; open again, Esc → back | AC-3 | automated |
| E5 | Animation timing and reduced motion | normal motion: open; `reducedMotion: reduce`: open | a running animation of 200-300 ms on the panel; with reduce, no animation and the final box at once | AC-4 | automated (`page.emulateMedia`) |
| E6 | State kept | tree with 2 rows opened and scrolled; graph zoomed in twice and dragged; input cursor at offset 5 | after open + close: same open rows and scrollTop, same graph transform string, same selectionStart and text | AC-5 | automated |
| E7 | One at a time | Result full screen | the Input button is covered (`elementFromPoint` at its centre is not it) | AC-6 | automated |
| E8 | Keyboard and focus | Tab to Result's button, Enter, then Esc | focus on the button after each; Space also opens | AC-7 | automated |
| E9 | Contrast and size | both themes | button ≥ 44 × 44 px, icon ≥ 3:1, line numbers ≥ 4.5:1 against their background | AC-13 | automated (`contrast.ts`) |
| E10 | Numbers match lines | `{\n"a": 1,\n"b": 2\n}` | gutter shows 1-4; each number's top matches its line's top (±2 px) | AC-8 | automated: `line-numbers.spec.ts` |
| E11 | Scroll keeps alignment | 10,000-line input scrolled to line 5,000 | first number in view is the first line in view | AC-8 | automated |
| E12 | Copy has no numbers | select all in the input, copy | clipboard text equals the input value | AC-8 | automated |
| E13 | No wrap | minified file of 0.9 MB opened; widths 390, 1280, 1920 | gutter shows only 1; input `scrollWidth` > `clientWidth`; page `scrollWidth` ≤ window width | AC-9 | automated |
| E19 | Giant line wraps | paste `[1,1,…]` of 4.6 MB on one line, then a line `2`; then delete the long line | box wraps (no sideways scroll); 1 beside the first row, 2 beside its line's first row (±2 px); after deleting, the box no longer wraps | AC-9 | automated: `line-numbers.spec.ts` |
| E20 | Tree speed kept | spec 004's 4.6 MB one-line input | tree top level within 2 s | AC-11 | automated: existing `tree.spec.ts` E16 |
| E14 | Updates on change | empty; paste 3 lines; open the 50-line file | 1; then 1-3; then 1-50 in view as scrolled | AC-10 | automated |
| E15 | 100 MB speed | 100 MB text placed in the input; then one Enter typed at the end | correct last number within 100 ms after each | AC-12 | automated (timed in browser) |
| E16 | Nothing else changed | existing browser suites of specs 001-010 | all pass | AC-11 | automated: full Playwright run |
| E17 | Feel, phone, resize | spec §8 steps 6, 9, 11; resize while full | smooth grow; instant with reduced motion; panel still fills below the toolbar | AC-4, AC-2 | manual: spec §8 |
| E18 | Guardrail: input never leaves the device or is logged | open, paste, full screen, Esc | no network request and no console output carries the input | guardrail: user JSON never leaves the device; never logged | automated: existing `privacy.spec.ts` plus a full-screen step |

## Scenario catalogue (things real users will do that nobody wrote down)
- Press the button twice quickly: ends in the state of the last press.
- Press Esc while nothing is full screen: nothing happens.
- Run Show tree while the Input panel is full screen: the result updates behind it; exiting shows it.
- Open a file while the Input panel is full screen: text and line numbers update in place.
- Rotate a phone while full screen: the panel still fills below the toolbar.
- Type in the middle of a 10,000-line input: numbers stay correct after each line added or removed.
