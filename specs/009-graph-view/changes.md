# Changes

> Append-only. One row per change made to this feature after it was built: who asked, who made it, what changed,
> when, and the document it belongs to. Read this file, the RFC and the spec before changing the feature's code.
> Behaviour changes also amend the spec (`## Changes`) and need re-approval. Add rows with `groundwork.py change`.

| When | Requested by | Implemented by | What changed | Files | Ref |
|---|---|---|---|---|---|
| 2026-12-04 10:20 | Hemanth Karuturi | karuturihemanth@gmail.com (via claude-code) | Graph view: batch children ask in core and wasm (tree_parts, tree_children_json); Tree/Graph switch; graph boxes, lines, 20-per-box paging, 100-box first draw, pan/zoom/Fit, keyboard; shared tree value helpers; shared contrast test helper | `src/core/tree.rs`, `src/core/lib.rs`, `src/core/tests_tree.rs`, `src/wiring/lib.rs`, `src/pages/graph.js`, `src/pages/graph-view.js`, `src/pages/graph.css`, `src/pages/index.html`, `src/pages/main.js`, `src/pages/tree.js`, `src/pages/tree.css`, `src/pages/theme.css`, `tests/browser/graph.spec.ts`, `tests/browser/contrast.ts`, `tests/browser/material.spec.ts`, `tests/browser/aurora.spec.ts`, `README.md`, `ARCHITECTURE.md`, `CODEMAP.md` | 009-graph-view |
| 2026-12-04 10:20 | Hemanth Karuturi | karuturihemanth@gmail.com (via claude-code) | Phone: input panel header wraps so the file button is never cut at 390 px (found in spec 009 screenshots) | `src/pages/layout.css` | 008-material-theme |
| 2026-12-04 10:52 | Hemanth Karuturi | karuturihemanth@gmail.com (via claude-code) | Added a favicon and a braces icon before the page title (index.html, layout.css); no behaviour change | `src/pages/index.html,src/pages/layout.css` | RFC-0009 · 009-graph-view |
