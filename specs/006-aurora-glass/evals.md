---
id: 006-aurora-glass
spec: spec.md
spec_version: aa14ffafc48272bc3c9f0fe9406e0d660e427286a868b994c6a35125fa3ee20f
status: not-run
created: 2026-12-04
---

# Evaluations: Aurora Glass

| ID | Scenario | Input | Expected | Covers | How checked |
| --- | --- | --- | --- | --- | --- |
| E1 | Aurora base and glow in both themes | `emulateMedia` dark, then light | page background `rgb(11, 10, 20)` in dark, `rgb(245, 244, 251)` in light; `body::before`/`::after` backgrounds contain the violet `139, 92, 246` and teal `20, 184, 166` | AC-1, FR-1 | `npx playwright test aurora` |
| E2 | Panels are glass | page at 1280 px | both `.card`s: background alpha below 1, `backdrop-filter` contains `blur`, radius 20 px, border width 1 px | AC-2, FR-2 | `npx playwright test aurora` |
| E3 | Pill buttons, one gradient | page at 1280 px | every button's radius is at least half its height; only Check JSON has a `linear-gradient` background image; indent choice and theme switch are each one rounded group with the chosen part filled | AC-3, FR-3 | `npx playwright test aurora` |
| E4 | Inter served by the page | page loaded with the network log open | `document.fonts.check('16px Inter')` is true; the font request is to the page's own origin; no request leaves the site | AC-4, FR-4 | `npx playwright test aurora` |
| E5 | Motion runs | normal motion | `body::before` and both `.card`s have a running animation; glow cycle at least 20 s; float cycle 6 to 10 s; Check JSON hover moves it up by 1 to 3 px; after Format JSON the result has a fresh `appear` animation of 300 ms or less, also on a second Format JSON | AC-5, FR-5 | `npx playwright test aurora` |
| E6 | Reduced motion calms the page | `emulateMedia({ reducedMotion: 'reduce' })` | `body::before` and `.card` animation-name is `none`; button hover transition still set | AC-6, FR-6 | `npx playwright test aurora` |
| E7 | Big tree: at most 50 rows animate | `tests/data/sample-10000-records.json`, Check JSON, Show tree, open the top row | rows 1 to 50 may animate; row 51 and later have animation-name `none`; tree shown within spec 004's 2-second target | AC-7, FR-7, NFR-3 | `npx playwright test aurora` and `npx playwright test tree` |
| E8 | Earlier behaviour unchanged | the whole browser suite of specs 001 to 005 | all pass; only checks of the old look (spec 005 FR-11, old colour values, "no font request") are updated to this spec | AC-8, FR-8 | `npx playwright test -c tests/browser/playwright.config.ts` |
| E9 | No blur support | the page with `backdrop-filter` removed by an injected `@supports` override | panel background alpha is 1 and text contrast still meets NFR-1 | AC-9, FR-9 | `npx playwright test aurora` |
| E10 | Contrast on glass, worst case | in each theme: panel colour composited over the violet and over the teal glow colour; body text, muted text, buttons, focus ring, valid/error/warning colours | text at least 4.5:1; controls and focus at least 3:1 | AC-10, NFR-1 | `npx playwright test aurora` |
| E11 | Font size budget | the files in `src/pages/fonts/*.woff2` | total 150 KB or less | AC-11, NFR-2 | `npx playwright test aurora` |
| E12 | No sideways scroll, sizes kept | viewports 390, 1280, 1920 | `scrollWidth` equals `clientWidth`; body text at least 16 px; buttons at least 44 px high | AC-12, NFR-4 | `npx playwright test aurora` |
| E13 | Theme switch fades | press Light, then Dark | page background has a colour transition of 300 ms or less | FR-5 | `npx playwright test aurora` |
| E14 | Screenshots reviewed by a person | screenshots at 390, 1280 and 1920 px, light and dark | each passes the checklist in plan §6 | FR-1, FR-2, FR-3, FR-5 | by hand: spec §8 step 8 |
| E15 | Guardrail: input never leaves or is stored | paste JSON, Check, Format, Show tree, with network log and storage open | no request carries the input; storage holds only the theme choice | guardrail: user JSON never leaves the device or is stored | `npx playwright test privacy` |
| E16 | Guardrail: no third-party script | the page loaded | every script and font request is same-origin | guardrail: no third-party scripts | `npx playwright test aurora` |

## Scenario catalogue (things real users will do that nobody wrote down)
- Press Format JSON several times in a row: the fade replays each time and never leaves the result hidden.
- Switch theme while panels are floating: colours change, motion keeps going, nothing jumps.
- Resize the window from wide to phone: panels stack, glow stays behind them, no sideways scroll.
- Open the page with the font blocked (offline cache miss): text shows in the system font.
- Hold Tab through every control: each focus ring stays visible on the glass in both themes.
