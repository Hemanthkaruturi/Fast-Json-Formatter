---
id: RFC-0004
title: JSON tree view
status: approved
classification: internal
signoffs_required: 1
approvers: []
requested_by: Hemanth Karuturi
request_source: interview with the requester
owner: karuturihemanth@gmail.com
supersedes: []
related_rfcs: []
author: karuturihemanth@gmail.com
created: 2026-12-04
approved_by: [karuturihemanth@gmail.com]
---

# RFC-0004 — JSON tree view

## 1. Summary
Show valid JSON as a tree that can be opened and closed, so a person can see the structure of a file without reading all of its raw text. The tree is read-only, appears in a new section of the page, and works from the keyboard.

## 2. The need
**User scenario:** A developer opens a large API response or config file and wants to find a part of it: which list holds the items, what sits inside an object, how deep the nesting goes. Reading raw text makes this slow.
**Done means:** A valid file of up to 5 MB appears as a tree within 2 seconds. Each object and list can be opened and closed. Arrow keys and Enter work the tree.

## 3. Interview record
| # | Question | Answer | Effect |
| --- | --- | --- | --- |
| 1 | Which feature next? | Tree view (the item left out of the first feature's scope) | Confirmed |
| 2 | How do users open nodes? | Expand and collapse | Confirmed |
| 3 | Should the tree be editable? | Read-only | Confirmed |
| 4 | How does the tree relate to the validator? | Builds against the validator: shown only after the validator accepts the input | Confirmed |
| 5 | Largest input the tree shows? | 5 MB, the same limit as the output box | Confirmed |
| 6 | Where does the tree appear? | New section on the page, below Minify | Confirmed |
| 7 | Who requested it? | Hemanth Karuturi | Confirmed |
| 8 | How many levels are open at first? | All closed. The user chose this over the recommended "top level only", so users open each level themselves | Confirmed (user's choice, differs from the recommendation) |
| 9 | What does a closed node show? | Key, type and count, for example "items: array (3 items)" | Confirmed |
| 10 | How are long text values shown? | Cut at 80 characters, with a control to show the rest | Confirmed |
| 11 | How do keys work from the keyboard? | Arrow keys move between rows; Enter opens or closes a row | Confirmed |
| 12 | How is a repeated key shown? | Both entries, in order, with a small note on the repeat | Confirmed |
| 13 | Speed for a 5 MB file? | Within 2 seconds, the same target as formatting | Confirmed |

### Read-back
- **Confirmed:** Read-only expand-and-collapse tree, in a new section. Shown only for valid input up to 5 MB. All nodes start closed. Closed rows show key, type and count. Long text is cut at 80 characters. Arrow keys and Enter work the tree. Repeated keys show both entries with a note. 5 MB shown within 2 seconds.
- **Tensions:** All nodes start closed, which means more clicks to reach deep values. The user chose this knowingly. Noted, not a conflict.
- **Open decisions:** None.
- **Docs to update after approval:** ARCHITECTURE.md (the new section and its call), README.md (feature list and limits).

## 4. Proposal
- The tree is built only for input the validator accepts. Input that is invalid, empty or over 5 MB shows the same message as today, and no tree.
- The tree starts with every object and list closed. Each closed row shows its key, its type and its count (for example "items: array (3 items)"). The top-level row shows the whole file.
- Opening a row shows its children. Closing it hides them. Each row opens independently.
- A text value longer than 80 characters is shown cut, with a control to show the whole value.
- A key that appears twice in one object shows both entries, in their original order, each marked as a repeat.
- The tree cannot change the JSON. It is for looking only.
- Arrow keys move between visible rows. Enter opens or closes the row that has focus.
- The tree appears in its own section of the page, using the same pattern as the other sections.

## 5. Alternatives considered
- **Start with the top level open:** rejected by the user in favour of all closed. The user's choice is recorded in §3.
- **Show every node at once:** rejected. Large files would be hard to read and slow to draw.
- **Editable tree:** deferred. It needs validation of every edit and a much larger spec. Not part of this decision.
- **Lazy tree for files up to 100 MB:** rejected for this decision. It builds rows only when opened, which is more work and a bigger spec. The 5 MB limit matches the output box.
- **Separate page for the tree:** rejected. Adds navigation and a second address for one view.
- **A tree parser separate from the validator:** rejected. Two parsers could disagree about what is valid.

## 6. Risks and objections
- **A 5 MB file can hold a very large number of rows.** Drawing them all could miss the 2-second target. Mitigation: the spec sets the target and the tests measure it in the browser. If it misses, the response goes to the user as a decision, not a quiet change.
- **Keyboard use with many rows.** Arrow keys must move through rows quickly and keep the focus visible. Covered by the accessibility rules in the spec.
- **Long text makes rows wide.** Mitigation: the 80-character cut.

## 7. Impact
**Repos touched:** this repo only (jsonformatter).
**Constitution check:**
- User JSON never leaves the device: the tree is built in the browser. No network call carries the input.
- User JSON is never logged or stored: the tree is kept in memory only.
- No third-party scripts on the page: none added.
- Errors from parsing keep line and column: the tree is shown only after the validator accepts the input, so no new error path.
**Cost / performance / security notes:** The 2-second target is the same as formatting. The tree adds no new network or storage. The main cost is drawing many rows, covered in §6.

## 8. Cross-repo contract (only if classification is `api`)
N/A, internal.

## 9. Out of scope
- Editing values or structure in the tree.
- Searching the tree for keys or values.
- Showing a tree for input over 5 MB (it is refused with a note, the same as the output box).
- Showing a tree for invalid input.
- A separate page or a new web address for the tree.
- Copying or exporting a single branch of the tree.

## 10. Open questions
_None._
