---
id: ADR-0001
title: Formatter speed target changed from 1 to 2 seconds
status: accepted
rfc: RFC-0002
decided_at: 2026-12-04
rationale_source: documented
source: specs/002-format-json/spec.md
recorded_by: karuturihemanth@gmail.com
created: 2026-12-04
supersedes: []
related: []
---

# ADR-0001 — Formatter speed target changed from 1 to 2 seconds

## 1. Context
RFC-0002 set the target: format a 100 MB file in under 1 second in the browser. The built formatter was measured on
the reference machine (AMD Ryzen AI 9 HX 370, WSL2). Three runs took 1.54 s, 1.65 s and 1.61 s. Most of the time is the
copy of the input into and the output out of WebAssembly, and reading the file. It can be cut further only by using
`unsafe` code in the wrapper.

## 2. Decision
The browser target for formatting 100 MB is under 2 seconds (spec 002, NFR-1 and AC-10). The validator's 1 second
target in spec 001 is unchanged. During the build the check and the formatting were merged into one pass, which the
RFC does not record.

## 3. Rationale
**Source:** documented in specs/002-format-json/spec.md (Changes, 2026-12-04) and specs/002-format-json/plan.md (§7).
The user chose 2 seconds after the measurements above. The user also chose to merge the passes.

## 4. Consequences
- Easy: the formatter meets its target on the reference machine, with margin.
- Hard: a 1-second promise for formatting is no longer made. PROJECT.md and ARCHITECTURE.md say 2 seconds.
- Ruled out for now: the `unsafe` copy-saving change, unless the target is tightened again.

## 5. Evidence
- specs/002-format-json/spec.md: NFR-1, AC-10, §8 step 7, Changes entry.
- tests/perf/browser_format.mjs: target constant 2.0 seconds; run on this machine, passes.
- tests/perf/large_input.rs: native check still at 1 second; passes at about 0.30 s.
- PROJECT.md and ARCHITECTURE.md: updated to 2 seconds.

## Changes
_None yet._
