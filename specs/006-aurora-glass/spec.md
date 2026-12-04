---
id: 006-aurora-glass
rfc: RFC-0006
title: Aurora Glass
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
amends: [005-ui-redesign]
approved_by: [karuturihemanth@gmail.com]
---

# Spec: Aurora Glass

## 1. Problem
The page's look is plain and static. This feature gives it the aurora glass look and calm motion decided in RFC-0006 §4, changing only how the page looks and moves.

## 2. Users and context
The visitors of spec 005 §2, on phone, laptop and wide screens, in light and dark, some with the computer set to reduce motion, some opening large files.

## 3. User stories
- **US-1**: As a first-time visitor, I want a polished, modern page so that I trust the tool.
- **US-2**: As a visitor sensitive to motion, I want the page to calm down when my computer asks for less motion so that it does not bother me.
- **US-3**: As a visitor with a big file, I want results to show as fast as before so that the new look does not slow me down.

## 4. Functional requirements
- **FR-1**: The page background MUST show a soft glow in two colours, violet (`#8b5cf6`) and teal (`#14b8a6`), over a dark base (`#0b0a14`) in dark and a pale base (`#f5f4fb`) in light.
- **FR-2**: The input and result panels MUST look like frosted glass: blurred, see-through background, rounded corners of 20 pixels, a thin light border. Behind any text the panel MUST be opaque enough for NFR-1.
- **FR-3**: Buttons MUST be fully rounded (pill shape) and one family. Check JSON MUST be the only button filled with a violet-to-teal gradient; the others MUST be glass with a thin border. The indent choice and the light/dark switch MUST be joined pill controls with the selected part clearly marked. The file picker MUST match the other buttons. This replaces spec 005 FR-11.
- **FR-4**: All page text MUST use the Inter font served with the page. This replaces the system-font rule in spec 005 FR-8; the rule that nothing loads from outside the site stays.
- **FR-5**: Motion MUST be: the background glow drifts slowly (one cycle 20 seconds or longer); the two panels float up and down by at most 6 pixels (one cycle 6 to 10 seconds, out of step with each other); buttons and controls lift by at most 3 pixels and brighten on hover, and settle on press, within 200 ms; a new result fades and slides in within 300 ms; switching light and dark changes colours smoothly within 300 ms.
- **FR-6**: When the computer asks for reduced motion, the glow MUST NOT drift and the panels MUST NOT float. Hover, press, result fade and theme change MAY stay.
- **FR-7**: In a tree, only the first 50 rows MAY animate in; every other row and every format or minify result MUST show at once, with no per-row animation.
- **FR-8**: Layout, wording, controls, the shared result panel, the tree button and the light/dark switch MUST stay as in spec 005 (FR-1 to FR-7, FR-9, FR-10, FR-12). Behaviour of specs 001 to 004 MUST NOT change.
- **FR-9**: Where the browser cannot blur, panels MUST fall back to a solid colour and stay readable.

## 5. Non-functional requirements
- **NFR-1**: Every text and control MUST meet WCAG AA contrast (4.5:1 for body text, 3:1 for controls and focus markers) in both themes, measured against the panel colour behind it at its most see-through.
- **NFR-2**: The bundled font files together MUST be at most 150 KB.
- **NFR-3**: The existing speed targets of specs 002, 003 and 004 MUST still be met.
- **NFR-4**: Layout MUST work at 390, 1280 and 1920 pixels wide without sideways scrolling (as spec 005 NFR-3); body text at least 16 pixels and touch buttons at least 44 pixels high (as spec 005 NFR-2).

## 6. Acceptance criteria
- **AC-1**: Given the page in dark, when it is shown, then the background has a violet and teal glow over the dark base; in light, over the pale base. (covers FR-1)
- **AC-2**: Given the page, when the panels are inspected, then they are blurred, see-through, rounded and bordered. (covers FR-2)
- **AC-3**: Given the page, when the buttons are viewed, then all are pill shaped, only Check JSON has the gradient, and the indent choice and theme switch are joined pills. (covers FR-3)
- **AC-4**: Given the page, when it loads, then text renders in Inter and no request goes to another site. (covers FR-4, FR-8)
- **AC-5**: Given normal motion settings, when the page is watched for 10 seconds, then the glow drifts and the panels float; hovering a button lifts it; a new result fades in. (covers FR-5)
- **AC-6**: Given the computer asks for reduced motion, when the page is watched, then the glow and panels stay still. (covers FR-6)
- **AC-7**: Given a valid file with 10,000 items, when the user presses Show tree, then no more than 50 rows animate and the speed target of spec 004 is met. (covers FR-7, NFR-3)
- **AC-8**: Given the browser tests of specs 001 to 005, when they run after the change, then they pass. (covers FR-8)
- **AC-9**: Given blur turned off, when the page is shown, then panels are solid and text is readable. (covers FR-9)
- **AC-10**: Given each theme, when text and control colours are measured against the panel behind them, then they meet NFR-1. (covers NFR-1)
- **AC-11**: Given the built page, when the font files are measured, then together they are 150 KB or less. (covers NFR-2)
- **AC-12**: Given windows 390, 1280 and 1920 pixels wide, when the page is shown, then nothing scrolls sideways. (covers NFR-4)

## 7. Failure behaviour
- If the font file fails to load, the page uses the system font and stays usable (FR-4).
- If the browser cannot blur, panels are solid (FR-9).
- If animation is unsupported, the page shows its final, still state.

## 8. Manual test
1. Build and run the page (`wasm-pack build src/wiring --target web --out-dir ../pages/pkg`, then `node tests/browser/serve.mjs`) and open http://localhost:4173 in a laptop-size window.
2. Expect a dark page with a slowly drifting violet and teal glow and two frosted-glass panels that gently float.
3. Hover each button. Expect it to lift slightly and brighten. Only Check JSON has the gradient.
4. Paste `{"name": "Ada", "tags": ["x", "y"], "score": 1.0}`, press Check JSON, then Format JSON. Expect each result to fade in.
5. Switch to Light. Expect colours to change smoothly to a pale page with the same glow and layout.
6. Turn on "reduce motion" in the computer's settings and reload. Expect the glow and panels to stand still; hover still works.
7. Open a 10,000-item file, press Check JSON, then Show tree. Expect the tree to appear at once.
8. Take screenshots at 390, 1280 and 1920 pixels in light and dark, and review them against the checklist in the plan.

## 9. Out of scope
As RFC-0006 §9.

## Changes
- 2026-12-04: Amended by 007-workspace-layout (RFC-0007). FR-8 (layout stays as spec 005) now reads with spec 007 FR-2 to FR-5; a press ripple, ruled out in RFC-0006 §9, is added by spec 007 FR-8. Look, colours, font and motion of this spec are unchanged. Re-approval needed.
- 2026-12-04: Look replaced by 008-material-theme (RFC-0008 supersedes RFC-0006). FR-1 to FR-6 (glow, glass, gradient, Inter, floating) give way to spec 008 FR-1 to FR-9; the result fade-in and reduced-motion handling stay. Re-approval needed.
