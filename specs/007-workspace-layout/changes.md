# Changes

> Append-only. One row per change made to this feature after it was built: who asked, who made it, what changed,
> when, and the document it belongs to. Read this file, the RFC and the spec before changing the feature's code.
> Behaviour changes also amend the spec (`## Changes`) and need re-approval. Add rows with `groundwork.py change`.

| When | Requested by | Implemented by | What changed | Files | Ref |
|---|---|---|---|---|---|
| 2026-12-04 09:20 | Hemanth Karuturi | karuturihemanth@gmail.com (via claude-code) | Full-window workspace: title bar, one toolbar, panels fill the window and scroll inside; busy and current marks, result heading names the action, press ripple; tree arrows, guide lines and type colours | `src/pages/index.html`, `src/pages/layout.css`, `src/pages/tree.css`, `src/pages/style.css`, `src/pages/theme.css`, `src/pages/motion.css`, `src/pages/feedback.js`, `src/pages/main.js`, `src/pages/tree.js`, `tests/browser/workspace.spec.ts`, `tests/browser/look.spec.ts`, `tests/browser/a11y.spec.ts`, `tests/browser/tree.spec.ts`, `tests/browser/aurora.spec.ts`, `README.md`, `ARCHITECTURE.md`, `CODEMAP.md` | RFC-0007 · 007-workspace-layout |
