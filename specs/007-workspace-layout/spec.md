---
id: 007-workspace-layout
rfc: RFC-0007
title: Workspace Layout
status: approved
created: 2026-12-04
author: karuturihemanth@gmail.com
requested_by: Hemanth Karuturi
owner: karuturihemanth@gmail.com
implemented_by: [karuturihemanth@gmail.com]
support: [Hemanth Karuturi]
extends: []
depends_on: []
builds_against: []
amends: [005-ui-redesign, 006-aurora-glass]
approved_by: [karuturihemanth@gmail.com]
---

# Spec: Workspace Layout

## 1. Problem
The page wastes space, scatters its buttons, gives no sign of which action ran, and lets a long tree run off the page (RFC-0007 §2). This feature rearranges the page into a full-window workspace and improves feedback and the tree's look.

## 2. Users and context
The visitors of spec 005 §2, especially people working with large JSON on laptop (1280 × 800) and wide (1920 × 1080) screens.

## 3. User stories
- **US-1**: As a visitor, I want all actions in one tidy toolbar so that I find them at once.
- **US-2**: As a visitor with a large file, I want the input and the result to fill my screen so that I can read more of it.
- **US-3**: As a visitor, I want to see which action I pressed and that it is working so that I trust the result.
- **US-4**: As a visitor reading a tree, I want arrows, level lines and colours so that I can follow its structure.

## 4. Functional requirements
- **FR-1**: The top of the page MUST be a slim title bar holding the title and the one-line intro, at most 72 pixels high at 1280 pixels wide and wider.
- **FR-2**: One toolbar MUST sit between the title bar and the panels, holding, in this order: Check JSON; Format JSON with its indent choice beside it; Minify JSON; Show tree; then the file picker and the light/dark switch at the end. From 1440 pixels wide it MUST be one row. Narrower, it MAY wrap, keeping each control whole and the indent choice beside Format JSON.
- **FR-3**: From 62 rem (about 992 pixels) wide, the page MUST use the full window width (minus a margin of at most 24 pixels each side), the input and result panels MUST sit side by side and reach the bottom of the window, and the page itself MUST NOT scroll when the window is at least 700 pixels high. Below 700 pixels high, panels keep a minimum height of 420 pixels and the page may scroll.
- **FR-4**: The input box MUST fill its panel's height. Any result longer than the result panel (formatted or minified text, the tree, messages) MUST scroll inside the panel; the panel MUST NOT grow.
- **FR-5**: Below 62 rem wide, the toolbar wraps above the input, the input panel comes before the result panel, the input box is at least 20 rem high, and the result panel is at most 75% of the window height and scrolls inside.
- **FR-6**: After an action runs, its button MUST stay marked as the current action (a visible ring and tint, and marked as current for screen readers) until another action runs. Opening a file clears the mark.
- **FR-7**: From the moment an action button is pressed until its result shows, the button MUST show a busy mark and be marked busy for screen readers. The busy mark MUST be drawn before the work starts.
- **FR-8**: A pointer click on any toolbar button MUST show a ripple spreading from the click point, lasting at most 500 ms. With reduced motion asked for, there MUST be no ripple; FR-6 and FR-7 stay.
- **FR-9**: The result heading MUST read "Result" until an action runs, then "Result · " followed by that button's name (for example "Result · Show tree"). Opening a file returns it to "Result". This amends spec 005 FR-6.
- **FR-10**: In the tree, a row that can open MUST show an arrow pointing right when closed and down when open, turning within 200 ms. Each level MUST show a faint vertical guide line. Keys, text values, numbers, true/false and null MUST each have their own colour. Tree behaviour of spec 004 MUST NOT change.
- **FR-11**: Everything else MUST stay as in specs 005 and 006: button names (other than the heading in FR-9), messages, the aurora look and motion, the one shared result panel, keyboard use and focus, and the behaviour of specs 001 to 004. This amends spec 006 FR-8 (layout) and RFC-0006 §9 (ripple).

## 5. Non-functional requirements
- **NFR-1**: All text, including each tree colour, the current-action mark and the busy mark, MUST meet WCAG AA contrast (4.5:1 text, 3:1 marks and controls) in both themes.
- **NFR-2**: No sideways scroll at 390, 1280 and 1920 pixels wide; controls at least 44 pixels high; body text at least 16 pixels.
- **NFR-3**: The speed targets of specs 002, 003 and 004 MUST still be met.

## 6. Acceptance criteria
- **AC-1**: Given a 1280 × 800 window, when the page is shown, then the title bar is at most 72 pixels high and the toolbar comes next, with controls in the FR-2 order. (covers FR-1, FR-2)
- **AC-2**: Given a 1440-pixel-wide window, when the page is shown, then every toolbar control is on one row. (covers FR-2)
- **AC-3**: Given 1280 × 800 and 1920 × 1080 windows, when a 10,000-item file is opened and its tree's top row is opened, then the panels reach the bottom of the window within 24 pixels, the page does not scroll, and the tree scrolls inside the result panel. (covers FR-3, FR-4)
- **AC-4**: Given a 1280 × 600 window, when the page is shown, then each panel is at least 420 pixels high. (covers FR-3)
- **AC-5**: Given a 390 × 844 window, when the page is shown, then the toolbar is above the input, the input box is at least 20 rem high, and the result panel is at most 75% of the window high. (covers FR-5)
- **AC-6**: Given valid JSON, when the user presses Format JSON and then Minify JSON, then only Minify JSON is marked current; after opening a file, no button is. (covers FR-6)
- **AC-7**: Given any action, when its button is pressed, then the busy mark is drawn before the work starts and is gone when the result shows. (covers FR-7)
- **AC-8**: Given normal motion, when a toolbar button is clicked, then a ripple starts at the click point and is gone within 500 ms; with reduced motion, no ripple appears. (covers FR-8)
- **AC-9**: Given the page, when nothing has run the heading reads "Result"; after Show tree it reads "Result · Show tree"; after opening a file it reads "Result". (covers FR-9)
- **AC-10**: Given a tree, when a closed row is opened, then its arrow turns from right to down within 200 ms, each level shows a guide line, and keys, text, numbers, true/false and null each have a different colour. (covers FR-10)
- **AC-11**: Given the browser tests of specs 001 to 006, when they run after the change, then they pass, with layout checks updated to this spec. (covers FR-11)
- **AC-12**: Given each theme, when the colours of tree text, current mark and busy mark are measured, then they meet NFR-1. (covers NFR-1)
- **AC-13**: Given 390, 1280 and 1920 pixel widths, when the page is shown, then nothing scrolls sideways and the sizes of NFR-2 hold. (covers NFR-2)

## 7. Failure behaviour
- If an action fails, its message shows in the result panel as today; the button still becomes current and its busy mark is removed (FR-6, FR-7).
- On a huge input the busy mark may stop moving while the work runs; it is still visible (RFC-0007 §6).
- If the window is too short for the minimum panel height, the page scrolls instead of squeezing the panels (FR-3).

## 8. Manual test
1. Build and run the page (`wasm-pack build src/wiring --target web --out-dir ../pages/pkg`, then `node tests/browser/serve.mjs`) and open http://localhost:4173 in a maximised laptop or wide window.
2. Expect a slim title bar, one toolbar row in the FR-2 order, and two panels filling the rest of the window with no page scroll bar.
3. Open `tests/data/sample-10000-records.json`, press Show tree, open the top row. Expect the tree to scroll inside the result panel and the heading to read "Result · Show tree"; Show tree is marked current.
4. Click Format JSON. Expect a ripple from the click point, a short busy mark, then the formatted text filling the result panel and scrolling inside it; Format JSON is now the only current button.
5. In the tree, expect arrows that turn when rows open, faint level lines, and different colours for keys, text, numbers, true/false and null.
6. Switch to Light and repeat steps 3 to 5. Expect the same, readable in light colours.
7. Narrow the window to phone width. Expect the toolbar to wrap above the input, then the input, then the result.
8. Turn on reduced motion and click a button. Expect no ripple; the current mark and busy mark still show.

## 9. Out of scope
As RFC-0007 §9.

## Changes
- 2026-12-04: Amended by 008-material-theme (RFC-0008). FR-2: the file button and file name move from the toolbar to the input panel header (spec 008 FR-10). FR-8: the ripple now applies to every button and segment (spec 008 FR-7). FR-6 and FR-10 colours retuned to the Material palette (spec 008 FR-11). Re-approval needed.
- 2026-12-07: Amended by 012-compact-layout (RFC-0013). FR-1 and FR-2: the title bar merges into the toolbar as one top bar; the intro sentence moves to a footer. NFR-2: the 44-pixel control height now applies to touch screens only; with a mouse, controls are 32 to 36 pixels (spec 012 FR-4). Re-approval needed.
- 2026-12-07: Amended by 013-quiet-pro-look (RFC-0014). NFR-2: body text is 14.4 px (the page is 10% smaller, spec 013 FR-14); controls stay at least 44 px on touch screens. Re-approval needed.
