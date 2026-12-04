---
id: 003-minify-json
rfc: RFC-0003
title: Minify Json
status: approved
created: 2026-12-04
author: karuturihemanth@gmail.com
requested_by: Hemanth Karuturi
owner: karuturihemanth@gmail.com
implemented_by: [karuturihemanth@gmail.com]
support: [Hemanth Karuturi]
extends: []
depends_on: []
builds_against: [002-format-json]
amends: []
approved_by: [karuturihemanth@gmail.com]
---

# Spec: Minify JSON

## 1. Problem
Users need the smallest valid form of their JSON, with nothing changed (RFC-0003 §2). This feature adds the minify step to the page.

## 2. Users and context
Developers who paste or open JSON to send, store or paste somewhere small. Minify starts only after the validator accepts the input, and shares the formatter's output rules (spec 002).

## 3. User stories
- **US-1**: As a developer, I want to minify valid JSON so that it takes less space and nothing in it changes.
- **US-2**: As a developer, I want to download the minified result so that I can keep it, even when it is too large to show on the page.

## 4. Functional requirements
- **FR-1**: The page MUST offer a minify action, and it MUST give a result only for input the validator accepts.
- **FR-2**: Minify MUST remove every space, tab and line break that is outside a string. Nothing else is added: no indent and no line break.
- **FR-3**: Minify MUST change only whitespace. Every value, the text of every number (for example `1.0` and `1e3`), every key, and the order of keys MUST stay as they were, including repeated keys.
- **FR-4**: For invalid input, the page MUST show the validator's line, column and message, and MUST NOT show any minified output or download.
- **FR-5**: A minified result of 5 MB or less MUST appear in an output box on the page.
- **FR-6**: A minified result over 5 MB MUST NOT appear in the output box. The page MUST say that the result is too large to show, and MUST still offer the download.
- **FR-7**: The page MUST offer a download of the minified result in every case. A file input is named by taking its original name, removing a trailing `.json` if it has one, and adding `.min.json` (for example `data.json` becomes `data.min.json`). Pasted text is named `minified.json`.
- **FR-8**: Input over 100 MB MUST be refused as the validator refuses it, and MUST NOT be minified.
- **FR-9**: Minify MUST run in the browser. The page MUST NOT send the input, or the output, over the network.

## 5. Non-functional requirements
- **NFR-1**: Minifying a 100 MB input MUST finish in under 2 seconds on this project's reference machine, in the current stable Chrome browser. The same target as the formatter (spec 002, NFR-1).
- **NFR-2**: Minifying a 100 MB input MUST NOT use more than 500 MB of memory at peak.
- **NFR-3**: The minify action, the output box and the download MUST meet WCAG AA colour contrast and MUST be usable with the keyboard alone, with a visible focus marker.
- **NFR-4**: Input is untrusted text. It MUST never be run or executed as code.

## 6. Acceptance criteria
- **AC-1**: Given valid JSON `{"a": 1, "b": [true, null]}`, when the user minifies it, then the output is `{"a":1,"b":[true,null]}`. (covers FR-1, FR-2, FR-5)
- **AC-2**: Given JSON containing a string with spaces, `{"k": "a  b , c"}`, when the user minifies it, then the output is `{"k":"a  b , c"}`, with the spaces inside the string kept. (covers FR-2, FR-3)
- **AC-3**: Given JSON containing `1.0`, `1e3` and `-0.50`, when the user minifies it, then the output shows `1.0`, `1e3` and `-0.50` unchanged. (covers FR-3)
- **AC-4**: Given JSON with the key `"id"` appearing twice in one object, when the user minifies it, then both entries appear, in their original order. (covers FR-3)
- **AC-5**: Given invalid input `{"a": 1,}`, when the user tries to minify it, then the page shows the validator's error at line 1, column 9, and no output box text and no download. (covers FR-4)
- **AC-6**: Given a valid input whose minified result is 5 MB or less, when the user minifies it, then the result appears in the output box. (covers FR-5)
- **AC-7**: Given a valid input whose minified result is over 5 MB, when the user minifies it, then the output box shows "too large to show" and the download is still offered. (covers FR-6, FR-7)
- **AC-8**: Given a file named `data.json`, when the user minifies and downloads it, then the download is named `data.min.json`. Given pasted text, when the user downloads the result, then the file is named `minified.json`. (covers FR-7)
- **AC-9**: Given a 100 MB input, when the user tries to minify it, then the page refuses it and does not minify it. (covers FR-8)
- **AC-10**: Given a 100 MB valid input, when the user minifies it, then the result is ready in under 2 seconds and peak memory stays under 500 MB. (covers NFR-1, NFR-2)
- **AC-11**: Given any input, when the user minifies it, then no network request carries the input or the output. (covers FR-9)
- **AC-12**: Given the minify controls, when the user uses only the keyboard, then they can minify and download, with a visible focus marker and WCAG AA contrast. (covers NFR-3)

## 7. Failure behaviour
- Invalid input: the user sees the validator's line, column and message. No output and no download appear (FR-4).
- Result over 5 MB: the user sees "too large to show" and can still download (FR-6).
- Input over 100 MB: the user sees the same refusal as the validator, and nothing is minified (FR-8).
- If minifying fails for any other reason, the user sees a plain message and the page stays usable. Nothing is retried silently.

## 8. Manual test
1. Open the page (see README "Run it locally"). Paste `{"name": "Ada", "tags": ["x", "y"], "score": 1.0}` and press Check JSON. Expect "Valid".
2. Press Minify. Expect the output box to show `{"name":"Ada","tags":["x","y"],"score":1.0}` on one line, with `1.0` kept as written.
3. Paste `{"k": "a  b , c"}` and press Minify. Expect the spaces inside the string to stay.
4. Paste `{"a": 1,}` and press Minify. Expect the error at line 1, column 9 and no output box.
5. Open `tests/data/sample-10000-records.json` and minify it. Expect the output box to show the result, or "too large to show" if it is above 5 MB. Download it. Expect the file name `sample-10000-records.min.json`.
6. Use only the Tab and Enter keys to choose and press Minify, then download. Expect a visible focus marker on each control.
7. Run the browser speed check for a 100 MB file (command in plan.md). Expect under 2 seconds.

## 9. Out of scope
As RFC-0003 §9.
