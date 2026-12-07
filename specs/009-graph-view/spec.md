---
id: 009-graph-view
rfc: RFC-0009
title: Graph View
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
amends: []
approved_by: [karuturihemanth@gmail.com]
---

# Spec: Graph View

## 1. Problem
The row tree shows one value per line, which hides how a record is built (RFC-0009 §2). This feature adds a graph view of the same document, in the page, with limits that keep large files quick.

## 2. Users and context
The visitors of spec 005 §2, on phone, laptop and wide screens, in light and dark, often with files of thousands of records.

## 3. User stories
- **US-1**: As a visitor, I want to see my JSON as boxes joined by lines so that I see its shape at a glance.
- **US-2**: As a visitor with a large file, I want the graph to show a sample of each long list so that the page stays quick.
- **US-3**: As a visitor, I want to move and zoom around the graph so that I can read a picture larger than the panel.

## 4. Functional requirements
- **FR-1**: When Show tree draws a tree, the result MUST show a two-part "Tree" / "Graph" segmented switch above it. "Tree" MUST be chosen each time Show tree runs. Each choice MUST show its view of the same document as it was last left, until the next Show tree. With no tree drawn (spec 004 FR-9), no switch shows.
- **FR-2**: The graph MUST grow left to right: the top value is a box on the left, and each opened child box sits to the right of its parent, children stacked top to bottom in document order, with no two boxes overlapping.
- **FR-3**: Each object or list MUST be one box. Its header MUST name it: the key (or list index) and the count, as "key {n}" for an object and "key [n]" for a list; the top box has no key ("{n}" or "[n]"). Inside, the box MUST list its children, one line each: a simple value (text, number, true, false, null) as "key: value" in the tree's colours (spec 007 FR-10), with text cut at 80 characters followed by "…"; an object or list child as "key {n}" or "key [n]" with a dot at the right edge. A repeated key MUST carry the same repeat note as the tree (spec 004 FR-6). An empty object or list lists one line, "empty". A top value that is simple MUST show as one box holding that value.
- **FR-4**: A curved line MUST join each open child's dot to the left edge of that child's box.
- **FR-5**: Pressing a dot, or Enter or Space while it has focus, MUST open that child's box if closed and close it (with everything opened inside it) if open. A dot MUST show whether its box is open. Dots MUST be named for screen readers ("Open key" / "Close key").
- **FR-6**: A box MUST list at most its first 20 children. If it has more, a last line MUST read "+ N more" (N = children not yet listed); pressing it MUST list the next 20 (or the rest) and update N, removing the line when none are left.
- **FR-7**: When the graph is first shown, it MUST open the top box, its object and list children, and their object and list children, in document order level by level, and MUST stop opening once 100 boxes are drawn; the rest stay closed.
- **FR-8**: Object box headers MUST use the object tone and list box headers the list tone: light — object `#FFEFC2` with text `#261A00`, list `#FFD8E4` with text `#31111D`; dark — object `#574500` with text `#FFEFC2`, list `#633B48` with text `#FFD8E4`. Box bodies use the text-box colour and outline of spec 008 FR-1, with 12-pixel corners. Lines use the text-field outline colour.
- **FR-9**: Dragging the graph's background with a mouse or finger MUST move the picture. Buttons "Zoom in", "Zoom out" and "Fit" MUST sit in the graph's top-right corner; Ctrl+wheel MUST zoom around the pointer. Zoom MUST stay between 25% and 200%, each step ×1.25. Fit MUST scale and move the picture so every drawn box shows (not below 25%). The graph MUST stay inside the result panel; the page itself MUST NOT scroll sideways.
- **FR-10**: The keyboard MUST reach every dot, every "+ N more" line and the three buttons with Tab. With the graph area focused, arrow keys MUST move the picture and "+" and "−" MUST zoom. When focus moves to a dot or line outside the visible area, the picture MUST move to show it.
- **FR-11**: The graph MUST be built in the browser from the same tree data as the tree view, asking for one box's children when that box is listed. It MUST NOT send the input over the network, store it, or log it (RFC-0009 §7).

## 5. Non-functional requirements
- **NFR-1**: For the 10,000-record sample file (`tests/data/sample-10000-records.json`, 1.6 MB), choosing Graph MUST show the first picture in under 1 second, and opening a box or a "+ N more" line in under 200 ms, on the reference machine (spec 004 NFR-1), in the current stable Chrome.
- **NFR-2**: Text, header pairs, dots, lines, buttons and focus MUST meet WCAG AA contrast (4.5:1 text, 3:1 marks, lines and focus) in both themes. Every control MUST show a visible focus.
- **NFR-3**: No third-party script, style or font MUST be added; the graph is drawn by the page's own code.
- **NFR-4**: The browser tests of specs 001 to 008 MUST still pass.

## 6. Acceptance criteria
- **AC-1**: Given a drawn tree, when the result shows, then a Tree / Graph switch shows with Tree chosen; choosing Graph shows the graph, choosing Tree shows the tree as left; given invalid input, no switch shows. (covers FR-1)
- **AC-2**: Given `[{"id": 1, "name": "Ada", "tags": ["x"]}, {"id": 2}]`, when Graph is chosen, then the top box reads "[2]" and lists "0 {3}" and "1 {1}" with dots; the box "0 {3}" lists "id: 1", "name: \"Ada\"", "tags [1]"; the box "tags [1]" lists "0: \"x\""; each open child is joined to its box by a line; no boxes overlap; children sit right of parents. (covers FR-2, FR-3, FR-4, FR-7)
- **AC-3**: Given the open box "0 {3}", when its dot is pressed, then that box and those inside it close and its lines go; pressing it again opens it; Enter on a focused dot does the same. (covers FR-5)
- **AC-4**: Given the 10,000-record sample, when Graph is chosen, then the top box lists 20 lines and "+ 9980 more"; pressing it lists 40 lines and "+ 9960 more"; at most 100 boxes are drawn at first. (covers FR-6, FR-7)
- **AC-5**: Given each theme, when a graph shows, then object and list headers equal FR-8's colours, and every pair meets NFR-2. (covers FR-8, NFR-2)
- **AC-6**: Given a graph, when the background is dragged by 100 px, then the picture moves 100 px; Zoom in sets 125%; zoom never passes 25% or 200%; Fit shows every drawn box; the page has no sideways scroll at 390, 1280 and 1920 px. (covers FR-9)
- **AC-7**: Given a graph, when the user tabs, then focus reaches dots, "+ N more" lines and the three buttons, each with a visible focus; arrow keys move the picture. (covers FR-10)
- **AC-8**: Given a graph, then no request carries the input and nothing is written to storage or the console. (covers FR-11)
- **AC-9**: Given the sample file, then the first picture and one opening meet NFR-1. (covers NFR-1)
- **AC-10**: Given the browser tests of specs 001 to 008, when they run, then they pass. (covers NFR-3, NFR-4)

## 7. Failure behaviour
- If a box's children cannot be read, that box shows the validator's message in place of its lines; the rest stays.
- On a very small panel the buttons stay visible and Fit still shows every drawn box.

## 8. Manual test
1. Build and serve the page (`wasm-pack build src/wiring --target web --out-dir ../pages/pkg`, then `node tests/browser/serve.mjs`) and open http://localhost:4173.
2. Paste `[{"id": 1, "name": "Ada", "tags": ["x"]}, {"id": 2}]`, press Show tree. Expect the tree and a Tree / Graph switch above it.
3. Choose Graph. Expect a "[2]" box on the left, two boxes to its right joined by curved lines, and a "tags [1]" box further right. Object headers pale yellow, list headers pale pink.
4. Press the dot by "0 {3}". Expect that box and the "tags" box to close; press again to open.
5. Open `tests/data/sample-10000-records.json`, press Show tree, choose Graph. Expect 20 lines and "+ 9980 more" in the top box, at most 100 boxes, and the picture within about a second. Press "+ 9980 more"; expect 20 more lines.
6. Drag the background, use Zoom in, Zoom out and Fit, and Ctrl+wheel. Switch to Dark. Expect the dark tones and the same picture.
7. Choose Tree; expect the tree as you left it. On a phone width, drag with a finger and use the buttons.

## 9. Out of scope
As RFC-0009 §9.

## Changes
- 2026-12-07: Amended by 012-compact-layout (RFC-0013). FR-1: the Tree / Graph switch moves from above the tree into the Result panel heading row (spec 012 FR-6); zoom buttons get the compact sizes (spec 012 FR-8). Re-approval needed.
- 2026-12-07: Amended by 013-quiet-pro-look (RFC-0014). FR-9: the zoom controls become one group in the bottom-right corner with a zoom percentage (spec 013 FR-8). Re-approval needed.
