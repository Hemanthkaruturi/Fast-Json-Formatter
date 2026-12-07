---
id: 010-app-name
rfc: RFC-0011
title: App Name
status: approved
created: 2026-12-07
author: karuturihemanth@gmail.com
requested_by: Hemanth Karuturi
owner: karuturihemanth@gmail.com
implemented_by: [karuturihemanth@gmail.com]
support: [Hemanth Karuturi]
extends: [007-workspace-layout]
depends_on: []
builds_against: []
amends: []
approved_by: [karuturihemanth@gmail.com]
---

# Spec: App Name

## 1. Problem
The page calls itself "JSON validator" though it does much more (RFC-0011 §2). This feature changes the shown name.

## 2. Users and context
Anyone who opens the page; the name is the first thing they read in the tab and the title bar (spec 007 FR-1).

## 3. User stories
- **US-1**: As a visitor, I want the app's name to cover all its tools so that I know it formats, minifies and shows JSON, not only checks it.

## 4. Functional requirements
- **FR-1**: The browser tab title MUST read "JSON Studio".
- **FR-2**: The page header (the main heading in the title bar) MUST read "JSON Studio", with the app logo (spec 013 FR-15) as it.
- **FR-3**: The intro line, the toolbar, the panels and every other text on the page MUST NOT change.
- **FR-4**: README.md and PROJECT.md MUST name the product "JSON Studio".

## 5. Non-functional requirements
- **NFR-1**: The title bar MUST still meet spec 007 FR-1 (at most 72 pixels high at 1280 pixels wide and wider).

## 6. Acceptance criteria
- **AC-1**: Given the page is open, when the user looks at the browser tab, then it reads "JSON Studio". (covers FR-1)
- **AC-2**: Given the page is open, then the main heading is named "JSON Studio" and shows the app logo, and no text "JSON validator" appears on the page. (covers FR-2)
- **AC-3**: Given the page is open, then the intro line still reads "Check, format, minify and browse JSON here. Your text stays on this device." and the toolbar and panels are as before. (covers FR-3)
- **AC-4**: Given README.md and PROJECT.md, when read, then the product is called "JSON Studio". (covers FR-4)
- **AC-5**: Given a 1280 × 800 window, then the title bar is at most 72 pixels high. (covers NFR-1)

## 7. Failure behaviour
Text only; nothing can fail at run time. If the old name still shows, the browser is showing a cached copy; a reload shows the new one.

## 8. Manual test
1. Build the WebAssembly and run `node tests/browser/serve.mjs`; open http://localhost:4173.
2. Expect the browser tab to read "JSON Studio".
3. Expect the title bar to show the JSON Studio logo, with the same intro line beneath.
4. Paste `{"a":1}` and press Format JSON. Expect it to work as before.
5. Open README.md and PROJECT.md. Expect "JSON Studio" as the product name.

## 9. Out of scope
As RFC-0011 §9.

## Changes
- 2026-12-07: Amended by 013-quiet-pro-look (FR-15): the user's icon set replaces the braces icon; the heading shows the logo (icon and wordmark) named "JSON Studio". FR-2, FR-3 (no longer keeps the icon), AC-2 and manual step 3 updated. Re-approval needed.
