# Changes

> Append-only. One row per change made to this feature after it was built: who asked, who made it, what changed,
> when, and the document it belongs to. Read this file, the RFC and the spec before changing the feature's code.
> Behaviour changes also amend the spec (`## Changes`) and need re-approval. Add rows with `groundwork.py change`.

| When | Requested by | Implemented by | What changed | Files | Ref |
|---|---|---|---|---|---|
| 2026-12-07 13:37 | Hemanth Karuturi | karuturihemanth@gmail.com (via claude-code) | Wrapped-line row count rounds to the nearest row instead of up; wider panels from the compact layout exposed a one-row offset of line numbers on inputs with a line over 1 MB | `src/pages/line-numbers.js` | 011-panel-full-screen |
| 2026-12-07 13:37 | Hemanth Karuturi | karuturihemanth@gmail.com (via claude-code) | Tests updated for the compact layout: 44-pixel checks run on touch, panels reach the footer, name leads the toolbar, 16 px mouse icons | `tests/browser/workspace.spec.ts`, `tests/browser/material.spec.ts`, `tests/browser/look.spec.ts`, `tests/browser/aurora.spec.ts`, `tests/browser/full-screen.spec.ts`, `tests/browser/name.spec.ts` | 012-compact-layout |
