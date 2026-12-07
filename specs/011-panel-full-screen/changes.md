# Changes

> Append-only. One row per change made to this feature after it was built: who asked, who made it, what changed,
> when, and the document it belongs to. Read this file, the RFC and the spec before changing the feature's code.
> Behaviour changes also amend the spec (`## Changes`) and need re-approval. Add rows with `groundwork.py change`.

| When | Requested by | Implemented by | What changed | Files | Ref |
|---|---|---|---|---|---|
| 2026-12-07 11:54 | Hemanth Karuturi | karuturihemanth@gmail.com (via claude-code) | Added input line numbers (no wrap; wraps while a line is over 1 MB) and full screen for the Input and Result panels; added their browser tests; Tab-order tests now include the new button | `src/pages/index.html`, `src/pages/main.js`, `src/pages/line-numbers.js`, `src/pages/full-screen.js`, `src/pages/layout.css`, `src/pages/style.css`, `tests/browser/line-numbers.spec.ts`, `tests/browser/full-screen.spec.ts`, `tests/browser/look.spec.ts`, `tests/browser/a11y.spec.ts`, `CODEMAP.md`, `ARCHITECTURE.md` | RFC-0012 · 011-panel-full-screen |
| 2026-12-07 12:57 | Hemanth Karuturi | karuturihemanth@gmail.com (via claude-code) | Fix: reopening a panel during its shrink-back no longer leaves it short of full screen (bug 002) | `src/pages/full-screen.js`, `tests/browser/full-screen.spec.ts`, `bugs/002-full-screen-reopen.md` | 011-panel-full-screen |
