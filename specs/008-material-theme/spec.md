---
id: 008-material-theme
rfc: RFC-0008
title: Material Theme
status: approved
created: 2026-12-04
author: karuturihemanth@gmail.com
requested_by: Hemanth Karuturi
owner: karuturihemanth@gmail.com
implemented_by: [karuturihemanth@gmail.com]
support: [Hemanth Karuturi]
extends: []
depends_on: []
builds_against: []
amends: [006-aurora-glass, 007-workspace-layout]
approved_by: [karuturihemanth@gmail.com]
---

# Spec: Material Theme

## 1. Problem
The aurora look and dark borders do not suit the requester, and the file button sits far from the input (RFC-0008 §2). This feature gives the page a Material 3 look with reactive controls and moves the file button into the input panel.

## 2. Users and context
The visitors of spec 005 §2, on phone, laptop and wide screens, in light and dark.

## 3. User stories
- **US-1**: As a visitor, I want a clean, familiar Google-style page so that it feels trustworthy.
- **US-2**: As a visitor, I want controls that react to my pointer and press so that I know the page responds.
- **US-3**: As a visitor opening a file, I want the file button with the input so that I see where the file goes.

## 4. Functional requirements
- **FR-1**: Colours MUST follow Material 3 roles from the Google-blue seed `#1A73E8`. Light: primary `#0B57D0`, on-primary `#FFFFFF`, secondary container `#C2E7FF`, on-secondary-container `#001D35`, surface `#F8FAFD`, surface container `#FFFFFF` (cards), on-surface `#1F1F1F`, on-surface-variant `#444746`, outline variant `#C4C7C5`. Dark: primary `#A8C7FA`, on-primary `#062E6F`, secondary container `#004A77`, on-secondary-container `#C2E7FF`, surface `#131314`, surface container `#1E1F20`, on-surface `#E3E3E3`, on-surface-variant `#C4C7C5`, outline variant `#444746`. Panels (cards) and the toolbar MUST have no border; their shadow alone sets them apart (Material elevated card). Text boxes (input, output and the tree box) MUST use Material's text-field outline: `#747775` light, `#8E918F` dark. The light/dark switch and the computer setting work as in spec 005 FR-5 and FR-12.
- **FR-2**: Text MUST use the Roboto font served with the page; Inter is removed. Nothing loads from outside the site.
- **FR-3**: Check JSON MUST be a filled button (primary background). Format JSON, Minify JSON and Show tree MUST be tonal buttons (secondary container). The file button MUST be an outlined button. All are fully rounded. Each action and the file button MUST show an 18-pixel icon before its name: check, format, compress, tree, upload. Icons are decorative: button names do not change.
- **FR-4**: The indent choice and the light/dark switch MUST be Material segmented buttons: text-field outline border (3:1, NFR-1), the chosen part filled with secondary container and marked with a check icon.
- **FR-5**: Cards MUST have 16-pixel corners and a level-1 shadow at rest, rising to level 2 on hover within 200 ms. Buttons MUST rise to a level-1 shadow on hover.
- **FR-6**: Every button, segment, the file button and every tree row MUST show a state layer of its content colour: 8% on hover, 10% on keyboard focus, 10% while pressed.
- **FR-7**: A pointer press on any button, segment or the file button MUST show a ripple from the press point, gone within 450 ms. With reduced motion asked for, there is no ripple. This replaces the toolbar-only ripple of spec 007 FR-8.
- **FR-8**: After an action whose result shows a message in the result panel, a snackbar MUST appear at the bottom centre with that message's first line, in inverse-surface colours, for 3.5 to 4.5 seconds, sliding up within 250 ms (fading only, with reduced motion). A new action replaces it. It MUST be hidden from screen readers, since the panel already announces the result. Show tree with a drawn tree shows no snackbar.
- **FR-9**: The glow background and floating panels MUST be removed. The result fade-in, tree arrow turn and busy mark stay.
- **FR-10**: The file button and the chosen file's name MUST sit in the input panel header, right of the "Input" title. The toolbar no longer holds the file button; its other controls keep the order of spec 007 FR-2. This amends spec 007 FR-2.
- **FR-11**: Tree colours (spec 007 FR-10) and the current-action mark (spec 007 FR-6) MUST be retuned to the Material palette. The current-action mark MUST be a single 2-pixel primary ring with no gap.
- **FR-12**: Layout, wording, the "Result · <button>" heading, current and busy marks and the behaviour of specs 001 to 007 MUST NOT change otherwise.

## 5. Non-functional requirements
- **NFR-1**: Text and controls MUST meet WCAG AA contrast (4.5:1 text, 3:1 controls, icons and focus) in both themes, including the snackbar and tree colours.
- **NFR-2**: Bundled font files MUST total at most 120 KB; icons MUST add no network request beyond the page's own files.
- **NFR-3**: Sizes of spec 007 NFR-2 hold (44-pixel controls, 16-pixel body text, no sideways scroll at 390, 1280, 1920).
- **NFR-4**: The speed targets of specs 002, 003 and 004 MUST still be met.

## 6. Acceptance criteria
- **AC-1**: Given each theme, when the page loads, then the page, card, primary, tonal and text-box border colours equal FR-1's values, and cards and the toolbar have no border. (covers FR-1)
- **AC-2**: Given the page, when it loads, then text renders in Roboto, Inter is not requested, and no request leaves the site. (covers FR-2, NFR-2)
- **AC-3**: Given the toolbar and input panel, when inspected, then Check JSON is filled, the other actions tonal, the file button outlined, all pills, each with an icon and its unchanged name. (covers FR-3)
- **AC-4**: Given the indent choice and theme switch, when one part is chosen, then it is filled with secondary container and shows a check icon. (covers FR-4)
- **AC-5**: Given normal motion, when a card or button is hovered, then its shadow rises; when a control is pressed with a pointer, then a ripple starts at the press point and is gone within 450 ms; with reduced motion, no ripple. (covers FR-5, FR-7)
- **AC-6**: Given a button, segment or tree row, when hovered, focused or pressed, then a state layer of 8%, 10% or 10% shows. (covers FR-6)
- **AC-7**: Given valid JSON, when Format JSON runs, then a snackbar reads "Formatted. Size: …" for 3.5 to 4.5 seconds and is hidden from screen readers; when Show tree draws a tree, no snackbar shows. (covers FR-8)
- **AC-8**: Given the page, when watched, then no glow or floating motion runs; results still fade in. (covers FR-9)
- **AC-9**: Given the page at 1280 px, when inspected, then the file button and file name are in the input panel header and not in the toolbar. (covers FR-10)
- **AC-10**: Given each theme, when the tree, current mark, snackbar and button colours are measured, then they meet NFR-1. (covers FR-11, NFR-1)
- **AC-11**: Given the browser tests of specs 001 to 007, when they run after the change, then they pass, with look checks updated to this spec. (covers FR-12, NFR-3, NFR-4)

## 7. Failure behaviour
- If Roboto fails to load, the system font shows and the page stays usable.
- If an action fails, its error shows in the panel and, being a message, in the snackbar.
- Without animation support, controls still change colour on hover and press; the snackbar appears and leaves without sliding.

## 8. Manual test
1. Build and run the page (`wasm-pack build src/wiring --target web --out-dir ../pages/pkg`, then `node tests/browser/serve.mjs`) and open http://localhost:4173.
2. Expect a clean Material page: cards and toolbar edged by a soft shadow only, one clear grey line around the editor and tree, Roboto text, a blue filled Check JSON, soft-blue tonal Format, Minify and Show tree, each with an icon.
3. Expect the file button in the Input panel header, right of "Input".
4. Hover and press each button. Expect a soft highlight, a slight rise, and a ripple from where you pressed.
5. Paste `{"name": "Ada", "tags": ["x", "y"], "score": 1.0}` and press Format JSON. Expect the formatted text, and a dark snackbar at the bottom reading "Formatted. Size: …" for about 4 seconds.
6. Press Show tree. Expect the tree and no snackbar.
7. Switch to Dark. Expect the dark Material colours, same layout.
8. Turn on reduced motion. Expect no ripple; the snackbar fades in without sliding.

## 9. Out of scope
As RFC-0008 §9.

## Changes
- 2026-12-04: Found while building: FR-1 put the light-grey outline variant (`#C4C7C5`, 1.7:1 on white) on text boxes, which breaks NFR-1's 3:1 rule for controls. The user chose Material's own text-field outline (`#747775` light, `#8E918F` dark) for text boxes; panels and toolbar keep outline variant. Re-approval needed.
- 2026-12-04: Found in the manual test: two border greys side by side (light on cards, dark on text boxes), cards with both a border and a shadow, and a thick double ring looked odd in both themes. The user chose shadow-only cards and toolbar with the text-box outline kept (contrast unchanged), and a single 2-pixel ring for the current action. FR-4 now names the text-field outline for segmented buttons, which is what was built, since outline variant fails NFR-1's 3:1. Re-approval needed.
- 2026-12-07: Amended by 012-compact-layout (RFC-0013). NFR-3: the 44-pixel control height now applies to touch screens only; with a mouse, controls are 32 to 36 pixels (spec 012 FR-4). Re-approval needed.
- 2026-12-07: Amended by 013-quiet-pro-look (RFC-0014). FR-3 and FR-5: Check JSON, Format, Minify and Show tree all become plain buttons (Check JSON is no longer filled); all corners 6 px; buttons no longer rise on hover. FR-4: indent becomes a menu and the theme switch one icon button. FR-1: text boxes lose their own outline. FR-11: the current-action ring becomes a primary tint. Re-approval needed.
- 2026-12-07: Amended by 013-quiet-pro-look (RFC-0014), after the hand check. FR-8: the snackbar is removed (spec 013 FR-12). Re-approval needed.
