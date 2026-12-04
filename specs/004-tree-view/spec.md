---
id: 004-tree-view
rfc: RFC-0004
title: Tree View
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

# Spec: Tree View

## 1. Problem
Users cannot see the shape of a large valid JSON file without reading all of its raw text. This feature adds a read-only tree to the page (RFC-0004 §2).

## 2. Users and context
Developers who paste or open a valid JSON file and want to find a part of it. The tree is shown only after the validator accepts the input (RFC-0004 §4), and only when the user presses Show tree (RFC-0005 §4). It uses the validator's answer and adds no new checks.

## 3. User stories
- **US-1**: As a developer, I want to open and close the parts of a valid JSON file so that I can find what I need without reading all of the raw text.
- **US-2**: As a developer who uses only the keyboard, I want to move through the tree and open its rows so that I can use it without a mouse.

## 4. Functional requirements
- **FR-1**: The page MUST build the tree only for input the validator accepts as valid.
- **FR-2**: At first, every object and every list MUST be closed. The top-level row MUST show the whole file.
- **FR-3**: Each object and list row MUST open and close on its own. A closed row MUST show its key, its type and its count, in the form "key: array (3 items)" or "key: object (2 keys)".
- **FR-4**: A scalar value (string, number, true, false, null) MUST show its type and its text as written in the input. Number text MUST NOT be changed.
- **FR-5**: A text value longer than 80 characters MUST be shown cut at 80 characters, with a control that shows the whole value.
- **FR-6**: A key that appears more than once in the same object MUST show every entry, in the original order, and each repeated entry MUST carry a note that it is a repeat.
- **FR-7**: The tree MUST be read-only. It MUST NOT change the input or the output of any other section.
- **FR-8**: Arrow keys MUST move the focus between visible rows. Enter MUST open or close the row that has focus. The focus MUST be visible.
- **FR-9**: For input that is invalid, empty, or over 5 MB, the page MUST NOT show a tree. It MUST show the same message the validator gives (or, for input over 5 MB, a note that the tree is not shown for input that large).
- **FR-10**: Building and showing the tree MUST run in the browser. The page MUST NOT send the input over the network, and MUST NOT store or log it.

## 5. Non-functional requirements
- **NFR-1**: A valid input of 5 MB MUST show its top level in under 2 seconds in the browser, on the reference machine, in the current stable Chrome. Opening a row after that MUST be immediate to the user.
- **NFR-2**: The tree, its controls and its focus marker MUST meet WCAG AA colour contrast and MUST be usable with the keyboard alone.
- **NFR-3**: The page MUST NOT load any third-party script for the tree.

## 6. Acceptance criteria
- **AC-1**: Given valid JSON `{"name": "Ada", "tags": ["x", "y"]}`, when the user checks it and presses Show tree, then the tree shows one closed row for the file, and opening it shows `name` with the string "Ada" and `tags: array (2 items)`. (covers FR-1, FR-2, FR-3, FR-4)
- **AC-2**: Given valid JSON with a list of three items, when the user opens the list, then its three items appear and the list row shows "array (3 items)" while closed. (covers FR-3)
- **AC-3**: Given a string value of 200 characters, when the tree shows it, then 80 characters appear, and a control shows the rest. (covers FR-5)
- **AC-4**: Given valid JSON `{"id": 1, "id": 2}`, when the user opens the object, then both `id` entries appear, in order, and each is marked as a repeat. (covers FR-6)
- **AC-5**: Given invalid input `{"a": 1,}`, when the user checks it, then the page shows the validator's error and no tree. (covers FR-9)
- **AC-6**: Given a valid input of 5 MB or less, when the user checks it and presses Show tree, then the tree shows its top level within 2 seconds. (covers NFR-1)
- **AC-7**: Given a valid input over 5 MB, when the user checks it and presses Show tree, then no tree is shown and the page says the input is too large for the tree. (covers FR-9)
- **AC-8**: Given the tree on the page, when the user uses only the keyboard, then arrow keys move between rows, Enter opens and closes a row, and the focus is visible. (covers FR-8, NFR-2)
- **AC-9**: Given any input, when the tree is built, then no network request carries the input and nothing is stored or logged. (covers FR-10)
- **AC-10**: Given the tree on the page, when the user looks at it, then the text and controls meet WCAG AA contrast. (covers NFR-2)
- **AC-11**: Given the tree on the page, when the user clicks or types on its rows, then the input text and the other result sections stay exactly as they were. (covers FR-7)

## 7. Failure behaviour
- Invalid input: the user sees the validator's line, column and message. No tree appears (FR-9).
- Empty input: the user sees the same "Empty input" message as the validator. No tree appears (FR-9).
- Input over 5 MB: the user sees a note that the tree is not shown for input that large. No tree appears (FR-9).
- If building the tree fails for another reason, the user sees a plain message and the rest of the page stays usable. Nothing is retried silently.

## 8. Manual test
1. Open the page (README "Run it locally"). Paste `{"name": "Ada", "tags": ["x", "y"], "score": 1.0}` and press Check JSON. Expect "Valid".
2. Press Show tree. Expect one closed row for the file, labelled as an object with 3 keys.
3. Open the row. Expect `name` as a string, `tags` as "array (2 items)" and `score` as the number `1.0`.
4. Paste `{"id": 1, "id": 2}`. Open the tree. Expect both `id` entries in order, each marked as a repeat.
5. Paste a string value of more than 80 characters inside an object. Open the tree. Expect 80 characters and a control that shows the rest.
6. Paste `{"a": 1,}`. Expect the validator's error and no tree.
7. Open `tests/data/sample-10000-records.json`, check it and press Show tree. Expect the tree top level to appear within 2 seconds. Open one record. Expect its fields.
8. Use only the keyboard: Tab to the tree, press the arrow keys to move between rows, press Enter to open and close one. Expect a visible focus marker on the row.

## 9. Out of scope
As RFC-0004 §9.

## Changes
- 2026-12-04: The tree is drawn only when the user presses Show tree, not automatically after a check. Changed for RFC-0005 (feature 005-ui-redesign). Affected: the Problem and Users sections, AC-1, AC-6, AC-7 and manual test steps 2 and 7.
