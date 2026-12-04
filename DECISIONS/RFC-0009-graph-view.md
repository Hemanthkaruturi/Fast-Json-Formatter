---
id: RFC-0009
title: Graph View
status: approved
classification: internal
signoffs_required: 1
approvers: []
requested_by: Hemanth Karuturi
request_source:
owner: karuturihemanth@gmail.com
supersedes: []
related_rfcs: []
author: karuturihemanth@gmail.com
created: 2026-12-04
approved_by: [karuturihemanth@gmail.com]
---

# RFC-0009 — Graph View

<!-- An RFC records a decision. Classification: `internal` (one repo) or `api` (crosses a repo
boundary — set signoffs_required to the number of leads it touches). Every section is
filled from the interview with the user; anything not yet answered is an unresolved marker. -->

## 1. Summary
Add a graph view of JSON next to the tree view. After Show tree, a Tree / Graph switch lets the user see the same document as boxes joined by lines, growing left to right. Large documents stay usable: each object or list shows its first 20 children and a "+ N more" box, and the first picture holds at most 100 boxes. The graph is drawn by the page's own code, in the browser.

## 2. The need
**User scenario:** Hemanth checks JSON files of up to 100,000 records. The row tree shows one value per line; to see how a record is built he wants a picture, with each object as a box that lists its values and lines to the objects and lists inside it (example screenshot shared in the session).
**Done means:** after Show tree he can switch to Graph and see the document's top two levels as boxes and lines; long lists show 20 items and a "+ N more" box; he can open and close boxes, drag to move around, and zoom; a 100,000-item file stays quick.

## 3. Interview record
<!-- Every question asked and the user's answer, verbatim in substance. This is the evidence
that the picture is clear. Group by theme. Effect is one of: Confirmed, Tension, Open decision,
Doc update, Out of scope. -->
| # | Question | Answer | Effect |
| --- | --- | --- | --- |
| 1 | Where should the graph view live? | A Tree / Graph switch at the top of the Show tree result; same data, two views; no new toolbar button | Confirmed |
| 2 | How much of a long list (e.g. 100,000 items) should the graph show? | First 20 children of each list or object, then one "+ N more" box; pressing it adds 20 more | Confirmed |
| 3 | How should the graph open at first? | Two levels open: the root, its children and its grandchildren | Confirmed |
| 4 | How do you move around a graph larger than the panel? | Drag the background to pan; +, − and Fit buttons; Ctrl+wheel zooms; keyboard works too | Confirmed |
| 5 | (agent note) Can it use a graph library? | No: the constitution forbids third-party scripts, so boxes and lines are drawn by our own code | Confirmed |
| 6 | What should each box hold? | Simple values (text, numbers, true/false, null) listed inside the box; only objects and lists get their own boxes | Confirmed |
| 7 | Two levels open could draw up to 421 boxes; cap the first draw? | Cap at 100 boxes: open two levels but stop opening once 100 boxes are drawn; the rest stay closed | Confirmed |
| 8 | How should box headers be coloured? | Tinted by type: objects and lists get two soft Material tones; values keep the tree colours | Confirmed |
| 9 | Which inputs can be drawn? | Same 5 MB limit as the tree; bigger inputs get the same note | Confirmed |
| 10 | How does this relate to the tree view? | Independent feature; the tree rows and their behaviour stay as they are | Tension |
| 11 | Which way should the graph grow? | Left to right: root on the left, children to the right | Confirmed |
| 12 | How does it work on a phone? | Drag with a finger to pan; +, − and Fit buttons; no pinch zoom | Confirmed |
| 13 | Who requested it? | Hemanth Karuturi, in this session; he owns and approves it | Confirmed |

### Read-back
<!-- Written at the end of the interview and confirmed by the user. -->
- **Confirmed:** a Tree / Graph switch in the Show tree result; boxes left to right; simple values listed inside a box, objects and lists as their own boxes; first 20 children then "+ N more" (adds 20 per press); two levels open at first, stopped at 100 boxes; headers tinted by type; same 5 MB limit as the tree; drag to pan, +, − and Fit, Ctrl+wheel zoom, touch drag on phones; our own drawing code; requested and owned by Hemanth Karuturi.
- **Tensions:** the user chose "independent", yet the switch sits inside the Show tree result. Resolved by keeping the tree rows and their behaviour exactly as specified, so no tree requirement changes; the switch only adds a second view.
- **Open decisions:** None.
- **Docs to update after approval:** ARCHITECTURE.md (graph drawing in the page), README.md (new view), CODEMAP.md (new page files).

## 4. Proposal
After Show tree draws a tree, a two-part Tree / Graph switch appears at the top of the result. Tree is chosen each time Show tree runs; choosing Graph draws the same document as a graph, and switching back shows the tree as it was.

The graph grows left to right. The top value is a box on the left. Each object or list is a box whose header names it (its key or index, and its count) and is tinted by type, one soft tone for objects and another for lists. Inside, the box lists its children: simple values (text, numbers, true/false, null) show their key and value in the tree's colours, cut at the tree's length limit; objects and lists show their key, count and a dot. A line joins each dot to that child's own box.

Pressing a dot (or Enter on it) opens or closes that child's box. A box lists at most 20 children at first; if there are more, a last entry says "+ N more" and pressing it lists 20 more. At first the graph opens two levels (the top box, its children and their children) but stops opening boxes once 100 are drawn; the others stay closed.

The user moves around by dragging the background (mouse or finger), zooms with +, − and Fit buttons or Ctrl+wheel, and can use the keyboard: Tab reaches dots, "more" entries and buttons. The look follows the Material theme in light and dark. Inputs the tree refuses (invalid, empty, over 5 MB) show no switch and the same message as today.

## 5. Alternatives considered
- **A graph library** (for example a diagram or flow-chart package): rejected, as the page may not load third-party scripts (constitution).
- **A new Show graph button in the toolbar:** rejected by the user; the toolbar would grow and the two views show the same data.
- **Draw everything with no limit:** rejected; 100,000 records would mean 100,000 boxes and a frozen page.
- **Every value its own box:** rejected by the user; far more boxes and lines for little gain.

## 6. Risks and objections
- **Speed on big inputs:** every ask to the core re-reads the whole input (about 15 ms per 1.6 MB), so asking box by box could take about 5 s for a 100-box first draw of a deep 5 MB file. The graph asks for the children of many boxes in one read, one read per level, and never draws more than the boxes opened.
- **Screen readers:** a picture of boxes and lines is hard to follow by ear. The tree stays the default view and remains the accessible one; graph controls are still named and keyboard usable.
- **Crowding:** opening many boxes can make lines cross. Fit and zoom help; a smarter layout is out of scope.

## 7. Impact
**Repos touched:** this repo only (jsonformatter): page markup, a new page script and stylesheet for the graph, browser tests, and one new pure core function with its wasm export that returns the children of several boxes in one read of the input (no browser, network or file access in the core).
**Relations:** independent (user's choice). It uses the tree data the page already gets, and does not change the tree view's requirements (spec 004) or the layout (spec 007).
**Constitution check:**
- User JSON never leaves the device: no new network request; drawing is in the page.
- User JSON is never logged or stored: the graph exists only on screen; nothing is saved, including the view choice.
- No third-party scripts: boxes and lines are drawn by our own code.
- Parse errors keep line and column: unchanged; invalid input shows the validator's message.
**Cost / performance / security notes:** one more page script and stylesheet, a few KB; no extra work on the input until Graph is chosen.

## 8. Cross-repo contract (only if classification is `api`)
N/A, internal.

## 9. Out of scope
- Pinch-to-zoom, a mini-map, and search inside the graph.
- Editing values from the graph, or dragging boxes to new places.
- Exporting the graph as an image.
- Inputs over 5 MB.
- The tree tools noted earlier (expand all, whole-document search, path with copy).

## 10. Open questions
_None. (List any as unresolved markers; approval is blocked while any remain.)_

## Changes
- 2026-12-04: Found while planning spec 009: each ask to the core re-reads the input, so box-by-box asks could take about 5 s for a 100-box first draw of a deep 5 MB file. Hemanth chose a batch ask: one new pure core function and wasm export returning several boxes' children in one read. §6 and §7 updated. Re-approval needed.
