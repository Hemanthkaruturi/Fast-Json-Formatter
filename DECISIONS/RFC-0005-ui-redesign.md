---
id: RFC-0005
title: Modern page layout and look
status: approved
classification: internal
signoffs_required: 1
approvers: []
requested_by: Hemanth Karuturi
request_source: interview with the requester
owner: karuturihemanth@gmail.com
supersedes: []
related_rfcs: []
amends: [004-tree-view]
author: karuturihemanth@gmail.com
created: 2026-12-04
approved_by: [karuturihemanth@gmail.com]
---

# RFC-0005 — Modern page layout and look

## 1. Summary
Redesign the page so it looks modern and friendly for a public audience. The page uses a dark developer style that follows the computer's light or dark setting. Input sits beside the output. Each check, format, minify and tree action is a button. Wording and behaviour stay the same, except that the tree now appears when its button is pressed.

## 2. The need
**User scenario:** A person who visits the page for the first time should understand the tool in seconds. They paste text, press a clear button, and see the result next to what they pasted.
**Done means:** The page looks modern on phone, laptop and wide screens, in light and dark settings. Every action works as before, from the keyboard and the mouse, and every result is readable.

## 3. Interview record
| # | Question | Answer | Effect |
| --- | --- | --- | --- |
| 1 | Visual style? | Dark developer style | Confirmed |
| 2 | Which parts change? | The whole page | Confirmed |
| 3 | Light and dark? | Both | Confirmed |
| 4 | How much space? | Comfortable | Confirmed |
| 5 | Which theme shows by default? | Follows the computer's setting | Confirmed |
| 6 | What must stay the same? | The user asked for the whole layout to change. Input and output side by side. Actions as buttons | Confirmed (the layout change is intended) |
| 7 | How do we judge it? | Screenshots at three sizes, plus a checklist | Confirmed |
| 8 | Brand colours, logo or font? | None. Pick one accent colour and a system font | Confirmed |
| 9 | Tree: automatic or a button? | Its own button | Tension with spec 004 (the tree appears after a valid check). Resolved by the user's choice; spec 004 is amended |
| 10 | Keep wording the same? | Yes, the same button names and messages | Confirmed |
| 11 | Phone layout? | Stacked, input first | Confirmed |
| 12 | One output panel or one per action? | One shared panel | Confirmed |
| 13 | Read-back | Looks right | Confirmed |
| 14 | Can the user choose light or dark on the page? | Yes, a switch | Confirmed. Amends the out-of-scope item in §9 of this RFC |
| 15 | Is the choice remembered after a reload? | Yes, in this browser only. No JSON is saved | Confirmed |
| 16 | Default before the user chooses? | Follows the computer's setting | Confirmed |

### Read-back
- **Confirmed:** A dark developer style that follows the computer's light or dark setting. Input on the left, output on the right. Phones stack, input first. Check, Format, Minify and Tree are buttons. Wording stays the same. Looks checked by screenshots and a checklist.
- **Tensions:** The tree now needs its own button. Spec 004 says it appears after a valid check, so spec 004 is amended. The user chose the button.
- **Open decisions:** None.
- **Docs to update after approval:** README.md (how to use the page, the screenshots section), ARCHITECTURE.md (the page layout).

## 4. Proposal
- **Look:** a dark, developer-style page. It follows the computer's light or dark setting by default, with both themes meeting the contrast rule. The user can switch between light and dark on the page. The choice is remembered in this browser. One accent colour is chosen by the team. Text uses the system font. Spacing is comfortable.
- **Layout:** the input is on the left and the one output panel is on the right. On a phone the panel stacks below the input.
- **Actions:** Check JSON, Format JSON, Minify JSON and Tree are buttons. The format indent is a choice next to its button. Each action shows its result in the one output panel.
- **Tree:** the tree appears only after the Tree button is pressed. It is no longer shown automatically after a check. The tree's behaviour is otherwise unchanged.
- **Wording:** the same button names and the same messages as today.
- **Keyboard and focus:** every control is reachable with the keyboard, and the focus is always visible.
- **Checks:** before and after screenshots at phone, laptop and wide sizes, reviewed against a written checklist.

## 5. Alternatives considered
- **Keep separate result panels per action:** rejected by the user in favour of one shared panel. Several results could be open at once, which is more cluttered.
- **Bold, colourful style:** rejected. The user chose the dark developer style.
- **Light only:** rejected. The user chose light and dark.
- **Reword buttons and messages:** rejected for now. The user asked for the same wording. Friendlier wording can be a later change.
- **Keep the tree automatic:** rejected by the user in favour of a button.

## 6. Risks and objections
- **Contrast in both themes:** each colour pair must meet the contrast rule. Mitigation: check every pair in the checklist.
- **Tests that depend on layout or order:** the browser tests look up controls by name, not by position. Mitigation: they run after the change.
- **The output panel shows one result at a time:** a result from an earlier action is replaced when a new action runs. The user chose this.
- **Tree behaviour changes:** a user who relied on the automatic tree now presses a button. Mitigation: the button is named Tree, and the change is written in the README.

## 7. Impact
**Repos touched:** this repo only (jsonformatter).
**Constitution check:**
- User JSON never leaves the device: no new network call or third-party script.
- User JSON is never logged or stored: no new storage of JSON. The only new stored value is the light or dark choice, kept in this browser.
- No third-party scripts on the page: no fonts or icons loaded from outside.
- Errors keep line and column: unchanged.
**Cost / performance / security notes:** No new work on the input. Fonts and styles are local. The look change adds no measurable cost.

## 8. Cross-repo contract (only if classification is `api`)
N/A, internal.

## 9. Out of scope
- A new name for the page or new button wording.
- A logo, brand colours or a custom font.
- Animation or motion effects.
- New features or new results.

## 10. Open questions
_None._
