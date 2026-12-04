---
id: RFC-0006
title: Aurora Glass Redesign
status: approved
classification: internal
signoffs_required: 1
approvers: [karuturihemanth@gmail.com]
requested_by: Hemanth Karuturi
request_source: chat request with a screenshot of the live page
owner: karuturihemanth@gmail.com
supersedes: [RFC-0005]
related_rfcs: [RFC-0004, RFC-0005]
author: karuturihemanth@gmail.com
created: 2026-12-04
approved_by: [karuturihemanth@gmail.com]
---

# RFC-0006 — Aurora Glass Redesign

## 1. Summary
Give the page a polished "aurora glass" look with calm motion. A dark base has a slow violet and teal glow behind frosted-glass panels. Panels float gently, buttons lift on hover, and results fade in. The layout, wording and behaviour stay as they are today. This replaces the look decided in RFC-0005.

## 2. The need
**User scenario:** A first-time visitor opens the page and finds it plain and dated (see the requester's screenshot). They should instead feel it is a modern, high-quality tool, while still pasting, checking and reading results as fast as before.
**Done means:** The page has the aurora glass look and calm motion on phone, laptop and wide screens, in light and dark. Every action and message works as before, all text meets the contrast rule, and big files are no slower to show.

## 3. Interview record
| # | Question | Answer | Effect |
| --- | --- | --- | --- |
| 1 | Visual style? | Aurora glass: dark base, soft moving colour glow behind frosted-glass panels, pill buttons with a gradient accent | Confirmed |
| 2 | How much motion? | Lively but calm: floating panels, hover lift, smooth result fade-in, slow background glow | Confirmed |
| 3 | Reduced-motion setting on the computer? | Keep motion anyway | Tension: motion-sensitive users; asked again in round 2 |
| 4 | Relation to the approved redesign (RFC-0005)? | Replaces it: new layout and look from scratch | Confirmed (supersedes RFC-0005) |
| 5 | Reduced motion, asked again after the risk was named | Calm it down: keep fades and hover; stop floating and moving glow for users who ask for less motion | Confirmed (resolves #3) |
| 6 | Layout? | Side by side: input left, result right; stacked on phones | Confirmed |
| 7 | What stays exactly as today? | Button names and messages; light/dark switch remembered in this browser; tree on its own button; one shared result panel | Confirmed |
| 8 | How to judge it? | Before/after screenshots at phone, laptop and wide sizes in both themes, plus a written checklist including contrast | Confirmed |
| 9 | Font? | Bundled Inter font shipped with the page; nothing loaded from outside | Confirmed |
| 10 | Glow and accent colours? | Violet and teal | Confirmed |
| 11 | Big inputs: speed or full animation? | Speed first: animate panels and the first rows only; large results appear at once | Confirmed |
| 12 | Who requested and who approves? | Hemanth Karuturi, in this chat; Hemanth approves | Confirmed |
| 13 | Read-back | Looks right | Confirmed |

### Read-back
- **Confirmed:** Aurora glass look: dark base, slow violet and teal glow, frosted-glass panels, pill buttons with a gradient accent. Calm motion: gentle floating panels, hover lift, results fade in, slowly moving glow. People who ask their computer for less motion keep fades and hover but lose floating and the moving glow. Input left, result right, stacked on phones. Same button names and messages, the light/dark switch (remembered in this browser), the tree on its own button, one shared result panel. Bundled Inter font. Big results appear at once; only panels and the first rows animate. Judged by before/after screenshots at three sizes in both themes plus a checklist.
- **Tensions:** Motion for users asking for less motion: first answer "keep", resolved to "calm it down" after the risk was named.
- **Open decisions:** None.
- **Docs to update after approval:** README.md (screenshots and look), ARCHITECTURE.md (page styling, bundled font file), spec 005-ui-redesign (look superseded by this RFC; its layout, switch and tree button carry over).

## 4. Proposal
- **Look:** a dark base with a soft violet and teal glow behind the content. Input and result sit in frosted-glass panels with soft edges and a thin light border. Buttons are pill shaped; the main action uses a violet-to-teal gradient. The light theme uses the same idea with a pale base and gentler glow. Text uses the Inter font, shipped with the page.
- **Motion:** the background glow drifts slowly. Panels float gently. Buttons and controls lift and brighten on hover and press. A new result fades and slides in. The theme switch changes colours smoothly.
- **Less motion:** when the computer asks for reduced motion, floating and the moving glow stop; short fades and hover changes stay.
- **Big inputs:** the result appears at once. Only the panel and the first rows of a tree animate, so large files are not slowed.
- **Layout and behaviour:** unchanged from today: input left, result right, stacked on phones; same buttons, wording, indent choice, file picker, theme switch and tree button.
- **Readability:** every text and control meets the contrast rule in both themes, on top of the glass and glow. Keyboard focus stays clearly visible.
- **Checks:** before and after screenshots at phone, laptop and wide sizes in light and dark, reviewed against a written checklist.

## 5. Alternatives considered
- **Bento grid, neon terminal or clean minimal styles:** rejected; the requester chose aurora glass.
- **Rich, showy motion (particles, ripples, animating every tree row):** rejected as distracting and slow on big files.
- **Keep motion for users who ask for less:** rejected after the dizziness risk was named.
- **New layout (hero area or top toolbar):** rejected; side by side is familiar.
- **System font:** rejected for a more polished look; Inter is bundled locally instead.

## 6. Risks and objections
- **Contrast on glass:** see-through panels over a moving glow can lower contrast. Mitigation: panels are mostly opaque behind text; every pair is checked in both themes.
- **Speed:** blur and constant motion can make weak devices or huge results sluggish. Mitigation: the glow is cheap to draw, only the first rows animate, and the existing speed checks are rerun.
- **Older browsers without blur support:** panels fall back to a solid colour and stay readable.
- **Page size:** the font adds about 100 KB. Accepted by the requester.
- **Browser tests:** they find controls by name, so a restyle should not break them; they run after the change.

## 7. Impact
**Repos touched:** this repo only (jsonformatter). Page styles, page markup and the font file; the Rust core is untouched.
**Relations:** supersedes RFC-0005 (its look); keeps the layout, theme switch, tree button and shared result panel it introduced. Spec 004-tree-view behaviour is unchanged.
**Constitution check:**
- User JSON never leaves the device: no new network request; the font is served with the page.
- User JSON is never logged or stored: nothing new is stored; the theme choice is already stored.
- No third-party scripts: none added; motion uses styles only.
- Parse errors keep line and column: unchanged.
**Cost / performance / security notes:** about 100 KB more to download once. No extra work on the input.

## 8. Cross-repo contract (only if classification is `api`)
N/A, internal.

## 9. Out of scope
- New features, results, button names or messages.
- A logo or a new page name.
- Particles, ripples and animating every tree row.
- Sound or haptic effects.

## 10. Open questions
_None._
