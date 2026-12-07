---
id: 011-panel-full-screen
rfc: RFC-0012
title: Panel Full Screen
status: approved
created: 2026-12-07
author: karuturihemanth@gmail.com
requested_by: Hemanth Karuturi
owner: karuturihemanth@gmail.com
implemented_by: [karuturihemanth@gmail.com]
support: [Hemanth Karuturi]
extends: [007-workspace-layout]
depends_on: []
builds_against: []
amends: []
approved_by: [karuturihemanth@gmail.com]
---

# Spec: Panel Full Screen

## 1. Problem
This repo's share of RFC-0012 §2: full screen for both panels and line numbers in the input.

## 2. Users and context
Anyone on the page, at any width, by mouse, touch or keyboard; panels and toolbar as in spec 007.

## 3. User stories
- **US-1**: As a user exploring a large graph or tree, I want the Result panel to fill the window so that I can see and move around more of it.
- **US-2**: As a user editing JSON, I want the Input panel to fill the window and show line numbers so that I can edit long text and know where I am.

## 4. Functional requirements
- **FR-1**: The Input panel heading and the Result panel heading MUST each hold a full-screen button: an expand icon with no visible text, whose accessible name and tooltip read "Full screen". It MUST show at every window width.
- **FR-2**: Pressing a panel's full-screen button MUST pin the toolbar to the top of the window and make that panel cover the whole window below it; the title bar and the other panel are covered, the page does not scroll, and every toolbar control MUST keep working. This holds also when the page was scrolled (phones).
- **FR-3**: While a panel is full screen, its button MUST show a collapse icon, and its accessible name and tooltip MUST read "Exit full screen". Pressing it, or pressing Esc anywhere on the page, MUST return the panel to its place in the layout.
- **FR-4**: Opening MUST animate the panel growing from its own place and size to the full area in 250 ms (± 50 ms); closing MUST play the reverse. When the system asks for reduced motion, both MUST be instant.
- **FR-5**: Going into and out of full screen MUST NOT change the panel's content or state: input text, cursor and scroll; the result text and heading; the tree's open rows and scroll; the graph's zoom and position; the Tree / Graph choice.
- **FR-6**: Only one panel can be full screen at a time; the other panel's button is covered while one is open.
- **FR-7**: After full screen opens, keyboard focus MUST stay on (or return to) the panel's button; after it closes, focus MUST return to the same button.
- **FR-8**: The input box MUST show a line-number column on its left: one number per line of text, starting at 1, aligned with its line, scrolling up and down with the text. The column MUST NOT be selectable or copied with the text, and is hidden from screen readers.
- **FR-9**: The input box MUST NOT wrap long lines; a line longer than the box scrolls sideways inside the box. Exception: while any line is longer than 1 MB (1,048,576 characters), the box MUST wrap every line at the box's edge, and each number MUST sit beside the first row of its line. The page itself MUST still not scroll sideways (spec 007 NFR-2).
- **FR-10**: The line numbers MUST update after typing, pasting, opening a file, or any action that replaces the input text, and MUST appear for an empty input (the number 1).
- **FR-11**: Layout, wording, colours and behaviour of specs 001 to 010 MUST NOT change otherwise.

## 5. Non-functional requirements
- **NFR-1**: On a 100 MB input, line numbers MUST stay aligned while scrolling and MUST be updated within 100 ms after an edit or after the text is placed in the box, measured in the browser on a laptop.
- **NFR-2**: The speed targets of specs 002, 003 and 004 MUST still be met.
- **NFR-3**: The full-screen button MUST be reachable by Tab, work with Enter and Space, be at least 44 × 44 pixels for touch, and its icon MUST meet 3:1 contrast in both themes. Line numbers MUST meet 4.5:1 text contrast in both themes.

## 6. Acceptance criteria
- **AC-1**: Given the page at 1280 × 800 and at 390 × 844, then each panel heading shows a button named "Full screen" with an expand icon and no visible text. (covers FR-1)
- **AC-2**: Given 1280 × 800, when the user presses the Result panel's full-screen button, then the toolbar's top is at the window's top, the panel covers everything below it to the window's bottom, and pressing Format JSON there formats the input; given 390 × 844 scrolled to the result panel, the same holds for the Input panel. (covers FR-2)
- **AC-3**: Given the Input panel is full screen, then its button is named "Exit full screen"; pressing it returns the panel to its place; pressing Esc does too. (covers FR-3)
- **AC-4**: Given normal motion settings, when full screen opens, then the panel grows from its own place to the full area in 200 to 300 ms, and the reverse on close; given reduced motion, the change is instant. (covers FR-4)
- **AC-5**: Given a tree with opened rows, and separately a graph zoomed in and moved, when the Result panel goes full screen and back, then the same rows are open and the zoom and position are the same; given input text with the cursor mid-text, the text and cursor are the same. (covers FR-5)
- **AC-6**: Given one panel is full screen, then the other panel's button cannot be pressed. (covers FR-6)
- **AC-7**: Given keyboard use, when the user Tabs to a full-screen button and presses Enter, then the panel opens and focus is on its button; after Esc, focus is on the same button. (covers FR-7, NFR-3)
- **AC-8**: Given the input `{\n"a": 1,\n"b": 2\n}`, then the column shows 1 to 4, each beside its line; scrolling a 10,000-line input keeps the numbers beside their lines; selecting all and copying gives only the JSON text. (covers FR-8)
- **AC-9**: Given a minified file just under 1 MB is opened, then the input shows one line numbered 1 that scrolls sideways inside the box, and the page has no sideways scroll at 390, 1280 and 1920 pixels wide. Given a pasted 4.6 MB one-line text followed by a second line, the box wraps, 1 sits beside the first row and 2 beside the second line's first row; deleting the long line turns wrapping off again. (covers FR-9)
- **AC-10**: Given an empty input the column shows 1; after pasting 3 lines it shows 1 to 3; after opening a 50-line file it shows 1 to 50. (covers FR-10)
- **AC-11**: Given the existing browser tests of specs 001 to 010, they still pass. (covers FR-11, NFR-2)
- **AC-12**: Given a 100 MB file opened, then after the text shows the line numbers are correct within 100 ms, and after typing one new line the count updates within 100 ms. (covers NFR-1)
- **AC-13**: Given both themes, then the button icon meets 3:1 and line numbers meet 4.5:1 contrast, and the button is at least 44 × 44 pixels. (covers NFR-3)

## 7. Failure behaviour
No new error message exists. If the window is resized while full screen, the panel keeps covering the area below the toolbar. Results of actions run while full screen (including errors) show in the Result panel as usual.

## 8. Manual test
1. Build the WebAssembly, run `node tests/browser/serve.mjs`, open http://localhost:4173 at about 1280 × 800.
2. Expect an expand icon in the Input and in the Result panel headings; hovering shows "Full screen".
3. Open `tests/data/sample-10000-records.json`. Expect line numbers 1, 2, 3 … beside the text; scroll to the bottom and expect the numbers to stay beside their lines.
4. Press Minify JSON, then copy the result into the input. Expect one long line numbered 1, scrolling sideways in the box only.
5. Re-open the file, press Show tree, open some rows, switch to Graph, zoom and drag.
6. Press the Result panel's full-screen button. Expect the panel to grow smoothly to fill everything below the toolbar, with the same graph zoom and place.
7. Press Format JSON in the toolbar; expect it to work. Press Esc; expect the panel to shrink back to its place.
8. Press the Input panel's full-screen button, edit text, then press "Exit full screen". Expect the text and cursor kept.
9. With reduced motion turned on in the system, reload and repeat step 6. Expect an instant change.
10. Keyboard only: Tab to a full-screen button, Enter, then Esc. Expect focus back on the button.
11. At phone size (about 390 pixels wide), repeat steps 6 and 8.

## 9. Out of scope
As RFC-0012 §9.

## Changes
- 2026-12-07: FR-2 and AC-2 reworded. Found while planning: FR-2 said the panel covers "the area below the toolbar" and also the title bar, which sits above the toolbar; on phones a scrolled page could also hide the toolbar. User chose: in full screen the toolbar is pinned to the window's top and the panel fills the rest.
- 2026-12-07: FR-9 and AC-9 amended. Found while building: with no wrapping, a 4.6 MB one-line input froze the page for about 2 s and broke spec 004's 2-second tree target (3.5-4.9 s measured; 0.7 s with wrapping). User chose: wrap only while a line is over 1 MB; numbers then sit at each line's first row. This narrows RFC-0012 §4's "long lines no longer wrap".
- 2026-12-07: Amended by 013-quiet-pro-look (RFC-0014). FR-1 to FR-3: while full, the heading row hides and the exit button (and the Tree / Graph switch) sit in the top bar; content fills edge to edge (spec 013 FR-7). Re-approval needed.
