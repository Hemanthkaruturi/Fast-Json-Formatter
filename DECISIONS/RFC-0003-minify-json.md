---
id: RFC-0003
title: JSON minify (remove whitespace)
status: approved
classification: internal
signoffs_required: 1
approvers: [Hemanth Karuturi]
requested_by: Hemanth Karuturi
request_source: Direct request to the agent in the project session (2026-12-04)
owner: Hemanth Karuturi
supersedes: []
related_rfcs: [RFC-0002]
author: karuturihemanth@gmail.com
created: 2026-12-04
approved_by: [karuturihemanth@gmail.com]
---

# RFC-0003 — JSON minify (remove whitespace)

## 1. Summary
We will add a minify step to the page. After a check, the user can minify valid JSON, which removes all the whitespace
that is not needed. Values, number text and key order stay the same. The minify step reuses the formatter's single pass
(RFC-0002), so it builds against spec 002-format-json.

## 2. The need
**User scenario:** A developer has JSON they want to send in a request, store in a config or paste into a small field.
Line breaks and indents add size and clutter. They want the smallest valid text, with nothing changed.
**Done means:** For valid input, the user sees the minified text in an output box (up to 5 MB), or downloads it. Values,
number text and key order are unchanged. For invalid input, the user sees the validator's error and no output. A 100 MB
input is minified in under 2 seconds in the browser.

## 3. Interview record
| # | Question | Answer | Effect |
| --- | --- | --- | --- |
| 1 | Which feature comes next? | Minify first, tree view later as its own feature. | Confirmed. Tree view is out of scope here (§9). |
| 2 | How does minify relate to the formatter? | Builds against spec 002: reuses the same single pass and output path. | Confirmed. Relation recorded in §7. |
| 3 | What must stay the same? | Values, number text and key order. Only whitespace changes. | Confirmed |
| 4 | Output box and download? | Same rules as the formatter: box up to 5 MB, download always. | Confirmed |
| 5 | Download file name? | `data.min.json` for `data.json`; pasted text is `minified.json`. | Confirmed |
| 6 | How fast for 100 MB? | Under 2 seconds in the browser, same target as the formatter. | Confirmed. Same tension as RFC-0002 §6 (output copies). |
| 7 | What happens to invalid JSON? | Same error as the validator (line, column, message). No output. | Confirmed |
| 8 | Who requests, owns and approves? | Hemanth Karuturi: requester, owner and approver. | Confirmed |

### Read-back
- **Confirmed:** Minify removes all unneeded whitespace. Values, number text and key order are kept. Invalid input gives the
  validator's error and no output. Output is shown in a box up to 5 MB and is always downloadable. The download is
  `data.min.json` (pasted text: `minified.json`). Browser target is 2 seconds for 100 MB. It builds against spec 002.
  Hemanth Karuturi owns and approves.
- **Tensions:** Speed for 100 MB is the same as the formatter's tension (RFC-0002 §6). The spec measures it.
- **Open decisions:** None.
- **Docs to update after approval:** ARCHITECTURE.md (new operation on the page and wrapper). README.md (features and limits).

## 4. Proposal
The page gets a minify step that works on input the validator has accepted. Minify removes every space, tab and line
break that is outside a string. Everything else is kept exactly: every value, the text of every number, and the order of
every key. If the result is 5 MB or smaller, it appears in an output box. If it is larger, the box says it is too large
to show, and the download is still offered. The download is named after the input file with `.min.json` in place of
`.json` (`data.json` becomes `data.min.json`). Pasted text is named `minified.json`. Invalid input gives the validator's
error (line, column and message) and no output. Minifying 100 MB must finish in under 2 seconds in the browser.

## 5. Alternatives considered
- **Minify on the server.** Rejected: user JSON must never leave the device (CONSTITUTION).
- **Remove whitespace with a regular expression.** Rejected: it can change text inside strings, such as `"a  b"`.
- **Parse and print the values again.** Rejected in RFC-0002 §5: numbers can change (`1.0` becomes `1`).
- **Always show the full output.** Rejected for the same reason as in RFC-0002 §5: a very large result can freeze the page.

## 6. Risks and objections
- **Speed (same as RFC-0002 §6):** the output is smaller than the input, so the copy cost is lower, but the scan still runs
  over 100 MB. Mitigation: the spec sets a measured browser test on the reference machine.
- **Memory:** the output is built in memory, as in the formatter. Mitigation: the spec sets the same 500 MB limit for 100 MB.
- **Objection: "remove every space, even in strings".** Answered in §4: strings are copied exactly, so their spaces stay.

## 7. Impact
**Repos touched:** `jsonformatter` only. Builds against feature 002-format-json: the minify step reuses the scanner's pass
and output path, so the minify spec `builds_against` the formatter's spec. No other feature depends on it.
**Constitution check:** Complies with CONSTITUTION.md. Spec before code: no code until this RFC and the minify spec are
approved. User JSON never leaves the device: minify runs in the browser. User JSON is never logged or stored. No
third-party scripts are added. The download is created in the browser and is not sent anywhere.
**Cost / performance / security notes:** No running cost (static page). Performance target as in §2. Security: the input
is untrusted text. Minify only removes whitespace; it never runs the input.

## 8. Cross-repo contract (only if classification is `api`)
N/A, internal.

## 9. Out of scope
- Tree view (collapsible structure). Its own feature, to come after minify.
- Formatting (RFC-0002). Already built.
- Sorting keys, or any change to values, number text or key order.
- Editing JSON inside the output box.
- Inputs over 100 MB (same limit as the validator).
- Saving history or sharing links.
- Formats other than JSON.

## 10. Open questions
None. Approval is not blocked by any open question.
