# jsonformatter — Architecture

> High-level technical truth. Names used here are the names used everywhere else — do not
> invent parallel vocabulary. Update in the same change as the thing it describes.

## Overview
A static web page. All JSON work runs in the browser: a Rust core, compiled to WebAssembly,
formats, validates, minifies and builds the tree view. The page hands the user's text to the
WebAssembly module and shows the result. No server receives user JSON.

```
Browser
 ├─ Web page (HTML, CSS, JavaScript)  ── UI, file picker, text area, tree view
 │        │ calls
 │        ▼
 ├─ WebAssembly module (built from Rust) ── format, validate, minify
 │        │ uses
 │        ▼
 └─ Rust core library ── parsing and formatting logic (no browser code)
```

## Components and repositories
| Component | Responsibility | Tech | Owner |
| --- | --- | --- | --- |
| Rust core (`src/core/`) | Parse, validate, format, minify JSON | Rust | Hemanth Karuturi |
| WebAssembly wrapper (`src/wiring/`) | Expose the core to JavaScript | Rust + wasm-bindgen | Hemanth Karuturi |
| Web page (`src/pages/`) | Input, one result panel, file loading, tree and graph views, Material look and motion, light/dark | HTML, CSS, JavaScript | Hemanth Karuturi |

One repository: `jsonformatter`.

## Code layout
Web profile, code root `src/` (GroundWork `layout`). The library layout was the first choice; it was switched to the web
layout during the build, and the code was moved under `src/` (the user chose this). Roles: `src/core/` (pure Rust logic),
`src/wiring/` (wasm entry, the only place that joins core to the browser), `src/pages/` (page and its generated `pkg/`,
git-ignored), `src/components/` (empty for now). Tests live in `tests/` at the root, outside the layout.
The wasm glue in `src/pages/pkg/` makes one same-origin request for its `.wasm` file; the layout check flags it (GW103) as a
page network call. It is generated code, so it is left as a known warning until the check can skip build output.

## Data flow
1. The user pastes text or opens a file (up to 100 MB) in the page. Opening a file does not check it.
2. The user presses Check JSON, Format JSON, Minify JSON or Show tree. The page passes the text to the WebAssembly module.
3. The Rust core validates the text. On error it returns the line and column.
4. On success the core returns formatted, minified or tree data.
5. The page shows the result. Nothing leaves the browser.

Large files: the core must process the input in chunks, not hold extra copies in memory.
Memory: peak memory stays under 500 MB for a 100 MB input (about 5 times the file size). This is a decision by the agent (user said "you decide"); confirm it when the spec is written.

## Page layout (spec 005, RFC-0005)
- Layout (spec 007): a slim title bar, then one toolbar (`role="toolbar"`) with the four actions, the indent choice and the
  light/dark switch; the file picker sits in the input panel's header (spec 008). From 62 rem wide (about 992 px) the input and result panels sit side by side at
  full width and, when the window is at least 700 px high, fill it exactly (`body` is a `100dvh` flex column); long
  results scroll inside the result panel. Shorter windows give panels a 420 px minimum and the page scrolls. Below 62 rem
  the toolbar wraps and the panels stack, input first; the result panel is at most 75% of the window high. The file
  picker's input is visually hidden: its label is the visible pill, and the chosen file's name shows by the Input heading.
- Press feedback (`feedback.js`): every action runs through `runAction`, which sets `aria-busy` and a CSS spinner, waits
  two animation frames so the mark is painted before the blocking wasm call, then marks the button `aria-current` and
  sets the heading to "Result · <button name>", then shows the result's first line in the snackbar (`#snackbar`,
  `aria-hidden`, 4 s; nothing for a drawn tree). Opening a file resets the mark and heading. A `pointerdown` ripple is
  added to every button, segment and the file button unless reduced motion is asked for.
- Tree look (`tree.css`): CSS arrows on rows with `aria-expanded`, guide lines as a repeating gradient sized by `--depth`,
  and one colour per value type; `tree.js` adds `value-<type>` classes (true/false and null are told apart by text, as
  the core calls them all "literal").
- One result panel: every action clears it and writes its own result there. It holds the validator's message, the formatted
  or minified text with its download, or the tree.
- Look (spec 008, replacing spec 006's glass): Material 3 role tokens (`--md-*` in `theme.css`, seed #1A73E8) on plain
  surfaces; cards and the toolbar have no border, only elevation 1 rising to 2 on hover. Text boxes use Material's text-field outline.
- Buttons: all are pills of one height (44 px) with an 18 px inline SVG icon (our own, `aria-hidden`). Check JSON is
  filled, the other actions tonal, the file button outlined. The indent choice and the light/dark switch are segmented
  buttons; the chosen part is filled and shows a check. Hover, focus and press show a state layer (`::before`).
- Styles are split in five files: `theme.css` (colour tokens), `style.css` (surfaces, controls, snackbar), `layout.css` (title bar,
  toolbar, panel sizing), `tree.css` (tree look), `motion.css` (keyframes and transitions). Colours: CSS custom properties; the default set is dark; a `prefers-color-scheme: light`
  block replaces them when the computer reports light, and the user's switch choice overrides both.
- Motion: CSS only, moving `transform`, `opacity` and shadows. Results fade in, the snackbar slides up and presses
  ripple; under `prefers-reduced-motion: reduce` the ripple and slide stop, fades and hover stay. Only the first 50 tree rows animate. `main.js` replays
  the result fade on each new result. Browser tests run with reduced motion by default, since Playwright clicks only
  still elements; `aurora.spec.ts` and `material.spec.ts` turn motion on to test it.
- Line numbers (`line-numbers.js`, spec 011): the input box does not wrap, so a row's number follows from its scroll
  position; only the numbers in view are drawn, in an `aria-hidden` column over the box's left padding. Lines are
  counted with an `indexOf` loop on each input event; drawing waits for the next frame so a big paste does not force
  an early layout. Page code that replaces the text calls `setInputText`. While a line is over 1 MB the box wraps
  (Chrome lays out a multi-MB unwrapped line too slowly), and each line's first row is worked out from its length.
- Full screen (`full-screen.js`, spec 011): a button in each panel head adds `is-full` to the panel and the body; CSS
  pins the toolbar at the window's top and fixes the panel below it. Only the panel's box changes, so content state
  is kept. A 250 ms transform plays from the old box to the new (skipped with reduced motion); Esc closes.
- Graph (`graph.js`, `graph-view.js`, `graph.css`, spec 009): after a tree is drawn, a Tree / Graph switch shows the
  same rows as absolutely placed boxes in one "world" element, with SVG curves for links, moved and scaled by one CSS
  transform (drag, +/−/Fit, Ctrl+wheel, arrow keys). Columns by depth; each box is level with its first open child. A box
  lists 20 children per page; the first picture opens two levels up to 100 boxes. Children are kept in memory until the
  next Show tree; value colours and cutting are shared with `tree.js`.
- Show tree: the page validates the input again, then calls `tree_json` only for valid input of up to 5 MB. Other results
  go to the result panel as the validator's message.
- No outside fonts, icons, styles or scripts. The Roboto font (Latin, variable weight, about 43 KB) is served from
  `src/pages/fonts/` with its licence `OFL.txt`; it was copied from the dev dependency `@fontsource-variable/roboto`. The
  system font is the fallback.

## Tech stack and tools
- Rust (stable toolchain) for the core.
- WebAssembly build of the core with wasm-pack (wasm-bindgen inside).
- Browser tests with Playwright (Node.js).
- Plain HTML, CSS and JavaScript for the page. No framework chosen yet. JavaScript lint and format: ESLint and Prettier.
- No database, no queue, no third-party service.

## Deployment and environments
- Hosting: GitHub Pages (static files only).
- Pipeline (`.github/workflows/pages.yml`, confirmed by the user and live since 2026-12-04): GitHub Actions on every push
  to main runs the Rust tests, builds the WebAssembly module with wasm-pack, runs the browser tests, then publishes
  `src/pages` to GitHub Pages. The quality gates in AGENTS.md run locally, not in this workflow.
- Live site: https://hemanthkaruturi.github.io/Fast-Json-Formatter/ (public).
- Environments: one production site only. No staging copy for now.
- Rollback: redeploy the previous good commit from the Actions run history.

## Boundaries and contracts
- The page calls the WebAssembly module through a small, fixed API: format, validate, minify, tree.
  The API is written down in this file (one repository, so no separate contract file). The validate call takes the
  raw bytes of the input and returns a plain object: `kind` ("valid", "invalid", "empty" or "too_large") and `ok`.
  Valid results carry size, top-level item count and repeated keys; invalid results carry line, column and message.
  `format_json` takes the same bytes and an indent name: "2", "4" or "tab". It first runs the validator's check, then
  rewrites only the whitespace. For valid input it returns `kind` "formatted", `ok` true and `output` (the text as bytes).
  Invalid, empty and too-large input get the same objects as `validate`. The page shows the output in a box only up to
  5 MB; larger output is download only. The download name drops a trailing `.json` and adds `.formatted.json`.
  `minify_json` takes the same bytes and removes every space, tab and line break outside strings (spec 003). It has no
  indent choice. For valid input it returns `kind` "minified", `ok` true and `output`; refusals are the same objects as
  `validate`. The download name drops a trailing `.json` and adds `.min.json`; pasted text is `minified.json`.
  `tree_json` takes the same bytes and an optional `parent` index (spec 004). Without a parent it returns `rows` holding
  the top-level row. With a parent it returns that row's direct children. Each row has `index`, `depth`, `key`, `repeated`,
  `type`, `count`, `text` and `end`. Valid input over 5 MB returns `kind` "tree_not_shown". The page calls it again
  each time the user opens a row, so only the rows on screen are built in JavaScript.
  `tree_children_json` takes the same bytes and a list of row indexes (spec 009) and returns `parts`, the direct
  children of each, from one scan of the input; refusals are the same as `tree_json`. The graph uses it once per level.
- No other component boundary: there is one repository and no server.

## Cross-cutting concerns
- Privacy: user JSON never leaves the device and is never logged or stored.
- Performance: 100 MB checked in under 1 second in the browser (spec 001). 100 MB formatted or minified in under 2 seconds in the browser (spec 002 and spec 003, PROJECT.md). The top row of a 5 MB file appears within 2 seconds in the browser (spec 004).
- Secrets: none. The product needs no keys or accounts.
- Auth and tenancy: not applicable (no accounts).

## Local development
- Test the core and the wrapper: `cargo test --workspace`
- Build the WebAssembly module: `wasm-pack build src/wiring --target web --out-dir ../pages/pkg`
- Serve the page locally: `node tests/browser/serve.mjs`, then open http://localhost:4173
- Browser tests: `npx playwright test -c tests/browser/playwright.config.ts` (starts the server itself)
- Layout and look tests, with screenshots for review at 390, 1280 and 1920 px into `test-results/look/`: `npx playwright test look`
- Motion tests kept from spec 006: `npx playwright test aurora`
- Material look tests, with screenshots into `test-results/material/`: `npx playwright test material`
- Graph tests, with screenshots into `test-results/graph/`: `npx playwright test graph`
- Speed and memory check (run by hand): `cargo test --release --test perf -- --ignored --nocapture`
- Browser speed check (run by hand, with the page served): `node tests/perf/browser_format.mjs [format|minify]`

The core, the wrapper and the browser tests were run in this repo; see the feature's evals.
