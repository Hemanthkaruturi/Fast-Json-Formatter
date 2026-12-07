---
id: 013-quiet-pro-look
rfc: RFC-0014
title: Quiet Pro Look
status: approved
created: 2026-12-07
author: karuturihemanth@gmail.com
requested_by: Hemanth Karuturi
owner: karuturihemanth@gmail.com
implemented_by: [karuturihemanth@gmail.com]
support: [Hemanth Karuturi]
extends: []
depends_on: []
builds_against: []
amends: [007-workspace-layout, 008-material-theme, 009-graph-view, 010-app-name, 011-panel-full-screen, 012-compact-layout]
approved_by: [karuturihemanth@gmail.com]
---

# Spec: Quiet Pro Look

## 1. Problem
This repo's share of RFC-0014 §2: calmer controls, one frame per panel, a one-bar full screen and a status bar.

## 2. Users and context
Anyone on the page, both themes, mouse and touch. The sizes of spec 012 (compact with a mouse, 44 px on touch) and the colour tokens of spec 008 stay.

## 3. User stories
- **US-1**: As a developer checking JSON, I want a calm toolbar and unframed content so that the page reads as a professional tool and my data stands out.
- **US-2**: As a user in full screen, I want one bar above my content so that nothing else takes room.

## 4. Functional requirements
- **FR-1**: Check JSON, Format JSON, Minify JSON and Show tree MUST all be plain buttons, none filled: icon and name, no fill, no border, no shadow, showing the state layers of spec 008 FR-6 on hover, focus and press. All buttons, the file button, the indent menu and switches MUST have 6-pixel corners (no pills). This amends spec 008 FR-3 and FR-5 (buttons no longer rise on hover).
- **FR-2**: A 1-pixel vertical divider in the outline-variant colour MUST separate the name, the action group, and the controls at the right end of the top bar.
- **FR-3**: The last-run action (spec 007 FR-6) MUST be marked by a light primary tint (12% primary over the bar) and primary-coloured text and icon, instead of the ring. It stays marked as current for screen readers. This amends spec 008 FR-11's ring.
- **FR-4**: The indent choice MUST be one menu beside Format JSON, showing the chosen value ("2 spaces", "4 spaces" or "Tab") with a down arrow, and offering those three. Its accessible name MUST be "Indent"; no visible "Indent" label shows. The choice and its effect on Format JSON stay as in spec 002. This amends spec 008 FR-4 for the indent choice.
- **FR-5**: The light/dark switch MUST be one icon button at the right end of the top bar: a moon while the page is light, a sun while dark. Pressing it switches to the other theme and remembers the choice as spec 005 FR-12 does. Its accessible name and tooltip MUST read "Switch to dark theme" or "Switch to light theme". This amends spec 008 FR-4 for the theme switch.
- **FR-6**: The input box, the result text box, the tree and the graph MUST have no border and no rounding of their own; they sit flush in their panel, below the heading row, separated from it by a 1-pixel outline-variant line. The panel keeps its rounded corners and shadow and clips its content. This amends spec 008 FR-1's text-box outline.
- **FR-7**: In full screen, the panel's heading row MUST NOT show. The top bar MUST then hold, after its usual controls: for the Result panel, the Tree / Graph switch (when a tree is drawn); then the exit button at the right end, before the theme button. The panel's content MUST fill the window from the bar's bottom edge to the window's bottom and sides, with no gap where the page behind shows. Leaving full screen puts both back. This amends spec 011 FR-1 to FR-3 for where the switch and button sit while full.
- **FR-8**: The graph's zoom controls MUST be one small neutral group in the graph's bottom-right corner, in this order: Zoom out (−), the current zoom as a percentage, Zoom in (+), Fit. The percentage updates after each zoom. Behaviour stays as in spec 009 FR-9. This amends spec 009 FR-9's top-right place and spec 012 FR-8.
- **FR-9**: The footer MUST be a one-line status bar. Left: after Check, Format, Minify or Show tree, "Valid JSON" or "Invalid JSON" with a small mark; then the input's line count and size ("1,204 lines · 34.5 KB", sizes as in the result messages). Right: a lock icon and "Stays on this device". The verdict MUST clear when the input text changes; line count and size MUST update with the text. For an opened file over 5 MB, which the input box does not show (spec 001 FR-2), the left side MUST show the file name and its size instead, with no line count. This amends spec 012 FR-3 (the intro sentence goes).
- **FR-10**: Colour tokens, wording of actions and the remaining messages, motion, keyboard use and behaviour of specs 001 to 012 MUST NOT change otherwise.
- **FR-11**: After a successful Format, Minify or Show tree, the Result panel MUST show only the output (text box and download, or the "too large to show" note), the tree or the graph: no success message box and no visible label above the output box. The output box keeps "Formatted JSON" or "Minified JSON" as its accessible name. After Check JSON on valid input, the panel MUST show one plain line "Top-level items: N" (N with thousands separators) and any repeated-key warnings, with no coloured box. Errors and refusals MUST still show in the panel as today. Together with the status bar this still shows everything spec 001 FR-3 asks for.
- **FR-12**: The page MUST NOT show the snackbar. This amends spec 008 FR-8.
- **FR-13**: The input and output text boxes MUST NOT draw a focus ring. While one has keyboard focus, the line under its panel's heading MUST turn primary and 2 pixels thick. Every other control keeps its focus outline (spec 005 FR-7).
- **FR-14**: The page MUST be about 10% smaller than spec 012 set it, as at 90% browser zoom: body text 14.4 px; headings scaled alike; with a fine pointer, controls 30 to 32 px high with 13 px labels and 15 to 16 px icons; code text (input, output, line numbers, tree) 13.7 px and graph text 12.2 px. With a coarse pointer, controls stay at least 44 px. This amends spec 007 NFR-2 (16 px body text) and spec 012 FR-4 and FR-10.
- **FR-15**: The page MUST use the user's icon set (RFC-0014 row 12) in every place an app icon shows: the browser tab icon (SVG, with ICO and 16, 32 and 48 px PNG fall-backs), the Apple home-screen icon (180 px), and a web-app manifest naming JSON Studio with the 192 and 512 px icons. The top-bar heading MUST show the set's logo (icon and "JSON Studio" wordmark, about 32 px high with a fine pointer), named "JSON Studio" for screen readers, with "JSON" in the text colour and "Studio" in the primary colour of the current theme. This amends spec 010 FR-2 (braces icon before the name).

## 5. Non-functional requirements
- **NFR-1**: Contrast in both themes: text ≥ 4.5:1 (including the current-action text, status text, zoom percentage); the plain buttons' hover tint, the dividers' neighbours, the theme and zoom icons and the menu's edge ≥ 3:1 where they mark a control (spec 007 NFR-1).
- **NFR-2**: The sizes of FR-14 hold for every control, including the menu, theme button and zoom group; no sideways scroll at 390, 1280 and 1920 px.
- **NFR-3**: On a 100 MB input, the status bar's line count MUST update within 100 ms after an edit (as spec 011 NFR-1). For inputs over 10 MB the size MAY wait until typing pauses, and MUST show within 1 s of the last edit; smaller inputs update the size with the count. No input text is shown, logged or stored by the status bar (constitution).

## 6. Acceptance criteria
- **AC-1**: Given the page before any action, then Check JSON, Format, Minify and Show tree all have a transparent background, no border and no shadow; every control's corner radius is 6 px. (covers FR-1)
- **AC-2**: Given 1440 × 900, then dividers of 1 px stand between the name and Check JSON, and between Show tree and the right-end controls. (covers FR-2)
- **AC-3**: Given Format JSON has run, then it has a primary tint background and primary text, is marked current for screen readers, and has no ring; after Minify JSON runs, only Minify is marked. (covers FR-3)
- **AC-4**: Given the page, then a menu named "Indent" shows "2 spaces"; choosing "Tab" then Format JSON indents with tabs; no visible "Indent" text. (covers FR-4)
- **AC-5**: Given dark mode, then one theme button named "Switch to light theme" shows a sun; pressing it makes the page light, renames it "Switch to dark theme" with a moon, and after a reload the page is still light. (covers FR-5)
- **AC-6**: Given the page, then the input box, the result box, the tree and the graph have 0 px borders and 0 px corners, and a 1 px line sits under each heading row. (covers FR-6)
- **AC-7**: Given a drawn graph and the Result panel full screen, then no heading row shows; the Tree / Graph switch and "Exit full screen" are inside the top bar; the content's top equals the bar's bottom (±1 px) and it reaches the window's bottom, left and right (±1 px). After Esc, the switch and button are back in the panel heading. (covers FR-7)
- **AC-8**: Given a graph, then one group in the bottom-right corner holds Zoom out, "100%", Zoom in, Fit in that order; after Zoom in it reads "125%". (covers FR-8)
- **AC-9**: Given `{"a":1}` and Check JSON, then the status shows "Valid JSON" and "1 line · 7 bytes"; given `{"a":}` and Check, "Invalid JSON"; typing one character clears the verdict and updates the count; the right side reads "Stays on this device" with a lock icon; opening a 48 MB file shows its name and "48.0 MB" with no line count. (covers FR-9)
- **AC-10**: Given the existing browser suites, updated only where they check the replaced look (ring, pills, segmented theme and indent, text-box outline, zoom place, footer sentence), then they pass. (covers FR-10)
- **AC-11**: Given both themes, then the contrast values of NFR-1 hold. (covers NFR-1)
- **AC-12**: Given a fine and a coarse pointer, then the menu, theme button and zoom controls follow FR-14's sizes; no sideways scroll at 390, 1280, 1920 px. (covers NFR-2)
- **AC-13**: Given a 100 MB input, then after typing one line the status line count is right within 100 ms and the size within 1 s; the status never contains input text. (covers NFR-3)
- **AC-14**: Given `{"a":1}`, after Format JSON the panel holds the output box (named "Formatted JSON") and the download, with no message box and no visible label; after Check JSON it shows only "Top-level items: 1"; given `{"a":}`, Check shows the line, column and message as today. (covers FR-11)
- **AC-15**: Given any action, then no snackbar appears. (covers FR-12)
- **AC-16**: Given a click into the input box, then it has no outline, and the input panel's heading line is 2 px in the primary colour; after Tab moves focus to the next control, the line is 1 px again. (covers FR-13)
- **AC-17**: Given a fine pointer, then body text is 14.4 px, Check JSON is 30 to 32 px high with 13 px text, and the input box text is 13.7 px; given a coarse pointer, Check JSON is at least 44 px high. (covers FR-14)
- **AC-18**: Given the page is open, then the tab icon, Apple icon and manifest links point at the new icon files, which load from the page's own host; the manifest lists the 192 and 512 px icons; the heading is named "JSON Studio" and shows the logo, whose "JSON" and "Studio" colours follow the theme with at least 4.5:1 contrast on the bar. (covers FR-15)

## 7. Failure behaviour
No new error messages. An action that fails (for example a file too big) leaves the verdict empty and shows its message in the Result panel as today. If the window is too narrow, the bar wraps as in spec 012 FR-2.

## 8. Manual test
1. Build the WebAssembly, run `node tests/browser/serve.mjs`, open http://localhost:4173 at your usual scaling.
2. Expect all four actions plain, none coloured; square-ish 6 px corners; thin dividers; a "2 spaces ▾" menu; one sun or moon icon at the right.
3. Open `tests/data/sample-10000-records.json`. Expect the status bar: line count and size on the left, lock and "Stays on this device" on the right.
4. Press Check JSON. Expect "Valid JSON" in the status and Check JSON tinted as current. Type a character; expect the verdict to clear.
5. Press Show tree, choose Graph. Expect a small zoom group bottom-right reading 100%; press + and see 125%.
6. Press the Result full-screen button. Expect one bar (with Tree / Graph and the exit button in it) and the graph filling the rest, no gap, no frame.
7. Press the theme icon. Expect the other theme; reload and expect it kept.
8. At 100% browser zoom, expect the page to look like the old build did at 90%.
9. Press Format JSON. Expect just the formatted text and the download button: no green box, no "Formatted JSON" label, no pop-up. Click into the input box; expect no blue border, only the line under "Input" turning blue.
10. Look at the browser tab and the top bar. Expect the new blue icon in the tab and the new logo (icon, "JSON", blue "Studio") at the top left; switch theme and expect the wordmark to stay readable. On a phone, "Add to Home Screen" should show the new icon.

## 9. Out of scope
As RFC-0014 §9.

## Changes
- 2026-12-07: Found while planning: AC-9 wrote the size as "7 B" while FR-9 says sizes are as in the result messages ("7 bytes"); and FR-9 did not say what shows for a file over 5 MB, whose text the input box does not hold. User chose: the message format ("7 bytes"), and for such a file its name and size with no line count. Re-approval needed.
- 2026-12-07: Found while building: an exact UTF-8 size of a 100 MB text takes 100-430 ms in the browser (measured: Blob 434 ms, TextEncoder 228 ms, ASCII scan 72-109 ms), so NFR-3's 100 ms cannot hold for the size; the line count takes about 5 ms. User chose: the count stays within 100 ms; over 10 MB the size updates after typing pauses, within 1 s. NFR-3 and AC-13 amended. Re-approval needed.
- 2026-12-07: From the user's hand check (RFC-0014 rows 7-10): FR-11 (no success box or label; Check shows the item count), FR-12 (no snackbar), FR-13 (heading-line focus mark for text boxes) and FR-14 (10% smaller, code text included) added; FR-10 no longer keeps code text sizes; NFR-2 and AC-12 point at FR-14; now also amends spec 007. Re-approval needed.
- 2026-12-07: User asked that Check JSON no longer stand out: it was the first feature when the app was a validator, but in JSON Studio all actions are equal (RFC-0014 row 11). FR-1, AC-1 and manual step 2 now make all four actions plain. Re-approval needed.
- 2026-12-07: User supplied an icon set (`files/json-studio-icons/`) and asked to use it in all places (RFC-0014 row 12). FR-15, AC-18 and manual step 10 added; now also amends spec 010 (heading icon). Re-approval needed.
- 2026-12-07: Amended by feature 014-tree-tools (RFC-0010 row 15): while the tree is shown, the Result panel also shows the tree tools bar (search, Expand all, Collapse all, path line) above the tree, so FR-11's "only the tree" includes that bar. FR-12 (no snackbar) stands: copying is confirmed on the copy button. Re-approval needed.
