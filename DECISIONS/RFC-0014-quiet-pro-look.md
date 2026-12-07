---
id: RFC-0014
title: Quiet Pro Look
status: approved
classification: internal
signoffs_required: 1
approvers: []
requested_by: Hemanth Karuturi
request_source: Manual test of RFC-0013 with screenshots, 2026-12-07 ("still some visual clutter in full screen … something professional touch missing")
owner: karuturihemanth@gmail.com
supersedes: []
related_rfcs: [RFC-0008, RFC-0009, RFC-0012, RFC-0013]
author: karuturihemanth@gmail.com
created: 2026-12-07
support: [Hemanth Karuturi]
approved_by: [karuturihemanth@gmail.com]
---

# RFC-0014 — Quiet Pro Look

## 1. Summary
We will give JSON Studio a calm, professional look, like a developer tool. All action buttons are plain; only the last-used one is tinted. Panels have no frames inside frames. Full screen is one bar plus the content. The footer becomes a status bar. The theme switch becomes one icon, and the indent choice becomes a small menu.

## 2. The need
**User scenario:** After the compact layout (RFC-0013), the page fits more JSON, but it still looks busy. Five coloured pill buttons compete, panels are framed two or three times, and full screen stacks a toolbar, a title row and a framed box with big blue zoom circles.
**Done means:** One accent colour on the toolbar. One frame per panel. Full screen shows a single bar above edge-to-edge content. The user reads it as a professional tool.

## 3. Interview record
| # | Question | Answer | Effect |
| --- | --- | --- | --- |
| 1 | Is the compact layout right? | The normal view is OK; full screen is still cluttered; a professional touch is missing | Confirmed |
| 2 | Which toolbar style? | Quiet pro: only Check JSON coloured; the others are plain icon-and-text buttons with a subtle hover; 6 px corners instead of pills; thin dividers between groups | Tension (replaces the Material filled, tonal and pill look of spec 008) |
| 3 | How should full screen look? | One bar only: no panel title row; Tree/Graph and the exit button move into the top bar; content edge to edge with no inner frame | Tension (changes spec 011's panel heading in full screen) |
| 4 | Other clean-ups? | Theme as one sun/moon icon; indent as a small menu; a status bar footer; flat panels with no inner border | Confirmed |
| 5 | Graph zoom buttons? | One small neutral grouped control at the bottom right: −, zoom %, +, Fit | Tension (spec 009 FR-9 puts them at the top right) |
| 6 | Who requests, owns and supports it? | Hemanth Karuturi | Confirmed |
| 7 | (Hand check of the build, 2026-12-07) What should the Result panel show after an action? | Only problems: no success box, no "Formatted JSON" label, no pop-up notification; the status bar already shows the verdict and size. Errors, refusals and repeated-key warnings still show | Tension (removes spec 008's snackbar and the success messages of specs 001-003) |
| 8 | What shows after Check JSON on valid input? | One quiet line with the top-level item count, plus any repeated-key warnings | Confirmed |
| 9 | What replaces the blue focus ring around a clicked text box? | No ring; the line under that panel's heading turns blue while the box has focus | Tension (spec 005 FR-7's focus outline, for text boxes) |
| 11 | Should Check JSON stay highlighted? | No: it stood out when the app was a validator; in JSON Studio all actions are equal, so Check JSON is plain like the others | Confirmed (replaces row 2's "only Check JSON coloured") |
| 12 | (2026-12-07) The user made an icon set (`files/json-studio-icons/`). Where does it go? | "Update all the icons in the app in all places": the browser tab, the home-screen / installed-app icon, and the top-bar logo from the set's header snippet (icon plus "JSON Studio" wordmark) | Tension (spec 010 FR-2's braces icon before the name) |
| 10 | The page looked better at 90% browser zoom. What gets smaller? | Everything by about 10%, code text included; touch keeps 44 px buttons | Tension (spec 007 NFR-2's 16 px body text; spec 012's 34 px / 14 px controls and unchanged code text) |

### Read-back
- **Confirmed:** quiet toolbar with one accent; 6 px corners; dividers; one-icon theme toggle; indent menu; status bar footer; flat panels; full screen as one bar plus content; grouped zoom control at the bottom right; Hemanth Karuturi owns it.
- **Tensions:** spec 008's Material buttons (filled, tonal, outlined pills) and segmented switches change; spec 009's zoom-button place changes; spec 011's full-screen heading changes. The current-action ring, busy mark, ripple, contrast and touch sizes stay.
- **Open decisions:** none.
- **Docs to update after approval:** specs 007, 008, 009, 011 and 012 (amended); ARCHITECTURE.md (status bar, theme toggle).
- **Added 2026-12-07 (row 12):** the user's icon set replaces every app icon. Re-approval needed.
- **Added 2026-12-07 after the hand check (rows 7-10):** quieter results, a heading-line focus mark for text boxes, and a 10% smaller scale. Re-approval needed.

## 4. Proposal
**Toolbar.** All four actions (Check JSON, Format JSON, Minify JSON, Show tree) are equal plain buttons; the only accent on the bar is the last-used action's tint (row 11). They are plain buttons: icon and name, no fill, a light tint on hover. A thin vertical divider separates the action group from the right end. All corners are 6 px. The current-action mark and busy mark (spec 007) stay, drawn to suit the plain buttons.

**Indent.** A small menu next to Format JSON reads "2 spaces ▾" and offers 2 spaces, 4 spaces and Tab. The separate "Indent" label goes; the menu keeps "Indent" as its name for screen readers.

**Theme.** One icon button shows a moon in light mode and a sun in dark mode. Pressing it switches theme. It works as the old switch did, including remembering the choice.

**Panels.** Each panel has one frame. The editor, result text, tree and graph sit flush inside it, separated from the heading row by a thin line, with no extra border or inner margin.

**Full screen.** The panel's heading row is not shown. The top bar holds the actions, then (for Result) Tree/Graph, then the exit button at its right end. The content fills the rest of the window edge to edge. No gap shows between the bar and the content.

**Graph zoom.** One small neutral box in the bottom-right corner holds −, the zoom percentage, + and Fit.

**Status bar.** The footer becomes a thin status bar. On the left: "Valid JSON" or "Invalid JSON" after a check or action, and the input's size and line count. On the right: a lock icon and "Stays on this device". It is computed in the page and never sent or saved.

**Quieter results.** A successful action shows only its output, tree or graph: no green message box, no label above the output, and no pop-up notification. The status bar carries the verdict and size. Check JSON on valid input shows one quiet line with the top-level item count. Errors, refusals, the "too large to show" note and repeated-key warnings still show in the panel.

**Focus.** Clicking into the input or output box draws no ring around it; the line under that panel's heading turns blue instead.

**Scale.** Everything is about 10% smaller, as at 90% browser zoom: text, headings, controls and code text. Touch screens keep 44-pixel buttons.

**App icon.** The user's icon set (row 12) replaces every app icon: the browser tab icon (SVG, with ICO and PNG fall-backs), the Apple home-screen icon, and a small web-app manifest naming the 192 and 512 px icons so phones and desktops use it for a shortcut. The top bar shows the set's logo: the icon and the "JSON Studio" wordmark, "JSON" in the text colour and "Studio" in the accent, following the theme. The large 1024 px and "icon with name" pictures are store and social art, not used by the page.

**Unchanged.** The colour tokens of spec 008 (the accent is used less), the behaviour of every action, keyboard use, and touch sizes.

## 5. Alternatives considered
- **Toned-down Material:** keeps pills with only Check filled; less change, but still the rounded consumer look. Not chosen.
- **Icon-only toolbar:** most minimal, but names are hidden until hover. Not chosen.
- **Hide the top bar in full screen:** most room, but the actions go away. Not chosen.

## 6. Risks and objections
- Plain buttons must still look clickable and meet 3:1 contrast for their edges or hover state; the current-action mark must stay visible without a fill.
- The theme icon must have an accessible name that says what it does ("Switch to light theme").
- The status bar must not read the input on every keystroke for big files; line count and size reuse what the line numbers already count.

## 7. Impact
**Repos touched:** this repo only (jsonformatter): `index.html`, page stylesheets, `main.js` and `full-screen.js` glue, browser tests. No Rust or core change.
**Relations:** amends 010-app-name (the heading's icon), 007-workspace-layout (16 px body text), 008-material-theme (button and switch look, snackbar), 009-graph-view (zoom control place), 011-panel-full-screen (heading in full screen), 012-compact-layout (footer, toolbar contents, control and code text sizes).
**Constitution check:**
- User JSON never leaves the device: the status bar is computed in the page; no network request.
- User JSON is never logged or stored: the status shows counts only, not content; nothing is saved except the theme choice, as today.
- No third-party scripts: our own CSS and markup. The icons and manifest are files served with the page; no outside host.
**Cost / performance / security notes:** small. The status reuses the line count already kept for the line numbers.

## 8. Cross-repo contract (only if classification is `api`)
N/A, internal.

## 9. Out of scope
- New colours or fonts.
- Hiding the top bar in full screen.
- Status bar showing the cursor position or the JSON path.
- Resizable panels.

## 10. Open questions
_None._
