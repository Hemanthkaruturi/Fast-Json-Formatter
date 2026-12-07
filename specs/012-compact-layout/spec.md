---
id: 012-compact-layout
rfc: RFC-0013
title: Compact Layout
status: approved
created: 2026-12-07
author: karuturihemanth@gmail.com
requested_by: Hemanth Karuturi
owner: karuturihemanth@gmail.com
implemented_by: [karuturihemanth@gmail.com]
support: [Hemanth Karuturi]
extends: [011-panel-full-screen]
depends_on: []
builds_against: []
amends: [007-workspace-layout, 008-material-theme, 009-graph-view]
approved_by: [karuturihemanth@gmail.com]
---

# Spec: Compact Layout

## 1. Problem
This repo's share of RFC-0013 §2: smaller controls and less chrome on the page, so the input and result get more of the window.

## 2. Users and context
Anyone on the page. Mouse users get the compact sizes; touch screens (a coarse pointer) keep 44-pixel controls. The layout of spec 007 and the full screen of spec 011 otherwise hold.

## 3. User stories
- **US-1**: As a user with a large file on a laptop, I want compact controls and fewer heading rows so that more of the JSON fits on screen.

## 4. Functional requirements
- **FR-1**: The separate title bar MUST go. From 62 rem wide, one top bar MUST hold, left to right: the `{}` mark and "JSON Studio", then the toolbar controls in spec 007 FR-2's order, with the light/dark switch at the right end. From 1440 pixels wide it MUST be one row. This amends spec 007 FR-1 and FR-2.
- **FR-2**: Below 62 rem wide, the mark and name MUST take their own row at the top of the bar, and the controls wrap below it as in spec 007 FR-5.
- **FR-3**: The intro sentence ("Check, format, minify and browse JSON here. Your text stays on this device.") MUST move to a one-line footer at the bottom of the page, with text at least 14 pixels. The footer counts in spec 007 FR-3's no-page-scroll rule.
- **FR-4**: With a fine pointer (mouse), buttons, segmented switches, the file button and the full-screen buttons MUST be 32 to 36 pixels high, with 14-pixel labels and 16- to 18-pixel icons. With a coarse pointer (touch), they MUST stay at least 44 pixels high. This amends spec 007 NFR-2 and spec 008 NFR-3 for fine pointers.
- **FR-5**: Panel padding MUST be 12 pixels (±2), and the gaps between the top bar, the panels and the window edge MUST be 12 pixels or less.
- **FR-6**: Each panel heading MUST be one row. Input: "Input", then the file button, then the full-screen button. Result: the result heading (spec 007 FR-9), then the Tree / Graph switch when a tree is drawn, then the full-screen button. This amends spec 009 FR-1, which put the switch above the tree.
- **FR-7**: The "Paste JSON" label MUST NOT show; the input box MUST keep "Paste JSON" as its accessible name and show it as a placeholder when empty.
- **FR-8**: The graph's Zoom in, Zoom out and Fit buttons MUST follow FR-4's sizes. Their place and behaviour stay as in spec 009 FR-9.
- **FR-9**: In full screen (spec 011), the top bar of FR-1 stays pinned at the top and the panel fills the rest; spec 011's behaviour does not change otherwise.
- **FR-10**: The text size of the input box, the result text, the tree and the graph MUST NOT change. Colours, wording, motion and behaviour of specs 001 to 011 MUST NOT change otherwise.

## 5. Non-functional requirements
- **NFR-1**: At 1440 × 900 with a mouse, the top edge of the input box MUST be no more than 120 pixels from the top of the window.
- **NFR-2**: The contrast rules of spec 007 NFR-1 hold in both themes, including the footer. No sideways scroll at 390, 1280 and 1920 pixels wide.
- **NFR-3**: The speed targets of specs 002, 003 and 004 MUST still be met.

## 6. Acceptance criteria
- **AC-1**: Given 1440 × 900, then "JSON Studio" and every toolbar control sit in one row, with Light/Dark at the right end, and no separate title bar shows. (covers FR-1)
- **AC-2**: Given 390 × 844, then the mark and name are on their own row above the wrapped controls. (covers FR-2)
- **AC-3**: Given 1280 × 800, then the footer shows the intro sentence on one line at the page bottom, at least 14 px, and the page does not scroll. (covers FR-3)
- **AC-4**: Given a fine pointer, then each toolbar button, switch segment, the file button, the full-screen buttons and the graph buttons are 32 to 36 px high with 14 px labels; given a coarse pointer (touch emulation), they are at least 44 px high. (covers FR-4, FR-8)
- **AC-5**: Given 1280 × 800, then each panel's padding is 10 to 14 px and the gaps around the panels are at most 12 px. (covers FR-5)
- **AC-6**: Given Show tree has run, then the Tree / Graph switch is in the Result heading row, between the heading and the full-screen button; before any tree, no switch shows. The Input heading row holds "Input", the file button and the full-screen button. (covers FR-6)
- **AC-7**: Given the page, then no visible "Paste JSON" text shows, the input box's accessible name is "Paste JSON", and the empty box shows it as a placeholder. (covers FR-7)
- **AC-8**: Given the Result panel in full screen, then the one top bar is at the window's top and the panel fills the rest. (covers FR-9)
- **AC-9**: Given the input box, result text, tree and graph, then their font sizes are the same as before this change; the existing browser tests of specs 001 to 011, updated only for the moved label, switch and title, still pass. (covers FR-10, NFR-3)
- **AC-10**: Given 1440 × 900 and a mouse, then the input box's top edge is at most 120 px from the window top. (covers NFR-1)
- **AC-11**: Given both themes, then the footer text meets 4.5:1 contrast, and there is no sideways scroll at 390, 1280 and 1920 px. (covers NFR-2)

## 7. Failure behaviour
No new messages. If the window is too narrow for one row, the bar wraps as in FR-2 and spec 007 FR-5; controls stay whole.

## 8. Manual test
1. Build the WebAssembly, run `node tests/browser/serve.mjs`, open http://localhost:4173 at about 1440 × 900 (100% zoom).
2. Expect one bar at the top: `{} JSON Studio`, then Check, Format with Indent, Minify, Show tree, and Light/Dark at the right. No separate title row. Expect the intro sentence in a footer line at the bottom.
3. Expect buttons visibly smaller than before (about 34 px), the input box starting right under the bar, and no "Paste JSON" row; the empty box shows "Paste JSON" as a hint.
4. Open `tests/data/sample-10000-records.json` and press Show tree. Expect the Tree / Graph switch in the Result heading row, beside the full-screen button. Choose Graph; expect smaller +, − and Fit buttons.
5. Press the Result full-screen button. Expect the slim bar at the top and the graph filling the rest.
6. Switch to Light; expect the same layout and readable footer text.
7. In the browser's device mode at phone size (390 px, touch), expect the name on its own row, the controls wrapped below, and buttons at the full 44 px.

## 9. Out of scope
As RFC-0013 §9.

## Changes
- 2026-12-07: Amended by 013-quiet-pro-look (RFC-0014). FR-3: the footer becomes a status bar; the intro sentence goes. FR-8: zoom controls move to a bottom-right group (spec 013 FR-8, FR-9). FR-5: the 12-pixel padding now applies to the heading row and text blocks; the input box, result box, tree and graph sit flush in the panel (spec 013 FR-6). Found while planning 013. Re-approval needed.
- 2026-12-07: Amended by 013-quiet-pro-look (RFC-0014), after the hand check. FR-4: with a mouse, controls are 30 to 32 px with 13 px labels; FR-10: code text becomes 13.7 px (spec 013 FR-14). Re-approval needed.
