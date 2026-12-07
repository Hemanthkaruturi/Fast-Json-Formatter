# JSON Studio

A fast JSON checker for the browser. Paste JSON or open a file, and see at once whether it is valid.
If it is not, you see the line, the column and a short message for the first problem.

Your JSON never leaves your device. The check runs in your browser, using WebAssembly built from Rust.

## Features

- **Valid or not:** shows "Valid", the file size and the number of top-level items.
- **Clear errors:** shows the line, column and a short message for the first problem.
- **Repeated keys:** warns when a key appears twice in the same object. The JSON is still valid.
- **Large files:** handles files up to 100 MB. Larger files are refused and not read.
- **Format:** formats valid JSON with 2 spaces, 4 spaces or a tab. Values, number text and key order are kept. Results up to 5 MB show on the page; every result can be downloaded.
- **Minify:** removes every space, tab and line break outside strings. Values, number text and key order are kept. Results up to 5 MB show on the page; every result can be downloaded.
- **Tree:** shows valid JSON up to 5 MB as a read-only tree. Each object and list opens and closes. Closed rows show their key, type and count. Arrow keys and Enter work the tree. Repeated keys are marked.
- **Layout:** one toolbar holds every action; the button to open a file sits in the input panel, next to its heading. On a wide screen the input and the result sit side by side and fill the window; long results scroll inside the result panel. On a phone they stack, input first. Every result appears in one result panel, and a new action replaces the old result.
- **Feedback:** the button you pressed shows a busy mark while it works, then stays highlighted, and the result heading names it (for example "Result · Show tree"). A short note at the bottom of the screen repeats the result for about 4 seconds (not for a drawn tree).
- **Graph:** after Show tree, switch to Graph to see the same JSON as boxes joined by lines, left to right. Each box lists its first 20 items, with "+ N more" for the rest; the first picture opens two levels, up to 100 boxes. Drag to move, and use +, − and Fit or Ctrl+wheel to zoom.
- **Tree tools:** a bar above the tree. Search keys and values across the whole file (plain text, any case, from 2 characters): it shows "n of m", Enter and Shift+Enter step through matches, and matching text is marked. Expand all opens the first 5,000 rows; Collapse all closes everything. Choose a row to see its path, such as `$.users[3].name`, and copy it.
- **Tree look:** arrows show which rows open, faint lines mark each level, and keys, text, numbers, true/false and null each have their own colour.
- **Light and dark:** the page follows your computer's setting until you choose Light or Dark on the page. It is dark by default.
- **Look:** Google Material style in Google blue, with the Roboto font served from this site. Buttons carry icons, light up on hover and press, and show a ripple where you press. Panels lift a little on hover. If your computer asks for less motion, the ripple stops.
- **Keyboard and contrast:** every control works with the keyboard, and the text meets WCAG AA contrast.

## Use it

Paste JSON into the box, or choose a file. Opening a file only loads it. Then press one of the buttons:

- **Check JSON** shows whether the JSON is valid, or the first problem with its line and column.
- **Format JSON** formats valid JSON. Pick an indent (2 spaces, 4 spaces or Tab) next to the button.
- **Minify JSON** removes the spaces and line breaks from valid JSON.
- **Show tree** browses valid JSON as a tree. The tree is drawn only when you press this button.

Each button works only when you press it. Each result replaces the one before in the result panel.

Live at https://hemanthkaruturi.github.io/Fast-Json-Formatter/. You can also run it locally (see below).

## Run it locally

You need Rust (with `cargo`), Node.js, and a Chromium browser for the tests.

```bash
rustup target add wasm32-unknown-unknown
cargo install wasm-pack
npm install
npx playwright install chromium

wasm-pack build src/wiring --target web --out-dir ../pages/pkg
node tests/browser/serve.mjs
```

Then open http://localhost:4173.

## Test it

```bash
cargo test --workspace
npx playwright test -c tests/browser/playwright.config.ts
```

Speed check for a 100 MB file (run by hand):

```bash
cargo test --release --test perf -- --ignored --nocapture
```

Browser speed check for formatting or minifying a 100 MB file (run by hand, with the page served):

```bash
node tests/perf/browser_format.mjs minify
node tests/perf/browser_format.mjs format
```

Format and lint:

```bash
cargo fmt --all --check
cargo clippy --workspace --all-targets -- -D warnings
npx prettier --check src/pages tests/browser
npx eslint src/pages tests/browser
```

## Project layout

- `src/core/` — the Rust checking logic. No network, no files, no environment access.
- `src/wiring/` — the WebAssembly wrapper that connects the core to the browser.
- `src/pages/` — the web page (HTML, CSS, JavaScript).
- `tests/` — Rust timing test, browser tests, and the sample file `tests/data/sample-10000-records.json` (public domain, CC0).

## Documentation

This project uses GroundWork specs (a spec-first process). The product and design documents are in:

- `PROJECT.md` — what the product is for
- `ARCHITECTURE.md` — how the parts fit together
- `CONSTITUTION.md` — rules that must always hold (for example, no input leaves the device)
- `DECISIONS/` — decisions, including RFC-0001 (the JSON validator)
- `DECISIONS/RFC-0002-format-json.md` — decision for the formatter
- `specs/001-json-validator/` — the spec, plan, tasks and test cases for the validator
- `specs/002-format-json/` — the spec, plan, tasks and test cases for the formatter
- `DECISIONS/RFC-0003-minify-json.md` — decision for minifying
- `specs/003-minify-json/` — the spec, plan, tasks and test cases for minifying
- `DECISIONS/RFC-0004-tree-view.md` — decision for the tree view
- `specs/004-tree-view/` — the spec, plan, tasks and test cases for the tree view
- `DECISIONS/RFC-0005-ui-redesign.md` — decision for the new layout and look
- `specs/005-ui-redesign/` — the spec, plan, tasks and test cases for the new layout and look
- `DECISIONS/RFC-0006-aurora-glass-redesign.md` — decision for the aurora glass look and motion
- `DECISIONS/RFC-0007-workspace-layout.md` — decision for the full-window workspace, toolbar, press feedback and tree look
- `specs/007-workspace-layout/` — the spec, plan, tasks and test cases for the workspace layout
- `specs/006-aurora-glass/` — the spec, plan, tasks and test cases for the aurora glass look (look replaced by spec 008)
- `DECISIONS/RFC-0008-material-theme.md` — decision for the Material theme
- `specs/008-material-theme/` — the spec, plan, tasks and test cases for the Material theme
- `DECISIONS/RFC-0009-graph-view.md` — decision for the graph view
- `specs/009-graph-view/` — the spec, plan, tasks and test cases for the graph view
- `DECISIONS/RFC-0010-tree-tools.md` — decision for the tree tools (search, expand, path)
- `specs/014-tree-tools/` — the spec, plan, tasks and test cases for the tree tools

## Limits (version 1)

- Only the first syntax error is reported.
- Files over 100 MB are refused.
- Formatting or minifying output over 5 MB is download only, not shown on the page.
- The tree is shown for valid input of up to 5 MB only, and only for the rows on screen.
- Expand all opens at most 5,000 rows. Going to a search match inside a list of tens of thousands of items takes a few seconds, as opening that list by hand does.

## License

MIT. See [LICENSE](LICENSE).
