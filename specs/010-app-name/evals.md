---
id: 010-app-name
spec: spec.md
spec_version: 79e3dba4f201c942ed4fa02a6caad5429b1432b3f541e29c586978a7f523fc6b
status: not-run
created: 2026-12-07
---

# Evaluations: App Name

| ID | Scenario | Input | Expected | Covers | How checked |
| --- | --- | --- | --- | --- | --- |
| E1 | Tab title on load | open `/` | document title is exactly `JSON Studio` | AC-1 | automated: `tests/browser/name.spec.ts` |
| E2 | Heading on load | open `/` | level-1 heading's text is `JSON Studio`; the braces icon is inside the heading before the text | AC-2 | automated: `tests/browser/name.spec.ts`, `smoke.spec.ts` |
| E3 | Old name gone | open `/`, read the whole page text and the title | no `JSON validator` anywhere (any letter case) | AC-2 | automated: `tests/browser/name.spec.ts` |
| E4 | Rest unchanged | open `/` | intro reads `Check, format, minify and browse JSON here. Your text stays on this device.`; toolbar buttons Check JSON, Format JSON, Minify JSON, Show tree present; other browser tests still pass | AC-3 | automated: `name.spec.ts` plus full browser suite |
| E5 | Title bar height | 1280 × 800 window | header at most 72 px high | AC-5 | automated: `tests/browser/workspace.spec.ts` (existing) |
| E6 | Docs name | README.md, PROJECT.md | top heading of each names `JSON Studio` | AC-4 | grep, and spec §8 step 5 |
| E7 | Works as before | spec §8 step 4 | formatted output as before | AC-3 | manual: spec §8 step 4 |
| E8 | No new network request (guardrail: user JSON never leaves the device) | open `/`, paste `{"a":1}`, Format | no request carries input | guardrail: user JSON never leaves the device | automated: existing `tests/browser/privacy.spec.ts` |

## Scenario catalogue (things real users will do that nobody wrote down)
- A user with the old page cached sees the old name until reload (spec §7); nothing breaks.
- A user bookmarks the page: the bookmark shows the new tab title; the address is the same.
- A screen-reader user hears "JSON Studio" as the page's main heading; the icon stays hidden from them.
