---
id: 014-tree-tools
rfc: RFC-0010
title: Tree Tools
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
amends: [013-quiet-pro-look]
approved_by: [karuturihemanth@gmail.com]
---

# Spec: Tree Tools

## 1. Problem
This repo's share of RFC-0010 §2: search, Expand all, Collapse all and a copyable path for the tree view, all in the browser.

## 2. Users and context
Developers looking through large valid JSON in the tree (spec 004), up to the tree's 5 MB limit, with mouse or keyboard, in both themes and in full screen. The graph view is not touched.

## 3. User stories
- **US-1**: As a developer, I want to search keys and values across the whole file so that I find a field without opening rows one by one.
- **US-2**: As a developer, I want to open or close the whole tree at once so that I can scan it or get back to the start.
- **US-3**: As a developer, I want the path of a row in one press so that I can use it in code or a query.

## 4. Functional requirements
- **FR-1**: While the tree is shown, a tools bar MUST sit above it holding a search box, Expand all and Collapse all. The bar MUST NOT show in the graph view, or when no tree is shown (spec 004 FR-9).
- **FR-2**: Expand all MUST show the first 5,000 rows of the fully opened document, in document order, with every object and list among them open. A list or object cut at the 5,000th row shows only its first children. If the document has more rows, a short note under the bar MUST say that the first 5,000 rows are shown and the rest stay closed. Closing and opening a cut row again shows all its children, as spec 004 FR-3 does.
- **FR-3**: Collapse all MUST close every row, leaving only the closed top row, as when the tree is first drawn (spec 004 FR-2), and remove the note of FR-2.
- **FR-4**: Search MUST look through the whole document, including rows not open: every key, and every scalar value as the tree shows its text (spec 004 FR-4). It MUST match plain text (no character has a special meaning), any part of a word, ignoring upper and lower case. A row matches when its key or its value contains the search text.
- **FR-5**: Search MUST run 300 ms after typing stops, and only for 2 or more characters; with fewer, no search runs and no marks show.
- **FR-6**: Search MUST show how many rows match and which is current, as "n of m". Next and previous buttons, Enter and Shift+Enter in the search box MUST move to the next and previous match, wrapping round at the ends. With no match it MUST say that nothing matches. A new search starts at the first match in document order.
- **FR-7**: Going to a match MUST open the rows above it, scroll it into view and make it the tree's active row (the row Tab and the arrow keys start from), while keyboard focus stays in the search box so typing and Enter keep working. Only the current match's rows are opened by search.
- **FR-8**: The matching text MUST be marked in every row on screen; the current match MUST be marked more strongly than the others.
- **FR-9**: Clearing the search box, or Escape in it, MUST remove the marks and the count. Rows search opened MUST stay open.
- **FR-10**: When a row is chosen (clicked, or given focus with the keyboard), a path line under the bar MUST show its path from the top: `$` for the top row, `.key` for a key that is a plain name (an ASCII letter or `_`, then letters, digits or `_`), `['key']` for any other key (a `'` or `\` in it written as `\'` or `\\`), and `[n]` for a list item counted from 0. Example: `$.users[3]['first name']`.
- **FR-11**: A copy button beside the path MUST put the path on the clipboard, then show a tick and "Copied" for about 4 seconds. If the browser refuses the clipboard, the path text MUST be selected for copying by hand and the button MUST say "Copy failed" for about 4 seconds.
- **FR-12**: Pressing Show tree again MUST reset the tools: empty search, no marks, no count, no path line, no note.
- **FR-13**: The tree's own behaviour (spec 004: rows start closed, open one by one, wording, keyboard, read-only) MUST NOT change. The tools MUST NOT change the input, the output or the graph.
- **FR-14**: The tools MUST follow the page's current look (spec 013 FR-1, FR-13, FR-14): plain buttons with icon and name, 6 px corners, the same control sizes for fine and coarse pointers. In full screen the bar stays above the tree inside the panel.
- **FR-15**: Search, expand and path MUST run in the browser. The search text, the matches and the path MUST NOT be sent over the network, stored or logged, and MUST be shown as plain text only.

## 5. Non-functional requirements
- **NFR-1**: On a valid 5 MB input on the reference machine in current stable Chrome, the count ("1 of m") MUST show within 0.5 s after the 300 ms pause, and Expand all MUST finish within 1 s from the tree as first drawn. Reaching the match then takes as long as opening its rows by hand (spec 004 FR-3), which for a list of tens of thousands of items can be several seconds. The page MUST stay usable while typing.
- **NFR-2**: Every tool MUST work with the keyboard alone and have an accessible name ("Search tree", "Expand all", "Collapse all", "Next match", "Previous match", "Copy path"). The count and the copy result MUST be announced to screen readers when they change. Marks and text MUST meet WCAG AA contrast (text ≥ 4.5:1, marks ≥ 3:1 against the row) in both themes, and the current match MUST differ from other matches by more than colour alone.
- **NFR-3**: No third-party script is added.

## 6. Acceptance criteria
- **AC-1**: Given a drawn tree, then the bar shows a search box, Expand all and Collapse all above it; after switching to Graph the bar is gone; given invalid input, no bar shows. (covers FR-1)
- **AC-2**: Given `tests/data/sample-10000-records.json` and Show tree, when Expand all is pressed, then exactly 5,000 rows are shown and the note says the rest stay closed; given `{"a":[1,2]}`, Expand all shows all 4 rows and no note. (covers FR-2)
- **AC-3**: Given an expanded tree, when Collapse all is pressed, then only the closed top row shows and the note is gone. (covers FR-3)
- **AC-4**: Given the sample file with every row closed, when "LAKE" is typed, then after the pause the count reads "1 of m" with m the number of rows whose key or value contains "lake" in any case, and the first such row is open, in view and the tree's active row, and the search box still has focus. (covers FR-4, FR-5, FR-6, FR-7)
- **AC-5**: Given one character typed, then no count and no marks show. Given `{"a.b":1}` and the search `a.b`, then it matches the key, and `a?b` matches nothing. (covers FR-4, FR-5)
- **AC-6**: Given 3 matches and the current one is 3, when Enter is pressed, then it reads "1 of 3"; Shift+Enter then reads "3 of 3"; the buttons do the same; a search with no match says nothing matches. (covers FR-6)
- **AC-7**: Given matches on screen, then each row on screen marks the matching text and the current match is marked more strongly. (covers FR-8)
- **AC-8**: Given a search that opened rows, when Escape is pressed, then marks and count are gone and the rows stay open. (covers FR-9)
- **AC-9**: Given `{"users":[{"name":"x"},{"first name":"y","it's":1}]}`, when the rows are chosen, then the paths read `$.users[0].name`, `$.users[1]['first name']` and `$.users[1]['it\'s']`; the top row reads `$`. Moving focus with the arrow keys updates the path. (covers FR-10)
- **AC-10**: Given a path line, when Copy is pressed, then the clipboard holds the path and the button shows "Copied" for about 4 s; with clipboard access denied, the path text is selected and the button says "Copy failed". (covers FR-11)
- **AC-11**: Given a search, marks, a path and the note, when Show tree is pressed again, then all are cleared. (covers FR-12)
- **AC-12**: Given the existing tree suite, then it passes unchanged, and using the tools leaves the input and output text the same. (covers FR-13)
- **AC-13**: Given a fine and a coarse pointer, then the tools' buttons are plain with 6 px corners and the sizes of spec 013 FR-14; in full screen the bar sits above the tree. (covers FR-14)
- **AC-14**: Given a search and a copy, then no network request is made, nothing is written to storage or the console, and a key such as `<img src=x onerror=alert(1)>` shows as text in the path. (covers FR-15, NFR-3)
- **AC-15**: Given a 5 MB valid input, then the search count shows within 0.5 s after the pause, and Expand all on the tree as first drawn finishes within 1 s. (covers NFR-1)
- **AC-16**: Given only the keyboard, then every tool can be reached and used, has the names of NFR-2, the count and copy result are announced, and the contrast values hold in both themes. (covers NFR-2)

## 7. Failure behaviour
- No match: the count area says nothing matches; no rows open.
- Clipboard refused: as FR-11; nothing else changes.
- Over 5,000 rows on Expand all: the note of FR-2; the page stays usable.
- If search fails for another reason, the count area shows a plain message, marks are cleared and the tree stays usable. Nothing is retried silently.

## 8. Manual test
1. Build the WebAssembly, run `node tests/browser/serve.mjs`, open http://localhost:4173.
2. Open `tests/data/sample-10000-records.json`, press Show tree. Expect the bar with a search box, Expand all and Collapse all above the tree. Switch to Graph; expect no bar. Switch back.
3. Press Expand all. Expect rows open and a note that the rest stay closed. Press Collapse all; expect only the top row.
4. Type `lake`. Expect "1 of …" and the first matching row opened and focused, with "Lake" marked. Press Enter a few times; expect the count to step and rows to open. Press Shift+Enter; expect it to step back.
5. Type `zzzz`. Expect a message that nothing matches. Press Escape; expect no marks, and rows still open.
6. Click a `name` row. Expect a path like `$[2].name`. Press Copy; expect "Copied", then paste it somewhere to check.
7. Use only the keyboard: Tab into the search box, the buttons and the tree; arrow through rows and watch the path change.
8. Press Show tree again. Expect an empty search and no path line.

## 9. Out of scope
As RFC-0010 §9.

## Changes
- 2026-12-07: Found while planning: opening a row shows all its children (spec 004 FR-3), so the sample's top list alone is 10,001 rows and FR-2's 5,000 cap could not be met as written. User chose: Expand all shows the document's first 5,000 rows fully opened, the row at the cut showing only its first children. FR-2 amended. Re-approval needed.
- 2026-12-07: Found while building: giving the match keyboard focus takes it out of the search box, so typing goes into the tree and the next Enter opens or closes the row instead of going to the next match (FR-6). User chose: the match becomes the tree's active row, in view and marked, while focus stays in the search box. FR-7 and AC-4 amended (RFC-0010 row 17). Re-approval needed.
- 2026-12-07: Found while building: on a 5 MB file the first match sits in a list of 76,000 records, and opening that list takes about 4 s here, by hand or by search, so the first match cannot show within 0.5 s. User chose: the count shows within 0.5 s (measured 0.15-0.31 s); reaching the match takes as long as opening its rows by hand. Expand all is timed from the tree as first drawn (measured 0.41-0.48 s). NFR-1 and AC-15 amended (RFC-0010 row 18). Re-approval needed.
