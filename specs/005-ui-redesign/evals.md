---
id: 005-ui-redesign
spec: spec.md
spec_version: 9016333f1794efdca426d3558860a624fadc909466e3d58c8a29622e23d28a84
status: not-run
created: 2026-12-04
---

# Evaluations: Modern page layout and look

<!-- How we will know it is right — written BEFORE the code. Expected inputs, edge cases, and
the unplanned ones (empty, huge, hostile, concurrent, repeated). Each row cites an AC/FR and gives
the concrete input and the concrete expected value; it never pastes the AC's sentence. A manual row
cites the step of the spec's Manual test ("spec §8 step 3") instead of repeating it. -->

| ID | Scenario | Input | Expected | Covers | How checked |
| --- | --- | --- | --- | --- | --- |
| E1 | Wide window: input beside output | viewport 1280 × 800 | input box and output panel have the same top edge; output left edge is right of input right edge | AC-1 | `npx playwright test look` (`look.spec.ts`) |
| E2 | Narrow window: output below input | viewport 390 × 844 | output panel top is below the input section bottom; `scrollWidth` equals `clientWidth` | AC-2, NFR-3 | `npx playwright test look` |
| E3 | Very wide window has no sideways scroll | viewport 1920 × 1080 | `scrollWidth` equals `clientWidth`; the panels use the full width less 24 px margins (spec 007 FR-3 replaced the 80 rem cap) | NFR-3 | `npx playwright test look` |
| E4 | Format then Minify shows only the newer result | `{"name": "Ada", "tags": ["x", "y"], "score": 1.0}`, Format JSON, then Minify JSON | panel shows the minified text; the formatted text (multi-line) is gone | AC-3, FR-2 | `npx playwright test look` |
| E5 | No tree until Show tree | the same valid object, Check JSON | `tree-view` has no rows; after Show tree it has one closed top row | AC-4, FR-3, FR-4 | `npx playwright test look` |
| E6 | Show tree on invalid input | `{"a": 1,}`, Show tree | panel shows "Invalid JSON. Line 1, column 9" text; no tree rows | AC-5, FR-4 | `npx playwright test look` |
| E7 | Show tree on empty input | only spaces, Show tree | panel shows "Error: Empty input."; no tree rows | FR-4 | `npx playwright test look` |
| E8 | Dark and light follow the computer | `page.emulateMedia` dark, then light, then no preference | computed page background is the dark token, then the light token; no preference gives the dark token | AC-6, FR-5 | `npx playwright test look` |
| E9 | Button and output labels keep their wording | the page as loaded | buttons read exactly "Check JSON", "Format JSON", "Minify JSON", "Show tree"; output labels "Formatted JSON" and "Minified JSON" | AC-7, FR-6 | `npx playwright test look` |
| E10 | Every control shows a focus marker | Tab through all controls, in dark and in light | each focused control has an outline of at least 2 px with at least 3:1 contrast | AC-8, FR-7 | `npx playwright test look` |
| E11 | No outside request and nothing stored | Check JSON, Format JSON, Show tree with the network log open and storage empty | no request URL or body holds the input; no request leaves the site; storage is empty | AC-9, FR-8, FR-9 | `npx playwright test privacy` |
| E12 | Contrast in both settings | text, buttons and focus marker in dark and in light | body text at least 4.5:1; buttons and focus at least 3:1 | AC-10, NFR-1 | `npx playwright test look` |
| E13 | Text and buttons are big enough | 390 px viewport | body text computed size at least 16 px; each button at least 44 px high | NFR-2 | `npx playwright test look` |
| E14 | Earlier browser tests still pass | the whole browser suite after the change | all pass, with locators moved to the new ids | AC-11, FR-10 | `npx playwright test` |
| E15 | One output panel, newest result only | Check JSON, then Format JSON, then Show tree | the panel holds only the tree; no earlier text remains; there is one output panel element | FR-2 | `npx playwright test look` |
| E16 | Opening a file does not check it | pick `tests/data/sample-10000-records.json` in the file picker | the panel stays empty; Check JSON then shows "Valid" | FR-10 (spec 001 amended) | `npx playwright test file` |
| E17 | Indent choice next to Format | indent set to 4 spaces, Format JSON on `{"a":1}` | output has 4-space indentation; the radios sit in the same row as the Format button | FR-3 | `npx playwright test look` |
| E18 | Keyboard reaches the indent choice | Tab to the indent radios, press the arrow keys | arrow keys change the selected indent; the focus marker is visible | FR-7 | `npx playwright test look` |
| E19 | Guardrail: no third-party script or font | the page loaded with the network log open | every request is to the page's own origin; the only font request is the site's own Inter file (spec 006 FR-4) | guardrail: no third-party scripts | `npx playwright test privacy` |
| E20 | Screenshots reviewed by a person | screenshots at 390, 1280 and 1920 px, light and dark | each screenshot passes the checklist in plan §8 | AC-2, AC-6, FR-5 | by hand: spec §8 step 7 |
| E22 | Buttons look like one family (now spec 006 FR-3) | the page at 1280 px | all four buttons share one height; only Check JSON has the gradient background; the indent choice is one joined control beside Format JSON; the file picker uses the page's button style | FR-11 | `npx playwright test look` |
| E23 | Switch overrides the computer | computer set to dark; the user chooses light | the page is light at once | AC-12, FR-12 | `npx playwright test look` |
| E24 | Choice survives a reload, and nothing else is saved | choose light, reload; then type JSON and check it | the page stays light after reload; local storage holds only the choice, never the input text | AC-12, FR-9, FR-12 | `npx playwright test look` and `npx playwright test privacy` |
| E21 | Manual test | the steps of spec §8, steps 1 to 6 | each step gives the stated result | all FR | by hand: spec §8 |

## Scenario catalogue (things real users will do that nobody wrote down)
- A 5 MB valid file is pasted, then Show tree: the note "The tree is not shown for input over 5 MB." appears and no rows are drawn.
- Input changes after a successful check, then Show tree: the tree is drawn only if the new text is valid (it is validated again).
- A file is opened, then the text box is typed in: the file is dropped, and the next Check JSON uses the typed text.
- A download link from Format JSON is replaced by Minify JSON: the old link is no longer shown in the panel.
- A phone is turned from portrait to landscape: the grid switches with no sideways scroll at either size.
- The computer changes between light and dark while the page is open: colours change without a reload.
- Keyboard only, from the top of the page: every button, the indent choice and the tree rows are reachable in one Tab order.
