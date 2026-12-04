# jsonformatter — Constitution

> The non-negotiable rules. Every RFC, spec and pull request is checked against this. If a
> change conflicts with it, stop and say so — amend it deliberately instead of working around it.
> Keep it short: a rule that cannot be checked is a wish.

**Version:** 1.0.0 · **Ratified:** 2026-12-04

## Principles
1. Spec before code — no implementation without an approved spec.

## Guardrails (things that must never happen)
- User JSON never leaves the device: no network request carries user input.
- User JSON is never logged or stored: no analytics, no saved history, no console output of input.
- No third-party scripts on the page.

## Quality gates (what "done" means)
- `cargo fmt --check` passes.
- `cargo clippy` passes with no warnings.
- `cargo test` passes.
- Browser tests pass (the page is opened in a real browser and checked).

## Amendments
_None yet._
