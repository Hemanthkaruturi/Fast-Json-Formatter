---
id: RFC-0002
title: JSON formatter (pretty-print)
status: approved
classification: internal
signoffs_required: 1
approvers: [Hemanth Karuturi]
requested_by: Hemanth Karuturi
request_source: Direct request to the agent in the project session (2026-12-04)
owner: Hemanth Karuturi
supersedes: []
related_rfcs: [RFC-0001]
author: karuturihemanth@gmail.com
created: 2026-12-04
approved_by: [karuturihemanth@gmail.com]
---

# RFC-0002 — JSON formatter (pretty-print)

## 1. Summary
We will add a formatter to the same page as the validator. After a check, the user can format valid JSON with
2 spaces, 4 spaces or a tab. The result is shown in an output box when it is small, and can be downloaded in every case.
The formatter reuses the validator's checks, and it changes only whitespace.

## 2. The need
**User scenario:** A developer has a minified JSON response, or a file from an API on one long line. They want it
readable, with consistent indentation, so they can read or share it. They must not risk their values changing.
**Done means:** For valid input, the user sees the formatted text in an output box (up to 5 MB), or can download it.
Values, number text and key order are unchanged. For invalid input, the user sees the validator's error and no output.
A 100 MB input is formatted in under 1 second.

## 3. Interview record
| # | Question | Answer | Effect |
| --- | --- | --- | --- |
| 1 | How does formatting relate to the JSON validator? | Builds against the validator (RFC-0001): it reuses the validator's checks first. | Confirmed. Relation recorded in §7. |
| 2 | Which indent options? | 2 spaces, 4 spaces, and tab. | Confirmed |
| 3 | What happens to invalid JSON? | Show the validator's error (line, column, message). No output is produced. | Confirmed |
| 4 | How is the result delivered? | Shown in an output box on the page, and downloadable as a file. | Confirmed |
| 5 | What must stay the same in the output? | Values and key order. Only whitespace changes. Numbers keep their text (for example 1.0 and 1e3). | Confirmed |
| 6 | How fast for 100 MB? | Under 1 second. | Tension: the output is often several times bigger than the input, so 1 second is hard. Kept by the user's choice. |
| 7 | What about big results? | Output box up to 5 MB. Bigger results: download only, with a clear message. | Confirmed |
| 8 | Which indent is selected when the page opens? | 2 spaces. | Confirmed |
| 9 | Where is the file name set for download? | Original name plus `.formatted.json` (for example `data.json` becomes `data.formatted.json`). | Confirmed |
| 10 | Who requests, owns and approves? | Hemanth Karuturi: requester, owner and approver. | Confirmed |

### Read-back
- **Confirmed:** Formatting builds on the validator's checks. Indent is 2 spaces, 4 spaces or tab, with 2 spaces selected by default. Invalid input gives the validator's error and no output. Output is shown in a box up to 5 MB, and is downloadable as `<name>.formatted.json`. Bigger results are download only. Only whitespace changes: values, number text and key order are kept. Hemanth Karuturi owns and approves.
- **Tensions:** Speed target: formatting 100 MB in under 1 second, while the output is often several times bigger than the input. Kept by the user's choice; the spec will measure it and the risk is in §6.
- **Open decisions:** None.
- **Docs to update after approval:** ARCHITECTURE.md (the page gains a format call and a download). CODEMAP.md when new folders appear.

## 4. Proposal
The page gets a format step that works on input the validator has accepted. The user picks an indent: 2 spaces
(selected by default), 4 spaces or a tab. Only whitespace changes; every value, the text of every number and the
order of every key stay as they were. If the result is 5 MB or smaller, it appears in an output box. If it is bigger,
the output box says it is too large to show, and only the download is offered. Downloads are named after the input
file with `.formatted.json` added (`data.json` becomes `data.formatted.json`); pasted text is named `formatted.json`.
Invalid input gives the validator's error (line, column and message) and no output. Formatting a 100 MB input must
finish in under 1 second on a laptop, the same target as the validator.

## 5. Alternatives considered
- **Parse into values and print them again.** Simple, and common in libraries. Rejected: the printed numbers can change
  (1.0 may become 1), and duplicate keys and key order may be lost, which breaks the "values and key order stay" decision.
- **Format on the server.** Rejected: user JSON must never leave the device (CONSTITUTION).
- **Format on every keystroke.** Rejected: repeated work on large inputs slows the page. The user formats on request.
- **Always show the output in the box.** Rejected by the user: a 300 MB result can freeze or crash the page. The 5 MB limit keeps the box usable.

## 6. Risks and objections
- **Speed (kept by the user's choice):** the output is often several times bigger than the input, so 1 second for 100 MB is
  hard. Mitigation: the spec sets a measured test on a laptop. If it fails, the target is changed by a decision, not quietly.
- **Memory:** formatting builds the output in memory. Mitigation: the spec sets a memory limit for a 100 MB input, the same
  budget as the validator, and the output box is capped at 5 MB.
- **Page freeze:** a large text in the output box can freeze the page. Mitigation: the 5 MB cap; larger results are download only.
- **Objection: "show everything".** Answered in §5: the box stays usable only with a cap; the download carries the full result.
- **Objection: "reformat numbers too".** Answered in §4: the user chose to keep number text exactly.

## 7. Impact
**Repos touched:** `jsonformatter` only. Builds against feature 001-json-validator (RFC-0001): it reuses the validator's
checks, so the formatter's spec `builds_against` the validator's spec. No other feature depends on it.
**Constitution check:** Complies with CONSTITUTION.md. Spec before code: no code until this RFC and the formatter spec are
approved. User JSON never leaves the device: formatting runs in the browser. User JSON is never logged or stored: no history,
no console output of the input. No third-party scripts: none are added. The download is created in the browser and not sent anywhere.
**Cost / performance / security notes:** No running cost (static page). Performance target as in §2. Security: the input is
untrusted text. Formatting only moves whitespace; it never runs the input.

## 8. Cross-repo contract (only if classification is `api`)
N/A, internal.

## 9. Out of scope
- Minify (removing all whitespace) — separate feature.
- Tree view (collapsible structure) — separate feature.
- Sorting keys, or any change to values, number text or key order.
- Editing JSON inside the output box.
- Formatting files larger than 100 MB (same limit as the validator).
- Saving formatting history, or sharing links.
- Formats other than JSON.

## 10. Open questions
None. Approval is not blocked by any open question.
