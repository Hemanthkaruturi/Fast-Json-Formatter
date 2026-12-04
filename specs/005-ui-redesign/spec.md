---
id: 005-ui-redesign
rfc: RFC-0005
title: Modern page layout and look
status: approved
created: 2026-12-04
author: karuturihemanth@gmail.com
requested_by: Hemanth Karuturi
owner: karuturihemanth@gmail.com
implemented_by: []
support: []
extends: []
depends_on: []
builds_against: []
amends: [001-json-validator, 004-tree-view]
approved_by: [karuturihemanth@gmail.com]
---

# Spec: Modern page layout and look

## 1. Problem
The page looks plain and does not guide a first-time visitor. This feature changes how the page looks and lays out its controls and results, with no change to what the checks, formats, minifies or trees return (RFC-0005 §2).

## 2. Users and context
Members of the public who paste or open JSON on a phone, a laptop or a wide screen, in a light or dark computer setting. They should understand the page in seconds.

## 3. User stories
- **US-1**: As a visitor, I want the input and the result side by side so that I can see what the result is for.
- **US-2**: As a visitor with a phone, I want the input above the result so that I can use the page on a small screen.
- **US-3**: As a visitor who uses a dark or light computer setting, I want the page to match it so that it is comfortable to read.
- **US-4**: As a keyboard user, I want every action to be a button with a visible focus so that I can use the page without a mouse.

## 4. Functional requirements
- **FR-1**: On wide screens the input MUST sit beside the output. On narrow screens the output MUST sit below the input, and the input MUST come first.
- **FR-2**: The page MUST have one output panel. It MUST show the result of the most recent action and replace the previous result.
- **FR-3**: Check JSON, Format JSON, Minify JSON and Show tree MUST each be a button. Each MUST run only when pressed. The format indent MUST be chosen next to its button.
- **FR-4**: Show tree MUST draw the tree only for valid input the user has just checked. For invalid, empty or over-limit input it MUST show the same message as the validator in the output panel (spec 004, FR-9).
- **FR-5**: The page MUST follow the computer's light or dark setting until the user chooses one with the switch in FR-12. Both settings MUST use the same layout and the same controls.
- **FR-12**: The page MUST have a switch that sets light or dark. A choice MUST override the computer's setting. The choice MUST be remembered in this browser after a reload. Only the choice is stored; the input never is (FR-9). The switch MUST be reachable and labelled, and MUST meet FR-7 and NFR-1.
- **FR-6**: Button names and messages MUST keep the same wording as today. The new names are the Show tree button and the two switch labels Light and Dark (FR-12). The wording is: buttons Check JSON, Format JSON, Minify JSON and Show tree; output panel labels Formatted JSON and Minified JSON (unchanged); messages as in specs 001 to 004, unchanged.
- **FR-7**: Every control MUST be reachable with the keyboard and MUST show a visible focus marker in both settings.
- **FR-8**: The page MUST NOT load fonts, icons, scripts or styles from outside the site. It MUST use the system font.
- **FR-9**: The page MUST NOT send the input over the network, store it or log it (unchanged from specs 001 to 004).
- **FR-11**: Buttons MUST look like one family. All buttons MUST have the same height and corner shape. Check JSON MUST be the only solid-colour button. The other buttons MUST be soft-coloured with a thin border. The indent choice MUST be one joined control, with the selected part clearly marked, placed next to Format JSON. The file picker MUST be styled to match the buttons.
- **FR-10**: Behaviour of specs 001 to 004 MUST stay the same, except for two changes: the tree trigger in FR-4 (spec 004 is amended to match), and opening a file only loads it. The check runs when the user presses Check JSON, as in FR-3 (spec 001 is amended to match).

## 5. Non-functional requirements
- **NFR-1**: Text and controls MUST meet WCAG AA contrast (4.5:1 for body text, 3:1 for controls and focus markers) in both light and dark settings.
- **NFR-2**: Body text MUST be at least 16 pixels. Buttons MUST be at least 44 pixels high on touch screens.
- **NFR-3**: Layout MUST work at 390 pixels wide (a phone), 1280 pixels wide (a laptop) and 1920 pixels wide (a wide screen) without sideways scrolling.

## 6. Acceptance criteria
- **AC-1**: Given a 1280-pixel-wide window, when the page is shown, then the input and the output panel are side by side. (covers FR-1, NFR-3)
- **AC-2**: Given a 390-pixel-wide window, when the page is shown, then the output panel is below the input and nothing scrolls sideways. (covers FR-1, NFR-3)
- **AC-12**: Given the computer is set to dark, when the user chooses light with the switch and then reloads the page, then the page is light. Given the user never chose, the page follows the computer. (covers FR-12, FR-5)
- **AC-3**: Given valid JSON pasted, when the user presses Format JSON and then Minify JSON, then the output panel first shows the formatted text and then only the minified text. (covers FR-2)
- **AC-4**: Given valid JSON pasted and checked, when the page is shown, then no tree appears until the user presses Show tree. (covers FR-3, FR-4)
- **AC-5**: Given invalid JSON pasted, when the user presses Show tree, then the output panel shows the validator's error and no tree. (covers FR-4)
- **AC-6**: Given the computer is set to dark, when the page is shown, then the page uses the dark colours. Given the computer is set to light, then it uses the light colours. (covers FR-5)
- **AC-7**: Given the page, when a user reads the buttons and messages, then their wording matches FR-6. (covers FR-6)
- **AC-8**: Given the page in each setting, when a user presses Tab through every control, then each control shows a visible focus marker. (covers FR-7)
- **AC-9**: Given the page, when a check runs, then the page makes no request to any other site, loads no outside font, and stores and logs nothing of the input. (covers FR-8, FR-9)
- **AC-10**: Given the page in each setting, when the colours of text and controls are measured against their background, then they meet the contrast in NFR-1. (covers NFR-1)
- **AC-11**: Given the page, when the browser tests of specs 001 to 004 run after the change, then they pass with any element locations they use updated to the new layout. (covers FR-10)

## 7. Failure behaviour
- If a result cannot be shown, the output panel shows the same plain message as today, and the rest of the page stays usable (FR-2, FR-10).
- If the computer does not report a light or dark setting, the page uses the dark colours (FR-5).
- If a page element is too small for the screen, the page still shows every control, by wrapping rather than cutting (NFR-3).

## 8. Manual test
1. Open the page on a laptop-width window (about 1280 pixels). Expect the input on the left and the output panel on the right.
2. Make the window narrow (about 390 pixels, or a phone). Expect the output panel below the input and no sideways scrolling.
3. Change the computer's setting between light and dark. Expect the page colours to change to match, with the same layout.
4. Paste `{"name": "Ada", "tags": ["x", "y"], "score": 1.0}`, press Check JSON, then Format JSON, then Minify JSON. Expect the output panel to show each result in turn.
5. Press Show tree. Expect the tree to appear, closed at the top.
6. Use only the Tab and Enter keys through every button and the indent choice. Expect a visible focus marker on each.
7. Take screenshots at 390, 1280 and 1920 pixels, in light and dark settings, and review them against the checklist in the plan.

## 9. Out of scope
As RFC-0005 §9.

## Changes
- 2026-12-04: Opening a file no longer checks it at once. The user presses Check JSON, as for pasted text. Found while planning: FR-3 says each action runs only when pressed, but spec 001 checked a file on open. The user chose to wait for Check JSON. Changed FR-10 to name this change, and added 001-json-validator to the amends list, because spec 001 is amended to match (its Changes section has the same dated line).
- 2026-12-04: Approval was refused three times, because the engine cannot compare the spec with its approved version (the approved text was never committed). The user ran a 60-minute code-edit bypass (logged in .groundwork/bypass.log) to start the build. The bypass does not approve this spec. Approval is still needed.
- 2026-12-04: Found after the first build: the buttons and the file picker looked unfinished. The user sent a reference design and chose: Check JSON as the one solid button, rounded corners, and a joined indent control. Added FR-11. Changes to the look only; no behaviour changes.
- 2026-12-04: The user asked for a light/dark switch on the page. RFC-0005 §9 had ruled this out, so the RFC is amended first (§3 rows 14 to 16, §4, §7, §9). The user chose: the switch overrides the computer's setting; the choice is remembered in this browser; the default follows the computer. Added FR-12 and AC-12, and changed FR-5 to say the switch can override it. Behaviour change: yes. Approval of RFC-0005 and this spec is needed again.
- 2026-12-04: Look replaced by 006-aurora-glass (RFC-0006). FR-11 (button look) and the system-font part of FR-8 are replaced by spec 006 FR-3 and FR-4. Layout, wording, switch, tree button and behaviour stay. Re-approval needed.
- 2026-12-04: The light/dark switch needs labels. The user chose: the switch reads Light and Dark. FR-6 now lists those two names as new, with Show tree. Wording change only; re-approval needed.
- 2026-12-04: Layout and the fixed "Result" heading amended by 007-workspace-layout (RFC-0007): a toolbar above full-window panels, and the heading reads "Result · <button name>" after an action (spec 007 FR-2 to FR-5, FR-9). Input still beside output, stacked on phones. Re-approval needed.
