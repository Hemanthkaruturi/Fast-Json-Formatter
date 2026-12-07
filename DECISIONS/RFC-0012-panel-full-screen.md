---
id: RFC-0012
title: Panel Full Screen and Line Numbers
status: approved
classification: internal
signoffs_required: 1
approvers: []
requested_by: Hemanth Karuturi
request_source: GitHub issue #1 "Add Full-Screen Mode for Graph and Input Panels with Smooth Expand/Collapse Animations"
owner: karuturihemanth@gmail.com
supersedes: []
related_rfcs: []
author: karuturihemanth@gmail.com
created: 2026-12-07
support: [Hemanth Karuturi]
approved_by: [karuturihemanth@gmail.com]
---

# RFC-0012 — Panel Full Screen and Line Numbers

<!-- An RFC records a decision. Classification: `internal` (one repo) or `api` (crosses a repo
boundary — set signoffs_required to the number of leads it touches). Every section is
filled from the interview with the user; anything not yet answered is an unresolved marker. -->

## 1. Summary
We will add a full-screen button to the Input panel and the Result panel, so either can fill the browser window below the toolbar, with a short grow and shrink animation. We will also show line numbers beside the text in the input box.

## 2. The need
**User scenario:** A user explores a large graph or tree, or edits long JSON, inside a half-width panel. They want more room to pan around the graph or edit the text, and a way to see which line they are on (GitHub issue #1).
**Done means:** Each panel has a button that makes it fill the window and back again, with a smooth animation; the actions stay usable meanwhile; the input box shows a line number for every line, also for large files.

## 3. Interview record
<!-- Every question asked and the user's answer, verbatim in substance. Effect is one of: Confirmed, Tension, Open decision,
Doc update, Out of scope. -->
| # | Question | Answer | Effect |
| --- | --- | --- | --- |
| 1 | Which panels get a full-screen button? | Input and Result panels; Result covers formatted, minified, tree and graph alike | Confirmed |
| 2 | What does full screen mean? | The panel fills the browser window (not the browser's own full-screen mode) | Confirmed |
| 3 | How do line numbers behave? (files up to 100 MB) | Always on; a number gutter left of the text scrolls in step; only visible lines drawn so big files stay fast | Confirmed |
| 4 | One proposal with the rename (issue #2) or two? | Two; the rename is RFC-0011 | Confirmed |
| 5 | How does opening and closing animate? | The panel grows from its place to fill the window in about 250 ms, and shrinks back on close | Confirmed |
| 6 | How does the user leave full screen? | The same button (it flips to an exit button) and the Esc key | Confirmed |
| 7 | Do the actions (Check, Format, Minify, Show tree) stay usable in full screen? | Yes, the toolbar stays visible above the full-screen panel | Confirmed |
| 8 | What happens when the system asks for reduced motion? | Full screen opens and closes instantly, no animation | Confirmed |
| 9 | Does the graph or tree re-fit when going full screen? | No; it keeps its zoom and place, with more room around it | Confirmed |
| 10 | Do phones (narrow screens) get the buttons? | Yes, same behaviour | Confirmed |
| 11 | With line numbers, how do long lines show? | No wrapping; long lines scroll sideways, one number per row | Tension (the input box wraps today; minified JSON becomes one long row) |
| 12 | How does it relate to existing features? | Extends the workspace layout (spec 007); its rules stay, the new spec covers the delta | Confirmed |
| 13 | Who requests, owns, approves and supports it? | Hemanth Karuturi | Confirmed |
| 14 | A keyboard shortcut to enter full screen? | Not chosen | Out of scope |

### Read-back
- **Confirmed:** full-screen button on Input and Result panels; fills the window below the toolbar, which stays usable; grows from the panel in about 250 ms and shrinks back; instant under reduced motion; exit by the same button or Esc; graph and tree keep zoom and place; same on phones; line numbers always on in the input box, drawn only for visible lines; extends the workspace layout; Hemanth Karuturi owns it.
- **Tensions:** the input box stops wrapping long lines (user chose this); a minified file shows as one long row scrolled sideways.
- **Open decisions:** None.
- **Docs to update after approval:** ARCHITECTURE.md and CODEMAP.md if a new page script is added (full screen, line-number gutter).

## 4. Proposal
**Full screen.** The Input panel and the Result panel each get a full-screen button in their heading. Pressing it makes that panel grow from where it sits to fill the window below the toolbar, in about a quarter of a second. The toolbar stays on top, so Check, Format, Minify, Show tree and the theme switch still work. The button then reads as an exit button; pressing it, or Esc, shrinks the panel back to its place. Whatever the Result panel shows (formatted or minified text, messages, tree or graph) stays as it was: the graph and tree keep their zoom, scroll and open rows. When the system asks for reduced motion, the change is instant. Narrow screens get the same buttons.

**Line numbers.** The input box gets a narrow column of line numbers on its left, which scrolls with the text. Long lines no longer wrap; they scroll sideways, so each row has exactly one number. Only the numbers in view are drawn, so a 100 MB file stays as quick to scroll as today.

## 5. Alternatives considered
- **Browser's own full-screen mode:** hides tabs too, but asks the browser for permission each time and behaves differently on phones. Not chosen.
- **Hide the toolbar in full screen:** more room, but the user would have to leave to format or check. Not chosen.
- **Keep wrapping with line numbers:** numbers would only mark a line's first row; much harder to keep in step and slow on big files. Not chosen.
- **A code-editor library for the input:** gives numbers for free, but adds a large third-party dependency and may slow 100 MB files. Not chosen.

## 6. Risks and objections
- No wrapping changes how the input looks today; one-line JSON needs sideways scrolling (user accepted).
- Keeping the number column in step with the text on very large files: only the visible numbers are drawn, and the speed is checked against the existing 100 MB file in tests.
- Focus must not get lost: the full-screen button and Esc must work by keyboard, and focus returns to the button after closing.

## 7. Impact
**Repos touched:** this repo only (jsonformatter): page markup, page scripts and stylesheets, browser tests. No change to the Rust core.
**Relations:** extends 007-workspace-layout (panels, heading, toolbar). Spec 007's rules stay for the normal view; the result views of specs 002 to 004 and 009 do not change.
**Constitution check:**
- User JSON never leaves the device: no new network request.
- User JSON is never logged or stored: the full-screen state and line numbers are not saved.
- No third-party scripts: built with our own code; no editor library.
**Cost / performance / security notes:** a small script and stylesheet addition; line numbers are drawn only for visible lines so large files keep their speed.

## 8. Cross-repo contract (only if classification is `api`)
N/A, internal.

## 9. Out of scope
- The browser's own full-screen mode.
- A keyboard shortcut to enter full screen.
- Line numbers in the result panel's text, and highlighting the line of a validation error.
- A switch to hide line numbers; resizing panels by dragging.
- Remembering full-screen state between visits.

## 10. Open questions
_None._
