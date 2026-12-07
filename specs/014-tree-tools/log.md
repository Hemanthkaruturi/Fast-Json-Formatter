# Log

> Append-only. Where work stopped, decisions taken on the way, what to do next.

- 2026-12-07 15:34 (karuturihemanth@gmail.com): 014: T001-T003 done (core + wasm exports pass; 19 browser tests written, failing first). Building T004 found search focus clash; user chose: match = active row, focus stays in search box. RFC-0010 row 17 + spec FR-7/AC-4 amended, E9 eval updated; waiting re-approval of both. Then: update E9/E10 tests to active row (tabindex 0), E16 path check by clicking a row; build tree.js hooks + tree-tools.js (T004-T006).
- 2026-12-07 16:11 (karuturihemanth@gmail.com): 014: all build tasks T001-T009 done, verify passes (all suites). Speed: count 0.15-0.31 s, Expand all 0.41-0.48 s; reaching a match in a 76k list ~4 s (as by hand). User chose: NFR-1 covers the count only; RFC-0010 row 18 + spec NFR-1/AC-15 + E20 amended; waiting re-approval of RFC-0010 and spec 014. Then plan-sync, Hemanth runs manual test (spec §8) + E20 on reference machine (T902), run evals, record implemented, handover.
