# Fast JSON Formatter

A fast JSON checker for the browser. Paste JSON or open a file, and see at once whether it is valid.
If it is not, you see the line, the column and a short message for the first problem.

Your JSON never leaves your device. The check runs in your browser, using WebAssembly built from Rust.

## Features

- **Valid or not:** shows "Valid", the file size and the number of top-level items.
- **Clear errors:** shows the line, column and a short message for the first problem.
- **Repeated keys:** warns when a key appears twice in the same object. The JSON is still valid.
- **Large files:** handles files up to 100 MB. Larger files are refused and not read.
- **Keyboard and contrast:** every control works with the keyboard, and the text meets WCAG AA contrast.

## Use it

Open the page and either paste JSON into the box and press **Check JSON**, or choose a file.

Not deployed yet. Until GitHub Pages is on, run it locally (see below).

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
- `specs/001-json-validator/` — the spec, plan, tasks and test cases for the validator

## Limits (version 1)

- Only the first syntax error is reported.
- Files over 100 MB are refused.
- Formatting, minifying and a tree view are planned for later.

## License

MIT. See [LICENSE](LICENSE).
