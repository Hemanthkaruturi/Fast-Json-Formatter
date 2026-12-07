---
id: RFC-0011
title: App Name
status: approved
classification: internal
signoffs_required: 1
approvers: []
requested_by: Hemanth Karuturi
request_source: GitHub issue #2 "Request for app name change"
owner: karuturihemanth@gmail.com
supersedes: []
related_rfcs: []
author: karuturihemanth@gmail.com
created: 2026-12-07
support: [Hemanth Karuturi]
approved_by: [karuturihemanth@gmail.com]
---

# RFC-0011 — App Name

<!-- An RFC records a decision. Classification: `internal` (one repo) or `api` (crosses a repo
boundary — set signoffs_required to the number of leads it touches). Every section is
filled from the interview with the user; anything not yet answered is an unresolved marker. -->

## 1. Summary
We will rename the app from "JSON validator" to "JSON Studio" in the browser tab, the page header, the README and PROJECT.md. The intro line, the icon and the repository name stay.

## 2. The need
**User scenario:** A visitor sees "JSON validator" but the page also formats, minifies and shows the JSON as a tree and a graph. The name undersells the app and misleads people looking for those tools (GitHub issue #2).
**Done means:** The tab and the page header read "JSON Studio"; README and PROJECT.md call the product JSON Studio; nothing else on the page changes.

## 3. Interview record
<!-- Every question asked and the user's answer, verbatim in substance. Effect is one of: Confirmed, Tension, Open decision,
Doc update, Out of scope. -->
| # | Question | Answer | Effect |
| --- | --- | --- | --- |
| 1 | Which new name? (now "JSON validator" in the tab and page header) | JSON Studio | Confirmed |
| 2 | One proposal with issue #1 (full screen) or two? | Two; the rename ships alone (issue #1 is RFC-0012) | Confirmed |
| 3 | What changes besides the tab and header? | Tab and header, plus README and PROJECT.md; intro line, icon, repo name and older documents stay | Doc update (README.md, PROJECT.md) |
| 4 | Rename the GitHub repository too? | No | Out of scope |
| 5 | How does it relate to existing features? | Extends the workspace layout (spec 007), which owns the title bar; only the title text changes | Confirmed |
| 6 | Who requests, owns, approves and supports it? | Hemanth Karuturi | Confirmed |

### Read-back
- **Confirmed:** new name "JSON Studio" in the tab and page header; intro line and icon unchanged; extends the workspace layout; Hemanth Karuturi requests, owns, approves and supports it.
- **Tensions:** None.
- **Open decisions:** None.
- **Docs to update after approval:** README.md and PROJECT.md (product name). Older RFCs and the spec folder named "json-validator" stay as history.

## 4. Proposal
The browser tab and the page header show the new name, JSON Studio. The braces icon before it, the one-line intro under it and every other control stay as they are. The README and PROJECT.md name the product JSON Studio. The browser test that looks for the page heading checks for the new name.

## 5. Alternatives considered
- **JSON Formatter:** matches the repository name, but still names one tool of several. Not chosen.
- **JSON Toolkit / JSON Workbench:** descriptive, but the user preferred JSON Studio.
- **Rename the repository as well:** would change the URL and break clones and links for little gain. Left out.

## 6. Risks and objections
- People who bookmarked or searched for "JSON validator" see a new name. The page address does not change, so bookmarks still work.
- Older documents (RFC-0001, spec 001) keep the old name; they record history and are not rewritten.

## 7. Impact
**Repos touched:** this repo only (jsonformatter): page title and header text, one browser test, README.md and PROJECT.md.
**Relations:** extends 007-workspace-layout (the title bar). No requirement of spec 007 changes.
**Constitution check:**
- User JSON never leaves the device: no change; no new request.
- User JSON is never logged or stored: no change.
- No third-party scripts: no change.
**Cost / performance / security notes:** none; text only.

## 8. Cross-repo contract (only if classification is `api`)
N/A, internal.

## 9. Out of scope
- Renaming the GitHub repository or the project folder.
- Changing the icon, intro line, colours or layout.
- Rewriting older RFCs and specs that use the old name.

## 10. Open questions
_None._
