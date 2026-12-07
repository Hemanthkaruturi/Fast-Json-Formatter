# JSON Studio — Project

> Business context, not technical detail. Written for a new teammate, a stakeholder, or an
> agent that needs to know *why* this exists. Technical shape lives in ARCHITECTURE.md.
> Never guess a fact here: ask the user.

## What this is
JSON Studio (repository `jsonformatter`) is a fast JSON formatter for the web. Users paste or open JSON and get it formatted, checked and
explored in the browser. The core logic is written in Rust and compiled to WebAssembly, so it
runs on the user's own device.

## Who it is for
Public users who work with JSON and need a fast, private way to read it. The problem today:
existing online formatters are slow on large files and may send the JSON to a server, which is
a problem when the data is private.

## Why now / what success looks like
The formatter handles large files quickly and keeps the user's data on their device.
Target: format a 100 MB file in under 2 seconds, measured in the browser on a laptop. (Changed from 1 second on the user's decision, after measuring on this machine.)

## Scope
**In scope (first version):**
- Format and indent JSON, with adjustable indentation.
- Validate JSON and report errors with the line and column.
- Minify JSON.
- Tree view of the JSON structure (collapsible).
- Files up to 100 MB, handled in the browser.
- All processing on the user's device. JSON is never sent to a server.

**Explicitly out of scope (first version):**
- Files larger than 100 MB in the browser.
- Native desktop app (may be a later feature).
- Accounts, saved documents, sharing links.

## Who works on what
| Person | Role | Owns / ask them about | Contact (email / chat handle) |
| --- | --- | --- | --- |
| Hemanth Karuturi | Owner, requester, implementer | Whole project: scope, product decisions, code | karuturihemanth@gmail.com |

## Stakeholders and decision makers
Hemanth Karuturi decides scope, release and priorities.

## Repositories in this product
- `jsonformatter` — the whole product (Rust core, WebAssembly build, web page). Owner: Hemanth Karuturi.

## Glossary
- **Formatting:** re-writing JSON with consistent indentation and line breaks.
- **Minify:** removing all unnecessary whitespace from JSON.
- **Validation error:** a point where the input stops being valid JSON, reported with line and column.
- **Tree view:** an expandable view of JSON objects and arrays.
- **WebAssembly (WASM):** the compiled form of the Rust core that runs in the browser.
