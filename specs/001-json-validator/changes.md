# Changes

> Append-only. One row per change made to this feature after it was built: who asked, who made it, what changed,
> when, and the document it belongs to. Read this file, the RFC and the spec before changing the feature's code.
> Behaviour changes also amend the spec (`## Changes`) and need re-approval. Add rows with `groundwork.py change`.

| When | Requested by | Implemented by | What changed | Files | Ref |
|---|---|---|---|---|---|
| 2026-12-04 | Hemanth Karuturi | karuturihemanth@gmail.com (via claude-code) | Bug 001: opening a JSON file of 5 MB or less now shows its text in the Paste JSON box; larger files leave the box empty and show the file name. Added FR-13, AC-14, AC-15 (spec re-approved), task T020, evals E39 and E40. | `src/pages/main.js`, `tests/browser/file.spec.ts`, `specs/001-json-validator/spec.md`, `specs/001-json-validator/plan.md`, `specs/001-json-validator/tasks.md`, `specs/001-json-validator/evals.md`, `bugs/001-uploaded-file-not-in-input.md` | 001-json-validator |
