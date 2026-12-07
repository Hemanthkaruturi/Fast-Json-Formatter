---
id: 007-workspace-layout
spec: spec.md
spec_version: 684d8ada1057deaa75f224f076a4b2cfed16e775adaca645a375ac3ad9fb8c8a
status: passed
created: 2026-12-04
---

# Evaluations: Workspace Layout

| ID | Scenario | Input | Expected | Covers | How checked |
| --- | --- | --- | --- | --- | --- |
| E1 | Slim title bar and toolbar order | viewport 1280 × 800 | one top bar (spec 012); left to right: name, Check JSON, Format JSON, indent menu, Minify JSON, Show tree, theme button (spec 013 FR-4, FR-5); file picker in the input panel header (spec 008) | AC-1, FR-1, FR-2 | `npx playwright test workspace` |
| E2 | One toolbar row from 1440 | viewport 1440 × 900 | every toolbar control has the same top (within 4 px) | AC-2, FR-2 | `npx playwright test workspace` |
| E3 | Panels fill the window, tree scrolls inside | viewports 1280 × 800 and 1920 × 1080; `tests/data/sample-10000-records.json`, Show tree, open the top row | both card bottoms within 24 px of the window bottom; `scrollHeight` of the page equals its `clientHeight`; tree `scrollHeight` > `clientHeight` and its box ends inside the card | AC-3, FR-3, FR-4 | `npx playwright test workspace` |
| E4 | Short window keeps panels usable | viewport 1280 × 600 | each card ≥ 420 px high | AC-4, FR-3 | `npx playwright test workspace` |
| E5 | Phone layout | viewport 390 × 844 | toolbar top < input card top < result card top; input box ≥ 320 px; result card ≤ 633 px (75%) | AC-5, FR-5 | `npx playwright test workspace` |
| E6 | Current action moves and clears | `{"a": 1}`, Format JSON, then Minify JSON, then open a file | after Minify: only Minify JSON has `aria-current="true"`; after the file: none has | AC-6, FR-6 | `npx playwright test workspace` |
| E7 | Busy mark before work, gone after | press Check JSON on the 10,000-item sample while recording `aria-busy` with a MutationObserver | `aria-busy="true"` was set on the button, then removed; the result shows after it was set | AC-7, FR-7 | `npx playwright test workspace` |
| E8 | Ripple on click, none with reduced motion | motion on: click Format JSON at its left edge; then reduced motion: click again | a `.ripple` appears in the button near the click point and is gone within 500 ms; with reduced motion none appears | AC-8, FR-8 | `npx playwright test workspace` |
| E9 | Heading names the action | page load; Show tree; then open a file | "Result"; "Result · Show tree"; "Result" | AC-9, FR-9 | `npx playwright test workspace` |
| E10 | Tree arrows, guides, type colours | `{"s": "x", "n": 1, "b": true, "z": null, "o": {"k": 1}}`, Show tree, open the top row | closed container rows' arrow rotation 0°, open 90°, transition ≤ 200 ms; rows at depth ≥ 1 have a guide-line background; key, string, number, boolean and null colours are five different colours | AC-10, FR-10 | `npx playwright test workspace` |
| E11 | Earlier behaviour unchanged | the whole browser suite of specs 001 to 006 | all pass; only checks of the old layout (positions, 80 rem cap, tab order, "Result" text) are updated | AC-11, FR-11 | `npx playwright test -c tests/browser/playwright.config.ts` |
| E12 | Contrast of new colours | both themes: each tree type colour on the tree background; current-mark ring and busy spinner on the panel | text ≥ 4.5:1; marks ≥ 3:1 | AC-12, NFR-1 | `npx playwright test workspace` |
| E13 | Sizes and no sideways scroll | viewports 390, 1280, 1920 | `scrollWidth` = `clientWidth`; on touch every button ≥ 44 px high; body text ≥ 14.4 px (spec 013 FR-14) | AC-13, NFR-2 | `npx playwright test workspace` |
| E14 | Failed action still clears busy | `{"a": 1,}`, Format JSON | error message shows; Format JSON is current and not busy | spec §7, FR-6, FR-7 | `npx playwright test workspace` |
| E15 | Screenshots reviewed by a person | 390, 1280 and 1920 px, light and dark, tree open | each passes the checklist in plan §6 | FR-1 to FR-5, FR-10 | by hand: spec §8 steps 2 to 7 |
| E16 | Guardrail: input never leaves or is stored | paste JSON, run every action, with network log and storage open | no request carries the input; storage holds only the theme choice; the heading shows button names, never input text | guardrail: user JSON never leaves the device or is stored | `npx playwright test privacy` and `workspace` |

## Scenario catalogue (things real users will do that nobody wrote down)
- Press the same button twice: it stays current, the busy mark shows each time.
- Press Enter on a focused button: no ripple, but current and busy marks work.
- Resize from wide to phone with a tree open: the tree stays open and scrolls inside the result panel.
- Open a 10,000-row tree then Format JSON: the tree is replaced and the formatted text fills the panel.
- Switch theme while a button is current: the mark stays and stays readable.
