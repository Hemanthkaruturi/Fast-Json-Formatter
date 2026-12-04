# Changes

> Append-only. One row per change made to this feature after it was built: who asked, who made it, what changed,
> when, and the document it belongs to. Read this file, the RFC and the spec before changing the feature's code.
> Behaviour changes also amend the spec (`## Changes`) and need re-approval. Add rows with `groundwork.py change`.

| When | Requested by | Implemented by | What changed | Files | Ref |
|---|---|---|---|---|---|
| 2026-12-04 09:50 | Hemanth Karuturi | karuturihemanth@gmail.com (via claude-code) | Material 3 theme: Roboto, Google blue tokens, filled/tonal/outlined buttons with icons, segmented buttons, state layers, elevation, ripple, snackbar; file button moved to the input panel; glow and floating removed | `src/pages/theme.css`, `src/pages/style.css`, `src/pages/layout.css`, `src/pages/tree.css`, `src/pages/motion.css`, `src/pages/index.html`, `src/pages/feedback.js`, `src/pages/fonts`, `package.json`, `tests/browser` | RFC-0008 · 008-material-theme |
| 2026-12-04 09:59 | Hemanth Karuturi | karuturihemanth@gmail.com (via claude-code) | Cards and toolbar edged by shadow only (no border); current-action mark is one 2 px ring (manual-test finding) | `src/pages/style.css`, `src/pages/layout.css`, `tests/browser/material.spec.ts`, `ARCHITECTURE.md` | RFC-0008 · 008-material-theme |
