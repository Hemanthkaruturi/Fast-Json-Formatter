---
id: 002-format-json
rfc: RFC-0002
title: Format Json
status: approved
created: 2026-12-04
author: karuturihemanth@gmail.com
requested_by: Hemanth Karuturi
owner: karuturihemanth@gmail.com
implemented_by: [karuturihemanth@gmail.com]
support: [Hemanth Karuturi]
extends: []
depends_on: []
builds_against: [001-json-validator]
amends: []
approved_by: [karuturihemanth@gmail.com]
---

# Spec: Format JSON

## 1. Problem
Users need to read minified or one-line JSON in a readable form, without changing any value. This feature covers the formatting step on the page (RFC-0002 §2).

## 2. Users and context
Developers who paste or open JSON from an API or a file, on the same page as the validator (RFC-0001). Formatting starts only after the validator accepts the input.

## 3. User stories
- **US-1**: As a developer, I want to format valid JSON with a chosen indent so that I can read it and share it.
- **US-2**: As a developer, I want to download the formatted result so that I can keep it, even when it is too large to show on the page.

## 4. Functional requirements
- **FR-1**: The page MUST offer a format action only for input the validator accepts.
- **FR-2**: The user MUST be able to choose the indent: 2 spaces, 4 spaces or a tab. The default MUST be 2 spaces.
- **FR-3**: Formatting MUST change only whitespace. Every value, the text of every number (for example `1.0` and `1e3`), every key and the order of keys MUST stay as they were, including repeated keys.
- **FR-4**: For invalid input, the page MUST show the validator's line, column and message, and MUST NOT show any formatted output or download.
- **FR-5**: A formatted result of 5 MB or less MUST appear in an output box on the page.
- **FR-6**: A formatted result over 5 MB MUST NOT appear in the output box. The page MUST say that the result is too large to show, and MUST still offer the download.
- **FR-7**: The page MUST offer a download of the formatted result in every case. A file input is named by taking its original name, removing a trailing `.json` if it has one, and adding `.formatted.json` (for example `data.json` becomes `data.formatted.json`, and `data.txt` becomes `data.txt.formatted.json`). Pasted text is named `formatted.json`.
- **FR-8**: Input over 100 MB MUST be refused as the validator refuses it, and MUST NOT be formatted.
- **FR-9**: Formatting MUST run in the browser. The page MUST NOT send the input, or the output, over the network.

## 5. Non-functional requirements
- **NFR-1**: Formatting a 100 MB input MUST finish in under 2 seconds on a mid-range laptop (the same reference as NFR-1 of 001-json-validator), in the current stable Chrome browser. This target was 1 second; see the Changes section.
- **NFR-2**: Formatting a 100 MB input MUST NOT use more than 500 MB of memory at peak.
- **NFR-3**: The format action, the indent choice, the output box and the download MUST meet WCAG AA colour contrast and MUST be usable with the keyboard alone, with a visible focus marker.
- **NFR-4**: Input is untrusted text. It MUST never be run or executed as code.

## 6. Acceptance criteria
- **AC-1**: Given valid minified JSON `{"a":1,"b":[true,null]}` and the default indent, when the user formats it, then the output box shows the same JSON indented with 2 spaces. (covers FR-1, FR-2, FR-5)
- **AC-2**: Given the same valid input, when the user picks 4 spaces and then a tab and formats it each time, then the output uses 4 spaces and then one tab per level. (covers FR-2)
- **AC-3**: Given JSON containing `1.0`, `1e3` and `-0.50`, when the user formats it, then the output shows `1.0`, `1e3` and `-0.50` unchanged. (covers FR-3)
- **AC-4**: Given JSON with the key `"id"` appearing twice in one object, when the user formats it, then both entries appear, in their original order. (covers FR-3)
- **AC-5**: Given invalid input `{"a": 1,}` and the validator's error at line 1, column 9, when the user tries to format it, then the page shows that error, no output box content and no download button. (covers FR-4)
- **AC-6**: Given a valid input whose formatted result is 5 MB or less, when the user formats it, then the result appears in the output box. (covers FR-5)
- **AC-7**: Given a valid input whose formatted result is larger than 5 MB, when the user formats it, then the output box shows "too large to show" and the download button is still available. (covers FR-6, FR-7)
- **AC-8**: Given a file named `data.json`, when the user formats and downloads it, then the download is named `data.formatted.json`. Given pasted text, when the user downloads the result, then the file is named `formatted.json`. (covers FR-7)
- **AC-9**: Given a 100 MB input, when the user tries to format it, then the page refuses it and does not format it. (covers FR-8)
- **AC-10**: Given a 100 MB valid input, when the user formats it, then the result is ready in under 2 seconds and peak memory stays under 500 MB. (covers NFR-1, NFR-2)
- **AC-11**: Given any input, when the user formats it, then no network request carries the input or the output. (covers FR-9)
- **AC-12**: Given the format controls, when the user uses only the keyboard, then they can choose an indent, format, and download, with a visible focus marker and WCAG AA contrast. (covers NFR-3)

## 7. Failure behaviour
- Invalid input: the user sees the validator's line, column and message. No output and no download appear (FR-4).
- Result over 5 MB: the user sees "too large to show" and can still download (FR-6).
- Input over 100 MB: the user sees the same refusal as the validator, and nothing is formatted (FR-8).
- If formatting fails for any other reason, the user sees a plain message and the page stays usable. Nothing is retried silently.

## 8. Manual test
1. Open the page (see README "Run it locally"). Paste `{"name":"Ada","tags":["x","y"],"score":1.0}` and press Check JSON. Expect "Valid".
2. Press Format. Expect the output box to show the JSON on several lines with 2-space indents, and `1.0` kept as written.
3. Change the indent to 4 spaces and format again. Expect 4-space indents. Change it to tab and format again. Expect tab indents.
4. Paste `{"a": 1,}` and press Format. Expect the error at line 1, column 9 and no output box.
5. Open `tests/data/sample-10000-records.json` and format it. Expect the output box to show the result, or "too large to show" if it is above 5 MB. Download it. Expect the file name `sample-10000-records.formatted.json`.
6. Use only the Tab and Enter keys to choose an indent, format and download. Expect a visible focus marker on each control.
7. Run the browser speed check for a 100 MB file (command in plan.md). Expect under 2 seconds.

## 9. Out of scope
As RFC-0002 §9.

## Changes
- 2026-12-04: found while planning: FR-7 said `<original name>.formatted.json`, which would name `data.json` as `data.json.formatted.json` and contradicted AC-8. User chose: remove a trailing `.json`, then add `.formatted.json`. FR-7 reworded. Re-approval needed.
- 2026-12-04: the browser target for formatting 100 MB (NFR-1, AC-10, manual test step 7) changed from 1 second to 2 seconds. Found while measuring: the best run on this machine was 1.5 to 2.1 seconds, after the passes were merged and the scanner sped up. User chose 2 seconds. Re-approval needed.
