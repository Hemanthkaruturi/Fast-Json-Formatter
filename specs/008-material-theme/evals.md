---
id: 008-material-theme
spec: spec.md
spec_version: 6b2e43ece46732a1d9a5bb09898890959cc36ad1c756b9bd0444264159ced6b2
status: passed
created: 2026-12-04
---

# Evaluations: Material Theme

| ID | Scenario | Input | Expected | Covers | How checked |
| --- | --- | --- | --- | --- | --- |
| E1 | Material colours in both themes | `emulateMedia` light, then dark | body background and card background equal FR-1's surface and surface container; cards and toolbar have no border (width 0); since spec 013: Check JSON and Format JSON are plain (transparent), the current action is tinted with no ring, and the indent menu and Tree / Graph switch borders equal the text-field outline (`#747775` light, `#8E918F` dark) | AC-1, FR-1 | `npx playwright test material` |
| E2 | Roboto from the site, Inter gone | page loaded with the network log open | `document.fonts.check('16px Roboto')` true; no request for an Inter file; every request same-origin; `src/pages/fonts/*.woff2` total ≤ 120 KB | AC-2, FR-2, NFR-2 | `npx playwright test material` |
| E3 | Button kinds and icons | page at 1280 px | file button background transparent with a 1 px border; each action and the file button has an `svg[aria-hidden="true"]` (18 px on touch, 15 px with a mouse since spec 013 FR-14; the actions' plain look is checked by spec 013 E1); accessible names are "Check JSON", "Format JSON", "Minify JSON", "Show tree" | AC-3, FR-3 | `npx playwright test material` |
| E4 | Segmented buttons | draw a tree, then choose Graph (indent and theme are a menu and a button since spec 013 FR-4, FR-5) | chosen part background = secondary container and its check icon visible; other parts show no check icon | AC-4, FR-4 | `npx playwright test material` |
| E5 | Elevation and ripple | motion on: hover a card and Check JSON; press the "Tab" segment and the file button with the mouse | shadows differ from rest after hover; a `.ripple` appears inside the pressed segment and file button near the press point and is gone within 450 ms; with reduced motion none | AC-5, FR-5, FR-7 | `npx playwright test material` |
| E6 | State layers | Format JSON: hover, then keyboard focus, then mouse down; a tree row hovered | `::before` opacity 0.08 on hover, 0.1 on focus, 0.1 when pressed; tree row 0.08 on hover | AC-6, FR-6 | `npx playwright test material` |
| E7 | Snackbar (retired) | — | retired with spec 013 FR-12, which removes the snackbar; spec 013 E17 checks that none appears | AC-7, FR-8 | `npx playwright test material` |
| E8 | No glow or floating | page watched | `body::before` has no background image; no running animation named `aurora-drift` or `float`; results still fade in | AC-8, FR-9 | `npx playwright test material` |
| E9 | File button in the input panel | page at 1280 px; open a file | `.file-label` and `#file-name` are inside `#input-panel .panel-head`; the toolbar holds no file input; file name shows | AC-9, FR-10 | `npx playwright test material` |
| E10 | Contrast | both themes: text on surface and container, on-primary on primary, on-secondary-container on secondary container, inverse pair of the snackbar, tree colours on the text-box colour, current-mark ring and focus on the toolbar | text ≥ 4.5:1; marks, icons and focus ≥ 3:1 | AC-10, FR-11, NFR-1 | `npx playwright test material` |
| E11 | Earlier behaviour unchanged | the whole browser suite | all pass; only look checks replaced by this spec are updated or retired | AC-11, FR-12 | `npx playwright test -c tests/browser/playwright.config.ts` |
| E12 | Error in the snackbar (retired) | — | retired with spec 013 FR-12; the error shows in the result panel (spec 013 E16) | spec §7, FR-8 | `npx playwright test material` |
| E13 | Screenshots reviewed by a person | 390, 1280, 1920 px, light and dark | each looks like a Material page per spec §8 | FR-1 to FR-10 | by hand: spec §8 steps 2 to 8 |
| E14 | Guardrail: nothing leaves or is stored | paste JSON, run every action, network log and storage open | no request carries the input; storage holds only the theme choice; snackbar is page text only | guardrail: user JSON never leaves the device or is stored | `npx playwright test privacy` and `material` |

## Scenario catalogue (things real users will do that nobody wrote down)
- Tab through every control: the focus state layer and focus ring both show.
- Open a long-named file: the name is cut with an ellipsis in the panel head.
- Use a touch screen: ripple from the finger, no stuck hover layer.
