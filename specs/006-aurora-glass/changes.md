# Changes

> Append-only. One row per change made to this feature after it was built: who asked, who made it, what changed,
> when, and the document it belongs to. Read this file, the RFC and the spec before changing the feature's code.
> Behaviour changes also amend the spec (`## Changes`) and need re-approval. Add rows with `groundwork.py change`.

| When | Requested by | Implemented by | What changed | Files | Ref |
|---|---|---|---|---|---|
| 2026-12-04 08:57 | Hemanth Karuturi | karuturihemanth@gmail.com (via claude-code) | Aurora glass look and calm motion: theme tokens, glass panels, pill buttons, bundled Inter font, CSS motion with reduced-motion handling, result fade replay; browser tests run with reduced motion by default | `src/pages/style.css`, `src/pages/theme.css`, `src/pages/motion.css`, `src/pages/index.html`, `src/pages/main.js`, `src/pages/fonts/InterVariable-latin.woff2`, `src/pages/fonts/OFL.txt`, `package.json`, `package-lock.json`, `tests/browser/aurora.spec.ts`, `tests/browser/look.spec.ts`, `tests/browser/playwright.config.ts`, `README.md`, `ARCHITECTURE.md`, `CODEMAP.md` | RFC-0006 · 006-aurora-glass |
