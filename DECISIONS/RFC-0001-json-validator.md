---
id: RFC-0001
title: JSON validator
status: approved
classification: internal
signoffs_required: 1
approvers: [Hemanth Karuturi]
requested_by: Hemanth Karuturi
request_source: Direct request to the agent in the project session (2026-12-04)
owner: Hemanth Karuturi
supersedes: []
related_rfcs: []
author: karuturihemanth@gmail.com
created: 2026-12-04
approved_by: [karuturihemanth@gmail.com]
---

# RFC-0001 — JSON validator

<!-- An RFC records a decision. Classification: `internal` (one repo) or `api` (crosses a repo
boundary — set signoffs_required to the number of leads it touches). Every section is
filled from the interview with the user; anything not yet answered is an unresolved marker. -->

## 1. Summary
We will add a JSON validator to the web page. A user pastes JSON or opens a file, and the page says
whether the JSON is valid. If it is not, the page shows the line, the column and a short message for the
first problem. If it is valid, the page shows "Valid", the file size and the number of top-level items.
The check runs in the browser, in the Rust core, so no data leaves the user's device.

## 2. The need
**User scenario:** A developer or analyst has a JSON file or a snippet from an API. They are not sure it is
valid, or a program rejected it and gave no useful reason. They paste it or open it on the page to find the
problem quickly, without sending private data to a server.
**Done means:** For valid JSON, the user sees "Valid" with size and item count. For invalid JSON, the user
sees the line, column and a short message that points to the first problem. Empty input and files over 100 MB
get a clear message. A 100 MB file is checked in under 1 second on a laptop.

## 3. Interview record
<!-- Every question asked and the user's answer, verbatim in substance. This is the evidence
that the picture is clear. Group by theme. Effect is one of: Confirmed, Tension, Open decision,
Doc update, Out of scope. -->
| # | Question | Answer | Effect |
| --- | --- | --- | --- |
| 1 | Is the summary right: check whether JSON is valid; if not, show line and column of the first error? | Yes, that's right. | Confirmed |
| 2 | What should the error report contain? | Line, column and a short message (e.g. "expected a comma"). | Confirmed |
| 3 | What should a valid result show? | "Valid", with file size and number of top-level items. | Confirmed |
| 4 | Who owns and approves this? | Hemanth Karuturi (owner and approver). | Confirmed |
| 5 | Test file for the feature? | Downloaded: 10,000 records, about 1.6 MB, CC0 licence, from truefilesize.com (sample-10000-records.json, SHA-256 f73090ff…47a2). Not yet in the repo; it is copied into tests/data/ during the tasks. | Confirmed |
| 6 | Does the feature relate to other work? | No existing specs in this repo. Treated as independent. | Confirmed (to be checked at approval) |
| 7 | How does JSON get in? | Paste and file open, both, up to 100 MB. | Confirmed |
| 8 | Empty input or only spaces? | Reported as an error ("Empty input"). | Confirmed |
| 9 | Same key twice in one object? | Show a warning (still valid). | Tension: more work than the usual silent accept. Kept as chosen. |
| 10 | Where does the result show? | Panel on the same page under the input. | Confirmed. |
| 11 | What does the duplicate-key warning show? | Key name and line number. | Confirmed |
| 12 | Look and feel of the result panel? | Plain and clear: green for valid, red for errors, text only. | Confirmed |
| 13 | Accessibility target? | WCAG AA contrast and full keyboard use. | Confirmed |
| 14 | Does the 1-second target for 100 MB cover validation? | Yes, validation too. | Confirmed (hardest case; see §6) |
| 15 | Are formatting, minify and tree view out of this feature? | Yes, separate features later. | Out of scope (§9) |
| 16 | File bigger than 100 MB? | Refuse with a clear message; do not try to read it. | Confirmed |
| 17 | Who approves the spec? | Hemanth Karuturi. | Confirmed |

### Read-back
<!-- Written at the end of the interview and confirmed by the user. -->
- **Confirmed:** Check JSON validity in the browser. On error, show line, column and a short message. On success, show "Valid", file size and top-level item count. Empty input is an error. Same key twice gives a warning with key name and line. Files over 100 MB are refused. Result panel on the page, plain text, WCAG AA. Speed target (under 1 s for 100 MB) covers validation. Formatting, minify and tree view are separate features.
- **Tensions:** Duplicate-key warning goes beyond the usual silent accept, so it adds work. Kept by your choice.
- **Open decisions:** None.
- **Docs to update after approval:** None expected. ARCHITECTURE.md already lists the validate call. The test file is fetched again from its source (the CDN link in row 5) during the tasks, because the scratch copy may be cleared.

## 4. Proposal
The page gets a validation step. The user pastes text or opens a file of up to 100 MB. The check runs on the
user's device. A valid result shows "Valid", the file size and the number of top-level items. The first
problem is shown with its line, column and a short message. Repeated keys in one object are reported as a
warning with the key name and line; the JSON still counts as valid. Empty input is an error. A file over
100 MB is refused with a clear message and is not read. The result panel sits under the input, in plain text,
green for valid and red for errors, and meets WCAG AA contrast and full keyboard use. Validation of a 100 MB
file must finish in under 1 second on a laptop.

## 5. Alternatives considered
- **Validate with a JavaScript library in the page.** Simpler to start, but slower on large files and not the
  Rust core the project is built around. Rejected: it misses the speed goal and splits the logic in two.
- **Send the JSON to a server to validate.** Rejected: it breaks the rule that user JSON never leaves the device.
- **Report every error, not only the first.** Most parsers stop at the first syntax error, so this is much harder
  and gives less value for the first version. Rejected for now; it can be a later feature.
- **Silent acceptance of repeated keys.** Simpler and standard. Rejected by the user in favour of a warning.

## 6. Risks and objections
- **Speed:** 1 second for 100 MB is demanding in a browser, and validation includes the duplicate-key check.
  Mitigation: the spec sets measurable tests on a laptop; if they fail, the target is raised by a decision, not silently.
- **Memory:** a 100 MB file must not use much more than 500 MB of memory (ARCHITECTURE.md). The duplicate-key check
  needs to remember keys, which adds memory. Mitigation: the spec sets a memory test on a 100 MB file.
- **Only the first syntax error is reported.** Users with many errors must fix them one at a time. Accepted for v1.
- **Refusing files over 100 MB** may frustrate users with larger files. Accepted; the limit can be raised later.

## 7. Impact
**Repos touched:** jsonformatter only (one repo). Nothing else depends on it yet.
**Constitution check:** Complies with CONSTITUTION.md. Spec before code: this RFC comes first, and no code is
written until its spec is approved. User JSON never leaves the device: all checks run in the browser. User JSON is
never logged or stored: the design keeps no history and writes nothing to the console. No third-party scripts:
none are added. Quality gates (format, lint, tests, browser tests) apply to the code once it exists.
**Cost / performance / security notes:** No running cost (static page, no server). Performance target as in §2.
Security: the input is untrusted text; the parser must reject it safely and never execute it. No keys or accounts are involved.

## 8. Cross-repo contract (only if classification is `api`)
N/A, internal. The validator is part of the single repo. It adds no new call to the WebAssembly API beyond the
validate call already listed in ARCHITECTURE.md.

## 9. Out of scope
- Formatting (pretty-print with indentation) — separate feature.
- Minify — separate feature.
- Tree view — separate feature.
- Reporting more than the first syntax error.
- A native desktop app.
- Accounts, saved history, sharing links.
- Files larger than 100 MB in the browser.

## 10. Open questions
None. Approval is not blocked by any open question.
