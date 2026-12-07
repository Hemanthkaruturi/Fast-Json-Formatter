# Decisions — jsonformatter

An RFC records a **decision**, not status or progress. Once built, the outcome is kept as an
ADR (`ADR-NNNN-slug.md`). Numbers never change or get reused.

| ID | Title | State | Notes |
| --- | --- | --- | --- |
| RFC-0001 | JSON validator | approved, built | Built as proposed. Deployment check (001 task T903) still open |
| RFC-0002 | JSON formatter (pretty-print) | approved, implemented | Built with one change: the speed target is 2 seconds, see ADR-0001 |
| ADR-0001 | Formatter speed target changed from 1 to 2 seconds | accepted | Departs from RFC-0002 §2 |
| RFC-0003 | JSON minify (remove whitespace) | approved | Approved by Hemanth Karuturi. Spec is 003-minify-json |
| RFC-0004 | JSON tree view | approved, built | Read-only, starts closed, 5 MB, 2 seconds. Spec is 004-tree-view |
| RFC-0005 | Modern page layout and look | approved | Amends the tree view (004): the tree now needs its own button. Spec is 005-ui-redesign |
| RFC-0006 | Aurora glass look with calm motion | approved, implemented | Replaces the look from RFC-0005; layout, wording and behaviour unchanged |
| RFC-0007 | Full-window workspace, toolbar, press feedback and tree look | approved, implemented | Amends 005 (layout, heading wording) and 006 (ripple). Tree tools come in a later RFC |
| RFC-0008 | Material 3 theme with reactive elements | approved, implemented | Replaces the aurora look (RFC-0006); file button moves into the input panel |
| RFC-0009 | Graph view of JSON | approved, implemented | Tree / Graph switch in the Show tree result; first 20 children per box, then "+ N more" |
| RFC-0010 | Tree tools: expand/collapse all, search, path | approved, built | Implemented as amended during the build (spec 014, hand-tested 2026-12-07): copy confirmed on the button; first 5,000 rows on Expand all; match is the active row; 0.5 s target covers the count; amends 013 |
| RFC-0011 | Rename the app to JSON Studio | approved, implemented | GitHub issue #2. Tab, header, README, PROJECT.md; extends 007 |
| RFC-0012 | Full screen for Input and Result panels; input line numbers | approved, implemented | GitHub issue #1. Fills window below toolbar, Esc closes; no wrap in input; extends 007 |
| RFC-0013 | Compact layout: one top bar, smaller controls, thinner panels | approved, built | Mouse controls ~34 px, touch keeps 44 px; code text unchanged; amends 007, 008 |
| RFC-0014 | Quiet pro look: one accent, flat panels, one-bar full screen, status bar, app icons | approved, built | Implemented as proposed (spec 013, hand-tested 2026-12-07); amends 007, 008, 009, 010, 011, 012 |
