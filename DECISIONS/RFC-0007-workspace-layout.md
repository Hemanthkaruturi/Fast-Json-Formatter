---
id: RFC-0007
title: Workspace Layout
status: approved
classification: internal
signoffs_required: 1
approvers: [karuturihemanth@gmail.com]
requested_by: Hemanth Karuturi
request_source: chat request with a screenshot, after the manual test of spec 006
owner: karuturihemanth@gmail.com
supersedes: []
related_rfcs: [RFC-0004, RFC-0005, RFC-0006]
author: karuturihemanth@gmail.com
created: 2026-12-04
approved_by: [karuturihemanth@gmail.com]
---

# RFC-0007 — Workspace Layout

## 1. Summary
Rearrange the page into a full-window workspace: a slim title bar, one toolbar with every action, and an input and a result panel that fill the rest of the window and scroll inside. Pressed buttons give clear feedback, the result heading names the action, and the tree gets a clearer look. Behaviour of checks, format, minify and tree stays the same.

## 2. The need
**User scenario:** After the aurora look shipped, the requester tested the page with a 10,000-item file. The buttons were scattered, nothing showed which action had run, the tree ran off the bottom of the page, and the editor and result used little of the screen.
**Done means:** On a laptop or wide screen, the toolbar and both panels fit in the window with no page scroll; the input and the result use most of the space; the user can always tell which action ran; a long tree scrolls inside its panel and reads clearly.

## 3. Interview record
| # | Question | Answer | Effect |
| --- | --- | --- | --- |
| 0 | (user report, with screenshot after manual test of spec 006) | Buttons are spread out, not arranged; no feedback on which button was pressed; tree results run down out of the layout; editor and result are too small and do not use the space; tree view could look better | Confirmed (the need) |
| 1 | How should the buttons be arranged? | Toolbar row above both panels: Check, Format with indent, Minify, Tree, file picker, light/dark | Confirmed |
| 2 | How big should the editor and result be? | Fill the screen: full width, both panels reach the bottom of the window, each scrolls inside | Confirmed |
| 3 | What feedback should a pressed button give? | Active highlight on the last-used action; busy spinner while work runs; result heading names the action; press ripple | Tension: the ripple was ruled out in RFC-0006 §9, and naming the action in the heading changes wording kept by spec 005 FR-6; asked again in round 2 |
| 4 | Long results (10,000-row tree)? | Scroll inside the result panel; the panel keeps its size | Confirmed |
| 5 | Add the press ripple, which RFC-0006 §9 ruled out? | Yes, a subtle ripple on click only; off for reduced-motion users | Confirmed (amends RFC-0006 §9; resolves #3) |
| 6 | Result heading naming the action changes fixed wording. Which heading? | "Result · <button name>", e.g. "Result · Check JSON" | Confirmed (amends spec 005 FR-6; resolves #3) |
| 7 | What should the improved tree have? | Open/close arrows, guide lines per level, colours by value type; Expand all / Collapse all; search for keys or values; path of the chosen row with a copy button | Confirmed; expand all, search and path are new tree behaviour (spec 004) |
| 8 | Phone toolbar? | Wraps above the input, which stacks above the result | Confirmed |
| 9 | One change or two? | Two: layout, feedback and tree look here; tree tools (expand/collapse all, search, path) in a follow-up RFC | Confirmed; tree tools Out of scope here |
| 10 | Expand all limit on big files? | Cap at 5,000 shown rows, then a note says the rest stay closed | Out of scope (carried to the tree-tools RFC) |
| 11 | What does tree search look through? | The whole document; opens the path to each match; "n of m" with next/previous | Out of scope (carried to the tree-tools RFC) |
| 12 | Title area size? | Compact bar: title and one-line intro in a slim top bar | Confirmed |
| 13 | When should the busy mark show? | After 150 ms | Tension: the page cannot redraw while big inputs are processed, so a delayed mark would never appear; asked again in #14 |
| 14 | Busy state, given the freeze | Show busy at once: the pressed button shows a busy mark before the work starts; it may pause on huge files | Confirmed (resolves #13); a background worker is out of scope |
| 15 | Who requested and who approves? | Hemanth Karuturi, in this chat after the manual test; Hemanth approves | Confirmed |
| 16 | Read-back | Looks right | Confirmed |

### Read-back
- **Confirmed:** Compact title bar. One toolbar above both panels with Check JSON, Format JSON with its indent choice, Minify JSON, Show tree, the file picker and the light/dark switch; on a phone it wraps above the stacked input and result. Full width; on laptop and wide screens both panels reach the bottom of the window and scroll inside. Feedback: the last-used action stays highlighted, the pressed button shows a busy mark at once, a subtle ripple on click (off for reduced motion), and the result heading reads "Result · <button name>". Tree look: open/close arrows, guide lines per level, colours by value type.
- **Tensions:** The ripple reverses RFC-0006 §9; the heading changes wording that spec 005 FR-6 kept fixed; both chosen by the requester. The busy mark shows at once and may pause on huge files, because processing blocks the page.
- **Open decisions:** None.
- **Docs to update after approval:** README.md (layout, feedback, tree look), ARCHITECTURE.md (page layout); spec 005 (FR-1 layout, FR-6 wording) and spec 006 (FR-8 layout kept, ripple) amended with dated Changes lines.

## 4. Proposal
- **Title bar:** the page title and the one-line intro sit in a slim bar at the top.
- **Toolbar:** one row under the title bar holds every action in a fixed order: Check JSON, Format JSON with its indent choice beside it, Minify JSON, Show tree, then the file picker and the light/dark switch at the end. The row wraps neatly on narrow screens.
- **Panels:** on laptop and wide screens the page uses the full window width; the input and result panels sit side by side and stretch to the bottom of the window. The input box fills its panel. A result too long for its panel (formatted text or a tree) scrolls inside the panel; the page itself does not grow. On a phone the input and result stack, each a comfortable fixed height.
- **Which action ran:** the last-used action button stays highlighted until another action runs, and the result heading names it.
- **Press feedback:** a subtle ripple spreads from the click point. The pressed button shows a busy mark from the moment it is pressed until its result shows. For people who ask for less motion, the ripple is off; the highlight and busy mark stay.
- **Tree look:** rows that open show an arrow that turns when opened; each level has a faint guide line; keys and value types have their own colours (text, number, true/false, null), all meeting the contrast rule. Tree behaviour does not change.
- **Unchanged:** the aurora look, button names, messages, the one shared result panel, keyboard use and focus, and every check, format, minify and tree behaviour.

## 5. Alternatives considered
- **Buttons at the bottom of the input panel, or a column between the panels:** rejected for one toolbar above both.
- **Fixed-height panels or a draggable divider:** rejected; fill the window is simpler.
- **Keep "Result" as the heading:** rejected; the requester wants the action named.
- **Delayed spinner:** cannot appear, because processing blocks the page. A background worker would allow a live spinner; rejected for now as a larger change.
- **Tree tools in this change:** split out, so the layout ships sooner.

## 6. Risks and objections
- **Busy mark pauses on huge files:** the page cannot redraw while processing. Accepted; the mark still shows the user that the press registered.
- **Short windows:** a very short window could squeeze the panels. Mitigation: panels keep a minimum height and the page scrolls only then.
- **Tests that measure layout:** browser tests that check positions are updated to the new layout.
- **Ripple distraction:** kept small and short, and off under reduced motion.
- **Colour contrast in the tree:** each type colour is checked in both themes.

## 7. Impact
**Repos touched:** this repo only (jsonformatter): page markup, styles and page script; the Rust core is untouched.
**Relations:** amends 005-ui-redesign (layout, the fixed "Result" wording) and 006-aurora-glass (layout kept, ripple ruled out). Changes only the tree's look from 004-tree-view.
**Constitution check:**
- User JSON never leaves the device: no new network request.
- User JSON is never logged or stored: the heading shows the button name, never input text; nothing new is stored.
- No third-party scripts: none added.
- Parse errors keep line and column: unchanged.
**Cost / performance / security notes:** a tree that scrolls inside its panel draws the same rows as today. The ripple and busy mark are style-only.

## 8. Cross-repo contract (only if classification is `api`)
N/A, internal.

## 9. Out of scope
- Tree tools: expand/collapse all (capped at 5,000 rows), search across the whole document, path of the chosen row with copy. A follow-up RFC will carry answers #10 and #11.
- Processing in a background worker and a live spinner.
- New actions, new messages, or a new page name.
- A draggable divider between the panels.

## 10. Open questions
_None._
