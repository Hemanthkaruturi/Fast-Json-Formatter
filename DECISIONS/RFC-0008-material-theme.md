---
id: RFC-0008
title: Material Theme
status: approved
classification: internal
signoffs_required: 1
approvers: [karuturihemanth@gmail.com]
requested_by: Hemanth Karuturi
request_source: chat request with a screenshot, after checking the workspace layout (spec 007)
owner: karuturihemanth@gmail.com
supersedes: [RFC-0006]
related_rfcs: [RFC-0005, RFC-0007]
author: karuturihemanth@gmail.com
created: 2026-12-04
approved_by: [karuturihemanth@gmail.com]
---

# RFC-0008 — Material Theme

## 1. Summary
Replace the aurora glass look with a Google Material 3 style built from a Google-blue seed colour: plain Material surfaces, filled and tonal buttons, light borders, Roboto, icons in buttons, state layers, ripples, elevation on hover and a snackbar that repeats the result. Move the file button into the input panel. The workspace layout, wording and behaviour stay.

## 2. The need
**User scenario:** After checking the workspace layout, the requester found the gradient look and dark borders unappealing and the file button out of place in the top-right corner, away from the input it fills.
**Done means:** The page looks and reacts like a Google Material app in light and dark, the file button sits with the input, and everything works as before.

## 3. Interview record
| # | Question | Answer | Effect |
| --- | --- | --- | --- |
| 0 | (user report, with screenshot) | The workspace layout looks ok; the open-file button in the top-right corner should be on the input panel; prefers the Google Material theme with reactive elements; dislikes the gradient theme; borders too dark | Confirmed (the need); replaces the look of RFC-0006 |
| 1 | Seed colour? | Google blue, `#1A73E8` | Confirmed |
| 2 | How to build Material? | Own CSS and page script following Material 3 rules; no outside code | Confirmed (keeps the no-third-party-scripts rule) |
| 3 | Font? | Roboto, bundled with the page | Confirmed |
| 4 | Reactive touches? | Ripple and state layers; elevation on hover; icons in buttons; snackbar messages | Confirmed |
| 5 | Where does the file button go? | Input panel header, right of the "Input" title, with the file name beside it | Confirmed (amends spec 007 FR-2) |
| 6 | Snackbar text? | The result's first line, the same words as the panel, for about 4 seconds | Confirmed (no new wording) |
| 7 | Aurora extras? | Remove the glow; remove floating panels; keep the result fade-in | Confirmed |
| 8 | Button styles? | Check JSON filled blue; Format, Minify and Show tree tonal; light borders | Confirmed |
| 9 | Who requested and who approves? | Hemanth Karuturi, in this chat; Hemanth approves | Confirmed |
| 10 | Read-back | Looks right | Confirmed |

### Read-back
- **Confirmed:** Material 3 look from Google blue `#1A73E8`, light and dark, built in our own CSS and script. Roboto bundled. Check JSON is a filled button, the other actions tonal buttons, each with an icon; light borders. Every control has hover and press state layers and a ripple; cards and buttons rise on hover. A snackbar shows the result's first line for about 4 seconds. The glow and floating panels go; the result fade-in stays. The file button moves to the input panel header, with the file name beside it. Toolbar order, full-window panels, current and busy marks, the heading, the tree look, wording and behaviour stay.
- **Tensions:** None left. The ripple of spec 007 becomes the Material ripple on all controls.
- **Open decisions:** None.
- **Docs to update after approval:** README.md (look), ARCHITECTURE.md (styles, fonts, icons); spec 006 (look replaced) and spec 007 (file button placement, ripple on every control) amended with dated Changes lines.

## 4. Proposal
- **Colour:** a Material 3 colour scheme generated from Google blue for light and dark, with Material's surface, container and outline roles. Borders use Material's light outline colours, not dark lines. Both themes keep the light/dark switch and the computer's setting.
- **Shapes and elevation:** cards with Material's medium rounding and a low resting shadow that rises on hover; the toolbar as a Material surface.
- **Buttons:** Check JSON is a filled button; Format JSON, Minify JSON and Show tree are tonal buttons; the indent choice and the theme switch are Material segmented buttons; the open-file button is an outlined button. Each action shows a Material icon before its name.
- **Reactive elements:** every control shows Material state layers on hover, focus and press, and a ripple from the touch point; buttons and cards rise on hover. The snackbar slides up at the bottom with the result's first line, then leaves after about 4 seconds; screen readers hear the result once, from the panel.
- **File button:** in the input panel header, to the right of "Input", with the chosen file's name beside it.
- **Motion:** the glow and floating panels are removed; the result fade-in, tree arrow turn and busy mark stay; ripples and the snackbar slide follow the reduced-motion setting.
- **Unchanged:** toolbar order otherwise, full-window panels, current and busy marks, the "Result · <button>" heading, tree arrows, guides and type colours (retuned to the new palette), wording and all behaviour.

## 5. Alternatives considered
- **Material purple, teal or green seed:** rejected for Google blue.
- **Google's Material Web component library:** rejected: it adds third-party code to the page, which the constitution forbids.
- **Keep Inter:** rejected for Roboto, Material's font.
- **Short action words in the snackbar:** rejected; it would add new wording.
- **Outlined secondary buttons:** rejected for tonal buttons.
- **File button below the text box or with drag and drop:** rejected; header placement is simpler and drop is new behaviour.

## 6. Risks and objections
- **Snackbar repeats the panel:** it is hidden from screen readers so the result is not read twice.
- **Contrast:** Material roles are designed for contrast; every pair is still checked in both themes.
- **Page weight:** Roboto (about 60 KB) and the icons (inline drawings, a few KB) replace Inter (48 KB).
- **Ripples on huge inputs:** the page cannot draw while big inputs are processed, so a ripple may pause; the busy mark is drawn first as today.
- **Tests:** look tests of specs 005 to 007 that check aurora values are updated.

## 7. Impact
**Repos touched:** this repo only (jsonformatter): page styles, markup, page script and font files. The Rust core is untouched.
**Relations:** supersedes RFC-0006 (aurora look). Amends 006-aurora-glass (look replaced) and 007-workspace-layout (file button moves into the input panel; ripple on every control).
**Constitution check:**
- User JSON never leaves the device: no new network request; font and icons are served with the page.
- User JSON is never logged or stored: the snackbar shows the result message, which already appears on the page; nothing is stored.
- No third-party scripts: Material is followed in our own code; no library is added.
- Parse errors keep line and column: unchanged.
**Cost / performance / security notes:** about 15 KB more font weight; no extra work on the input.

## 8. Cross-repo contract (only if classification is `api`)
N/A, internal.

## 9. Out of scope
- Google's Material Web library or any other component library.
- Dragging and dropping a file.
- New wording, new actions, or a new page name.
- Tree tools (expand all, search, path), still planned as their own RFC.
- Dynamic colour from the user's wallpaper.

## 10. Open questions
_None._
