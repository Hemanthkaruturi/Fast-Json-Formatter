---
id: 001-json-validator
rfc: RFC-0001
title: JSON validator
status: approved
created: 2026-12-04
author: karuturihemanth@gmail.com
requested_by: Hemanth Karuturi
owner: karuturihemanth@gmail.com
implemented_by: []
support: []
extends: []
depends_on: []
builds_against: []
amends: []
approved_by: [karuturihemanth@gmail.com]
---

# Spec: JSON validator

<!-- Relations (front matter, NNN-slug or repo/NNN-slug): `depends_on` = must be implemented before this can be built;
`builds_against` = needs only the other spec approved and its plan finished (parallel build against an agreed contract);
`extends` = this adds to an existing feature — specify only the delta; `amends` = this changes an existing feature's behaviour: that spec
MUST get a dated line under its '## Changes' section naming this feature, and be re-approved. Leave all empty if independent.
WHAT and WHY only, in domain language. No class names, table schemas or library choices —
those belong in plan.md. Number every requirement so plans, tasks, evals and tests can cite
them. Every unknown is an unresolved marker; never guess. Keep it to about a page.
One owner per fact: the RFC owns the need, the decision, the alternatives, the risks and the
constitution check. Cite it ("RFC-000N §2"); never copy its sentences. -->

## 1. Problem
This repo's share of RFC-0001 §2: users cannot quickly tell whether their JSON is valid, and must not send it to a server to find out.

## 2. Users and context
Developers and analysts who work with JSON from files or APIs. They use the web page in a browser, on a laptop.

## 3. User stories
- **US-1**: As a developer, I want to paste or open JSON and see at once whether it is valid, so that I can find the first problem without sending my data anywhere.

## 4. Functional requirements
- **FR-1**: The page MUST accept JSON text typed or pasted into an input area.
- **FR-2**: The page MUST accept a JSON file chosen by the user, up to 100 MB.
- **FR-3**: For valid JSON, the page MUST show "Valid", the input size and the number of top-level items. For a top-level object, the count is its number of keys. For a plain value such as `5` or `"text"`, the count is 1.
- **FR-4**: For invalid JSON, the page MUST show the line, the column and a short message for the first problem found.
- **FR-5**: Empty input, or input that holds only spaces, MUST be reported as an error with the message "Empty input".
- **FR-6**: An input larger than 100 MB MUST be refused with a clear message, without reading it.
- **FR-7**: An object that holds the same key twice MUST show a warning giving the key name and line. The input is still reported as valid.
- **FR-8**: The check MUST run on the user's device. No input may be sent over the network.
- **FR-9**: The input MUST NOT be logged, stored, or shown in any history.
- **FR-10**: The result MUST appear in a panel under the input: plain text, green for valid, red for errors.
- **FR-11**: A byte-order mark at the very start of a file MUST be skipped, not reported. The rest of the file is checked as usual.
- **FR-12**: Input that is not valid UTF-8 text MUST be reported as invalid, with the line and column of the first byte that is not valid.
- **FR-13**: When the user opens a file of 5 MB or less, the page MUST show the file's text in the input box. For a larger file, the input box MUST stay empty and the page MUST show the file's name. Either way the check reads the whole file when Check JSON is pressed.

## 5. Non-functional requirements
- **NFR-1**: Checking a 100 MB input MUST finish in under 1 second on a mid-range laptop (a typical 4-core machine from the last few years) using the current stable Chrome browser.
- **NFR-2**: Checking a 100 MB input MUST NOT use more than 500 MB of memory at peak.
- **NFR-3**: The page MUST meet WCAG AA colour contrast and MUST be usable with the keyboard alone, with a visible focus marker.
- **NFR-4**: Input is untrusted text. It MUST never be run or executed as code.

## 6. Acceptance criteria
- **AC-1**: Given the 10,000-record sample file (about 1.5 MB), when the user opens it, then the page shows "Valid", about 1.5 MB and 10,000 top-level items. (covers FR-2, FR-3)
- **AC-2**: Given the text `{"a": 1,}`, when the user checks it, then the page shows an error at line 1, column 9, with a short message naming the problem. (covers FR-4)
- **AC-3**: Given the text `[1, 2, 3]`, when the user checks it, then the page shows "Valid" and 3 top-level items. (covers FR-3)
- **AC-4**: Given an empty input area, when the user checks it, then the page shows the error "Empty input". (covers FR-5)
- **AC-5**: Given a file larger than 100 MB, when the user opens it, then the page refuses it with a clear message and does not read its contents. (covers FR-6)
- **AC-6**: Given the text `{"id": 1, "id": 2}`, when the user checks it, then the page shows "Valid" and a warning naming the key "id" and line 1. (covers FR-7)
- **AC-7**: Given a 100 MB input, when the user checks it, then the result appears in under 1 second and peak memory stays under 500 MB. (covers NFR-1, NFR-2)
- **AC-8**: Given the page open in a browser with network logging on, when the user checks any input, then no request carries that input. (covers FR-8)
- **AC-9**: Given the result panel, when it is shown, then its text and colours meet WCAG AA contrast, and every control can be reached and used with the Tab and Enter keys. (covers FR-10, NFR-3)
- **AC-10**: Given the text `[1, 2, 3]` pasted into the input area, when the user checks it, then the page shows the result for that text. (covers FR-1)
- **AC-11**: Given a completed check of any input, when the user looks at the browser's storage and console, then no part of the input appears there. (covers FR-9)
- **AC-12**: Given a file that starts with a byte-order mark followed by `[1, 2]`, when the user opens it, then the page shows "Valid" and 2 top-level items. (covers FR-11)
- **AC-13**: Given a file whose third byte is not valid UTF-8, when the user opens it, then the page shows an error at line 1, column 3. (covers FR-12)
- **AC-14**: Given a file of 5 MB or less, when the user opens it, then its text appears in the input box and its name shows. (covers FR-13)
- **AC-15**: Given a file over 5 MB, when the user opens it, then the input box stays empty and its name shows. (covers FR-13)

## 7. Failure behaviour
- Invalid JSON: the user sees the first error with its line and column; the page does not crash.
- Oversized file: the user sees a refusal message; nothing is read.
- Unreadable file (for example, the browser cannot read it): the user sees "Could not read the file" and can pick another file. There is no retry button.
- Out of memory during the check: the user sees a clear error; the page keeps working.

## 8. Manual test
Build the WebAssembly module with `wasm-pack build src/wiring --target web --out-dir ../pages/pkg`, then start the page with `node tests/browser/serve.mjs`, and open http://localhost:4173.
1. Paste `{"a": 1,}`. Expect a red error: line 1, column 9, a short message.
2. Paste `[1, 2, 3]`. Expect a green "Valid", 3 top-level items.
3. Clear the input area and check. Expect "Empty input".
4. Paste `{"id": 1, "id": 2}`. Expect "Valid" with a warning naming "id" and line 1.
5. Open `tests/data/sample-10000-records.json`. Expect "Valid", about 1.5 MB, 10,000 items.
6. Open a file larger than 100 MB. Expect a refusal message.
7. Press Tab through the page. Each control shows a visible focus marker.

## 9. Out of scope
As RFC-0001 §9.

## Changes
- 2026-12-04: found by bug 001-uploaded-file-not-in-input: opening a file did not show its text in the input box, so the user could not see what they opened. The spec did not say it must. User chose: show the text for files up to 5 MB (the same limit as the output panel); larger files leave the box empty. Added FR-13, AC-14, AC-15. Re-approval needed.
- 2026-12-04: Changed for RFC-0005 (feature 005-ui-redesign): opening a file only loads it. The check runs when the user presses Check JSON, not on open. Affected: the file-open behaviour in the Input section. Re-approval needed.
- 2026-12-04: found while planning: the spec did not say how a byte-order mark or non-UTF-8 input behaves. User chose: skip the byte-order mark (FR-11); report non-UTF-8 input as invalid at the first bad byte (FR-12). Re-approval needed.
- 2026-12-04: found while building: the manual test in §8 gave old commands (`web/pkg`, `npx serve web`) that do not match the built project; the test data path is now set. User chose: update §8 to the real commands. Re-approval needed.
- 2026-12-04: found during the manual test: the sample file (1,591,625 bytes) shows as 1.5 MB, because the page uses binary units (1 MB = 1,048,576 bytes). The spec said about 1.6 MB in AC-1 and §8 step 5. User chose: keep binary units and correct the wording to 1.5 MB. Re-approval needed.
