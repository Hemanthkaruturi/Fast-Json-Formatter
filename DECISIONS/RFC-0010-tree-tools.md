---
id: RFC-0010
title: Tree Tools
status: approved
classification: internal
signoffs_required: 1
approvers: []
requested_by: Hemanth Karuturi
request_source: RFC-0007 interview, follow-up asked for in session 2026-12-04
owner: karuturihemanth@gmail.com
supersedes: []
related_rfcs: [RFC-0004, RFC-0007, RFC-0014]
author: karuturihemanth@gmail.com
created: 2026-12-04
approved_by: [karuturihemanth@gmail.com]
---

# RFC-0010 — Tree Tools

<!-- An RFC records a decision. Classification: `internal` (one repo) or `api` (crosses a repo
boundary — set signoffs_required to the number of leads it touches). Every section is
filled from the interview with the user; anything not yet answered is an unresolved marker. -->

## 1. Summary
Add tools to the tree view: Expand all and Collapse all, a search across the whole document, and the path of the chosen row with a copy button. They sit in a bar above the tree and work in the browser, on the same 5 MB of input the tree accepts.

## 2. The need
**User scenario:** Hemanth checks JSON files with thousands of records. Today he must open rows one by one to find a key or value, cannot open everything at once, and has no way to copy where a value sits for use in code or a query.
**Done means:** he types a word and the tree jumps to each match in turn, with "n of m"; Expand all opens the tree (up to 5,000 rows) and Collapse all closes it; choosing a row shows its path, such as `$.users[3].name`, which one press copies.

## 3. Interview record
<!-- Every question asked and the user's answer, verbatim in substance. This is the evidence
that the picture is clear. Group by theme. Effect is one of: Confirmed, Tension, Open decision,
Doc update, Out of scope. -->
| # | Question | Answer | Effect |
| --- | --- | --- | --- |
| 1 | (RFC-0007 #7) What should the improved tree have? | Expand all / Collapse all; search for keys or values; path of the chosen row with a copy button | Confirmed |
| 2 | (RFC-0007 #10) Expand all limit on big files? | Cap at 5,000 shown rows, then a note says the rest stay closed | Confirmed |
| 3 | (RFC-0007 #11) What does search look through? | The whole document; opens the path to each match; "n of m" with next/previous | Confirmed |
| 4 | Which views do the tools work in? | Tree only; the graph stays as it is | Confirmed |
| 5 | What does search match? | Keys and values, plain text, part of a word, upper/lower case ignored | Confirmed |
| 6 | How is the path written? | JSONPath style, e.g. `$.users[3].name`; keys that are not plain names as `$['my key']` | Confirmed |
| 7 | Where do the tools sit? | A bar above the tree: search box, Expand all, Collapse all; a path bar below it when a row is chosen | Confirmed |
| 8 | When does search run? | As you type, 300 ms after typing stops, from 2 characters; Enter goes to the next match | Confirmed |
| 9 | How are matches shown? | Matching text marked in every visible row; the current match marked more strongly and focused | Confirmed |
| 10 | How is a copied path confirmed? | The snackbar says the path was copied, for about 4 seconds | Confirmed |
| 11 | Who requested it? | Hemanth Karuturi; he owns and approves it | Confirmed |
| 12 | How does it relate to the tree view? | Independent feature; the tree's rows, wording and limits (spec 004) stay as they are | Tension |
| 13 | What happens to rows search opened when the search is cleared? | Marks go; rows stay open, so the user keeps their place | Confirmed |
| 14 | (2026-12-07, spec 014) RFC-0014 removed the snackbar; how is a copied path confirmed? | The copy button shows a tick and "Copied" for about 4 seconds | Doc update |
| 15 | (2026-12-07, spec 014) Spec 013 says the Result panel shows only the output, tree or graph; record the tools bar as a change to it? | Yes, spec 014 amends spec 013 | Doc update |
| 16 | (2026-12-07, spec 014) How fast on a 5 MB file? | Search result within 0.5 s after typing pauses; Expand all within 1 s | Confirmed |
| 17 | (2026-12-07, building spec 014) Focusing the match takes focus out of the search box, so Enter toggles the row; what should happen? | The match becomes the tree's active row, in view and marked; focus stays in the search box | Doc update |
| 18 | (2026-12-07, building spec 014) Opening a 76,000-item list takes about 4 s, by hand or by search, so the first match cannot show in 0.5 s; what should change? | The count shows within 0.5 s; reaching the match takes as long as opening its rows by hand | Doc update |

### Read-back
<!-- Written at the end of the interview and confirmed by the user. -->
- **Confirmed:** tools in a bar above the tree, tree view only; Expand all up to 5,000 shown rows with a note, Collapse all; search over the whole document, keys and values, plain text, any case, as you type (300 ms, 2+ characters), "n of m" with next and previous, opens the path to the current match; matches marked, current one stronger; clearing removes marks and keeps rows open; path of the chosen row in `$.a[3].b` style with a copy button that shows "Copied" (row 14); requested and owned by Hemanth Karuturi.
- **Tensions:** the user chose "independent", yet the tools act on the tree of spec 004. Resolved by leaving every tree requirement unchanged: rows still start closed, open one by one, and keep their wording; the tools only add ways to open rows and read them.
- **Open decisions:** None.
- **Docs to update after approval:** ARCHITECTURE.md (search and expand in the core and the page), README.md (tree tools), CODEMAP.md if a page file is added.

## 4. Proposal
When the tree is shown, a bar above it holds a search box, Expand all and Collapse all. The bar is not shown in the graph view.

**Expand all** opens rows in document order until 5,000 rows are shown; if more remain closed, a short note says so. **Collapse all** closes everything back to the top row.

**Search** looks through the whole document, not only open rows: every key and every value as written, ignoring upper and lower case, matching part of a word. It runs as the user types (after a short pause, from two characters). It shows how many rows match and which one is current ("3 of 41"), with next and previous buttons; Enter goes to the next and Shift+Enter to the previous, wrapping round at the ends. Going to a match opens the rows above it, brings it into view and makes it the tree's active row, while typing stays in the search box (row 17). Matching text is marked in every row on screen; the current match is marked more strongly. No match says so. Clearing the box, or Escape, removes the marks; rows that were opened stay open.

**Path:** when a row is chosen (clicked, or reached with the keyboard), a line under the bar shows its path from the top, such as `$.users[3].name`; keys that are not plain names are written as `$['first name']`. A copy button puts the path on the clipboard; the button then shows a tick and "Copied" for about 4 seconds.

A new Show tree resets the tools: empty search, no path.

## 5. Alternatives considered
- **Search only the open rows:** rejected in RFC-0007's interview; matches in closed rows are what the user needs to find.
- **Expand all with no cap:** a 5 MB file can hold hundreds of thousands of rows, which would freeze the page.
- **Use the browser's own find (Ctrl+F):** it cannot see closed rows and gives no path.
- **Tools in the graph too:** rejected by the user for now; a larger change.

## 6. Risks and objections
- **Speed on big inputs:** searching reads the whole document. The core does the search in one scan and returns only the matching rows and their parents, so the page never builds all rows. Typing waits for a short pause so each key press does not start a scan.
- **Very many matches:** the count covers every match, but only the current match's path is opened, so the page stays small.
- **Clipboard blocked:** some browsers refuse the clipboard; the page then shows the path selected so the user can copy it by hand, and the copy button says copying failed.
- **Path text is user data:** it is shown with plain text only, so it can never run as code.

## 7. Impact
**Repos touched:** this repo only (jsonformatter): two new pure core functions with wasm exports (whole-document search returning matching rows and their parents; the first rows of the document for Expand all), the tree page script, its stylesheet, markup and browser tests.
**Relations:** amends spec 013 (quiet pro look): the Result panel shows the tools bar with the tree (row 15). The tree's requirements (spec 004) and the graph (spec 009) are not changed.
**Constitution check:**
- User JSON never leaves the device: search, expand and path run in the browser; copying puts the path on the user's own clipboard, not the network.
- User JSON is never logged or stored: the search text and path exist only on screen; nothing is saved or written to the console.
- No third-party scripts: our own code only.
- Parse errors keep line and column: unchanged; invalid input shows no tree and no tools.
**Cost / performance / security notes:** a few KB more page code; one scan of the input per search (about 15 ms per 1.6 MB measured in spec 009).

## 8. Cross-repo contract (only if classification is `api`)
N/A, internal.

## 9. Out of scope
- Search in the graph view, and path or expand there.
- Regular expressions, whole-word or case-sensitive search options.
- Search and replace, or editing values.
- Filtering the tree to matches only.
- Inputs over 5 MB.

## 10. Open questions
_None. (List any as unresolved markers; approval is blocked while any remain.)_

## Changes
- 2026-12-07: Copy is confirmed on the copy button, not the snackbar, which RFC-0014 removed; the tools bar amends spec 013's Result panel; speed targets added. Found while writing spec 014 (interview rows 14 to 16).
- 2026-12-07: The current match becomes the tree's active row instead of taking keyboard focus, so typing and Enter stay in the search box (row 17). Found while building spec 014.
- 2026-12-07: The 0.5 s search target now covers the count, not reaching the match, which takes as long as opening its rows by hand (row 18). Found while building spec 014.
