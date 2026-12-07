---
id: RFC-0013
title: Compact Layout
status: approved
classification: internal
signoffs_required: 1
approvers: []
requested_by: Hemanth Karuturi
request_source: Chat with screenshots, 2026-12-07 ("icons, text everything looks big … actual area that I see results is smaller")
owner: karuturihemanth@gmail.com
supersedes: []
related_rfcs: [RFC-0007, RFC-0008, RFC-0012]
author: karuturihemanth@gmail.com
created: 2026-12-07
support: [Hemanth Karuturi]
approved_by: [karuturihemanth@gmail.com]
---

# RFC-0013 — Compact Layout

## 1. Summary
We will make JSON Studio's controls and spacing compact, so the input and result fill more of the window. The title and toolbar become one bar. The "Paste JSON" row goes away. The Tree/Graph switch moves into the result panel's heading. Panel padding gets thinner. The text inside the input box, tree and graph stays the same size.

## 2. The need
**User scenario:** A user works with a large file (10,000 items) on a laptop at 150% display scaling. Big buttons, two heading rows and wide padding take about a third of the window, even in full screen. Little room is left for the JSON.
**Done means:** At 1440 × 900, the input and result areas start no more than about 120 px below the top of the page (today about 300 px). Mouse users get compact controls. Touch screens keep 44-pixel buttons. Code text is unchanged.

## 3. Interview record
| # | Question | Answer | Effect |
| --- | --- | --- | --- |
| 1 | How compact should it get? | Compact: buttons 32–36 px high, toolbar text about 14 px, less panel padding (like VS Code or jsoncrack) | Tension (specs 005, 007, 008 require 44-px controls and 16-px body text) |
| 2 | Which rows go or merge? | Merge the title and toolbar into one bar; remove the visible "Paste JSON" label; put Tree/Graph in the result panel heading; panel padding from 24 px to about 12 px | Confirmed |
| 3 | What stays visible in full screen? | Keep the toolbar, made slimmer, as today | Confirmed |
| 4 | Should code text (input, tree, graph) shrink? | No, keep it as it is | Confirmed |
| 5 | Who requests, owns and supports it? | Hemanth Karuturi | Confirmed |

### Read-back
- **Confirmed:** compact controls; one bar for title and toolbar, with a shorter tagline or none; no visible "Paste JSON" label (it stays for screen readers); Tree/Graph in the result heading; thinner panel padding and gaps; full screen keeps a slimmer toolbar; code text unchanged; Hemanth Karuturi owns it.
- **Tensions:** earlier specs require 44-pixel controls and 16-pixel body text. Proposal: keep 44 px on touch screens only (spec 005 already says "on touch screens"), and treat toolbar labels as control text, not body text.
- **Open decisions:** none.
- **Docs to update after approval:** the size rules in specs 007 and 008 (amended through the new spec's relations); ARCHITECTURE.md only if the page structure changes.

## 4. Proposal
**One top bar.** The `{} JSON Studio` name sits at the left of the toolbar row, followed by Check, Format with its indent choice, Minify, Show tree, and the light/dark switch at the right. The tagline becomes a short note under the name, or a tooltip if it does not fit. The privacy message ("Your text stays on this device") stays visible somewhere on the page.

**Compact controls.** With a mouse, buttons and segmented choices are about 34 px high with 14 px labels and 16 px icons. On touch screens (`pointer: coarse`) they stay 44 px.

**Less chrome.** Panel padding goes from 24 px to about 12 px. The gaps between the bar and the panels get smaller. Panel headings are one slim row: the title, then the file button (Input) or the Tree/Graph switch (Result), then the full-screen button. The "Paste JSON" label stays only for screen readers, and the box shows a placeholder.

**Graph controls.** The +, − and Fit buttons get smaller to match the other controls.

**Unchanged.** Code text size in the input box, result text, tree and graph. Colours, light/dark, animations and full-screen behaviour.

## 5. Alternatives considered
- **Medium density (40-px buttons):** smaller change, but gains little room. Not chosen.
- **A Comfortable/Compact switch:** more work and one more control on the toolbar. Not chosen.
- **Hide the toolbar in full screen:** most room, but the user wants the actions to stay visible. Not chosen.
- **Smaller code text:** more lines on screen, but harder to read. Not chosen.

## 6. Risks and objections
- Smaller mouse targets (34 px) are still above the WCAG 2.2 minimum (24 px). Touch keeps 44 px.
- One bar at narrow widths: the bar wraps below about 1280 px. The rule that the toolbar fits on one row from 1440 px wide must still hold with the name added.
- Removing the visible label: the input box must keep an accessible name. Browser tests check it.

## 7. Impact
**Repos touched:** this repo only (jsonformatter): `index.html`, the page stylesheets, and browser tests. No Rust or core change.
**Relations:** amends 007-workspace-layout (title bar, toolbar, panel heading, 44-px rule for mouse use) and 008-material-theme (its size rule). Extends 011-panel-full-screen (slimmer bar in full screen) and 009-graph-view (smaller zoom buttons).
**Constitution check:**
- User JSON never leaves the device: no new network request.
- User JSON is never logged or stored: nothing new is saved.
- No third-party scripts: CSS and markup changes only.
**Cost / performance / security notes:** CSS and markup only. Speed targets are not affected.

## 8. Cross-repo contract (only if classification is `api`)
N/A, internal.

## 9. Out of scope
- A density switch.
- Changing code text size, colours or fonts.
- Hiding the toolbar in full screen.
- Resizing panels by dragging.

## 10. Open questions
_None._
