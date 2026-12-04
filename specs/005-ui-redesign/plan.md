---
id: 005-ui-redesign
spec: spec.md
spec_version: 9016333f1794efdca426d3558860a624fadc909466e3d58c8a29622e23d28a84
created: 2026-12-04
---

# Plan: Modern page layout and look

<!-- HOW. Cite the spec's requirement ids (FR-n, NFR-n) for every decision. The spec owns what the
user sees; this file owns the mechanism. Never restate a requirement, an acceptance criterion or the
spec's failure behaviour: cite its id. The RFC owns the constitution check. -->

## 1. Approach
Restyle and re-lay out the one existing page. No framework, no new script, no new core or wiring code: the
WebAssembly functions (`validate`, `format_json`, `minify_json`, `tree_json`) stay as they are.

- **Look (FR-5, NFR-1):** colours are CSS custom properties. The default values are the dark set. A
  `@media (prefers-color-scheme: light)` block replaces them with the light set. If the computer reports
  nothing, the dark set applies (spec §7). One accent colour is used for the action buttons: `#7c9cff` on
  dark, `#3b5bdb` on light. The focus ring is `#ffd166` on dark and `#b45309` on light. Text uses a system
  font stack (FR-8). Body text is 16 px or more (NFR-2). Since spec 006, colours, font and button look
  follow spec 006's plan (the Inter font served from the site; aurora colours).
- **Layout (FR-1, NFR-3):** a two-column grid, input left and output right, from 62 rem wide (about 992 px,
  so 1280 px is side by side). Below that the columns stack, input first. The content is capped at 80 rem,
  so a 1920 px window shows centred columns rather than stretched ones. Since spec 007, the cap is gone: the
  panels use the full width below a toolbar and fill the window (spec 007 plan).
- **One output panel (FR-2):** the page has one output panel. Every action clears it and writes its own
  result into it: the validator's answer, the formatted text, the minified text or the tree. Nothing from
  an earlier action is kept on screen.
- **Actions (FR-3):** the input area holds the text box, the file picker, and a row of four buttons: Check
  JSON, Format JSON (with its indent choice next to it), Minify JSON and Show tree. Each button runs only
  its own action.
- **Opening a file (spec 001 amended, FR-10):** picking a file only loads it. The check runs when the user
  presses Check JSON. The page's existing file size limit (100 MB) still refuses the file before reading it.
- **Show tree (FR-4):** the button re-validates the text or file it is given, using the same validator call
  as Check JSON. A tree is drawn only if that answer is valid and the input is 5 MB or less. Otherwise the
  validator's message, or the "not shown for input over 5 MB" note, goes into the output panel. Re-validating
  on press, rather than trusting the last check, means a tree never draws for input that changed after its
  check. The cost is one extra validation (about 60 ms for 5 MB, measured in spec 004).
- **Light/dark switch (FR-12, FR-5):** a two-state control labelled Light and Dark, near the top of the page. It sets a class on the root element, `light` or `dark`. The CSS checks that class first, so a choice overrides `prefers-color-scheme`. No class means the computer's setting applies. The choice is saved in `localStorage` under one key, holding only `light` or `dark`. The input is never saved (FR-9). If storage is unavailable (private mode, blocked), the switch still works for the session and nothing is shown to the user.
- **Wording (FR-6):** the existing message strings are reused as they are. The only new text is the button
  label Show tree and the tree note, which already exists in spec 004.

## 2. Affected modules and files
All files are in the `pages` role folder (`src/pages`). No `core`, `wiring` or `connectors` code changes.

- `src/pages/index.html` — role pages. Rebuilt structure: a header, then one `main` grid with the input section
  (textarea, file picker, action row with the indent choice) and one output section (`#output-panel`). The
  Result, Format, Minify and Tree sections are removed; their parts move into the one output panel.
- `src/pages/style.css` — role pages. Replaced: custom properties with the dark default and the light media
  block, the grid, the button and focus styles, the output panel, and the existing tree rules kept. Only
  system fonts are named (FR-8). No `@import` or `url()` to anything outside the site. Spec 006 later split
  this file into `theme.css`, `style.css` and `motion.css`.
- `src/pages/main.js` — role pages. Changes: one `show`/`showOutput` target (the output panel) instead of
  four; the file picker no longer checks; Show tree is a new click handler (FR-3, FR-4) that calls
  `validate` and then `tree_json`; the existing `showOutput`, `runOnInput`, `downloadName` and size formatting are reused.
- `src/pages/tree.js` — role pages. Unchanged drawing and keyboard code. Only its container changes: the
  list is placed inside the output panel. Its focus style comes from the shared focus rule.
- `tests/browser/*.spec.ts` — browser tests of specs 001 to 004 (AC-11). Locators change from the old section
  ids to the output panel and the new button names. Test behaviour does not change except where spec 001 or
  004 changed. New file `tests/browser/look.spec.ts` for the layout, contrast, focus, tap-size and
  screenshot checks (see §6).
- `README.md` — how to use the page with the new buttons; the Show tree behaviour.
- `ARCHITECTURE.md` — the page layout section (confirmed with `groundwork.py confirm ARCHITECTURE.md`).

## 3. Data model and migrations
None. The page keeps nothing between visits.

## 4. Interfaces and contracts
No change to the WebAssembly interface: `validate(bytes)`, `format_json(bytes, indent)`, `minify_json(bytes)`,
`tree_json(bytes, parent?)` keep their current shapes. No CONTRACTS/ entry (one repo).

Page element ids after the change (the browser tests use these):

| Id | Role |
| --- | --- |
| `input-text` | the text box |
| `file-input` | the file picker |
| `check-button`, `format-button`, `minify-button`, `tree-button` | the four action buttons |
| `indent-choice` (radios `indent`) | the indent choice, next to Format JSON |
| `output-panel` | the one output panel (`aria-live="polite"`) |
| `result` | the one message line in the panel (`aria-live="polite"`) |
| `output-area`, `output-text`, `output-note`, `download-link` | the formatted or minified text, its note and its download |
| `tree-view` | the tree list (`role="tree"`), inside the panel |

The old ids (`result`, `format-result`, `minify-result`, `tree-result`, `minify-output-*`) are removed.

## 5. Failure modes and edge cases
- The checker fails to start: the output panel shows the existing "could not start" message (spec §7, FR-2).
- Opened file over 100 MB: refused before it is read; the output panel shows the existing message on Check JSON (spec §7).
- Show tree on invalid, empty or over-5 MB input: the validator's message or the over-5 MB note goes into the
  output panel; no tree is drawn (FR-4).
- Show tree before any check: it still validates the input, so the outcome is the same as after a check (FR-4).
- Dark or light setting not reported: the default dark set applies (FR-5, spec §7).
- A button label or message that would be wider than its box: the text wraps; nothing is cut (spec §7, NFR-3).
- Several actions in a row: each one clears the output panel first (FR-2), so an old download link is revoked
  as it is replaced (existing `clearOutput`).

## 6. Test strategy
Playwright, in the existing `tests/browser` setup (one run against `serve.mjs`, Chromium, plus the other
browsers Hemanth checks by hand).

- **Behaviour (automated):** the browser tests of specs 001 to 004 keep their checks; their locators move to
  the new ids in §4 (AC-11). Show tree gets new tests: a valid input draws a closed top row, an invalid input
  shows the validator's message and no tree, and the tree is not drawn until the button is pressed (AC-4, AC-5).
- **Layout (automated, `look.spec.ts`):** at 1280 px the input and the output panel have the same top and sit
  side by side (AC-1). At 390 px the output panel's top is below the input's bottom and the page's
  `scrollWidth` equals its `clientWidth` (AC-2, NFR-3). The same no-sideways-scroll check runs at 1920 px.
- **Settings (automated):** `page.emulateMedia({ colorScheme })` runs the page in dark and in light. The test
  reads the computed background and text colours and checks the layout is the same in both (AC-6, FR-5).
- **Contrast (automated):** for each text and control pair in the colours of §1, the test computes the WCAG
  contrast ratio from the computed colours. It fails below 4.5:1 for body text and below 3:1 for controls and
  focus markers (AC-10, NFR-1).
- **Focus (automated):** Tab reaches every control; the focused control has a visible outline with a
  contrast of at least 3:1 against its surroundings, in both settings (AC-8, FR-7).
- **Size (automated):** body text computed size is 16 px or more; each button's box is 44 px or more high, at
  390 px and 1280 px (NFR-2).
- **Privacy (automated, existing `privacy.spec.ts`):** no request carries the input, and nothing is stored (AC-9).
- **Look (by hand):** screenshots at 390, 1280 and 1920 px in light and dark. Taken by `look.spec.ts` into
  `test-results/look/`, which Playwright already leaves out of git. Reviewed by Hemanth against the checklist
  in §8. A person judges the look; no test can.

## 7. Rollout and rollback
- Rollout: a normal push to `main`. The GitHub Pages workflow publishes `src/pages` after the tests pass.
  Nothing is stored, so there is nothing to migrate.
- Rollback: revert the commit. The old page returns; spec 004's tree then appears after a check again.

## 8. Review checklist for the screenshots (by hand)
- Light and dark each look like one design: same spacing, same buttons, same tree.
- Input is on the left at 1280 and 1920 px, and above the output at 390 px.
- Each button shows its name exactly as in FR-6; nothing new was named except Show tree.
- The indent choice sits next to Format JSON and reads as part of it.
- The focus ring is clearly visible on every control in both settings.
- No text is cut off or overlaps at 390 px.
- The output panel shows one result at a time.
- Nothing decorative moves; no animation.
