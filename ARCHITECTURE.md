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
| Web page (`src/pages/`) | Input, one result panel, file loading, tree view, aurora glass look and motion, light/dark | HTML, CSS, JavaScript | Hemanth Karuturi |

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
- Input and result: the input sits on the left and the result panel on the right from 62 rem wide (about 992 px). Below
  that the two stack, input first. The content is capped at 80 rem.
- One result panel: every action clears it and writes its own result there. It holds the validator's message, the formatted
  or minified text with its download, or the tree.
- Look (spec 006): a dark or pale base with a violet and teal glow drawn by `body::before` and `body::after`, and
  frosted-glass panels (`backdrop-filter`, solid colour where blur is not supported).
- Buttons: all are pills of one height (44 px). Check JSON alone has the violet-to-teal gradient. The indent choice and the
  light/dark switch are joined pill controls.
- Styles are split in three files: `theme.css` (colour tokens), `style.css` (layout, glass, controls), `motion.css`
  (keyframes and transitions). Colours: CSS custom properties; the default set is dark; a `prefers-color-scheme: light`
  block replaces them when the computer reports light, and the user's switch choice overrides both.
- Motion: CSS only, moving `transform` and `opacity`. The glow drifts and the panels float; under
  `prefers-reduced-motion: reduce` both stop, fades and hover stay. Only the first 50 tree rows animate. `main.js` replays
  the result fade on each new result. Browser tests run with reduced motion by default, since Playwright clicks only
  still elements; `aurora.spec.ts` turns motion on to test it.
- Show tree: the page validates the input again, then calls `tree_json` only for valid input of up to 5 MB. Other results
  go to the result panel as the validator's message.
- No outside fonts, icons, styles or scripts. The Inter font (Latin, variable weight, about 48 KB) is served from
  `src/pages/fonts/` with its licence `OFL.txt`; it was copied from the dev dependency `@fontsource-variable/inter`. The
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
- Aurora look and motion tests, with screenshots into `test-results/aurora/`: `npx playwright test aurora`
- Speed and memory check (run by hand): `cargo test --release --test perf -- --ignored --nocapture`
- Browser speed check (run by hand, with the page served): `node tests/perf/browser_format.mjs [format|minify]`

The core, the wrapper and the browser tests were run in this repo; see the feature's evals.
