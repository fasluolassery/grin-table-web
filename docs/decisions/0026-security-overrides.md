---
status: Accepted
date: 2026-12-07
deciders: fasluolassery
requirements: []
issue: "#20"
---

# ADR-0026: Fix security alerts, using pnpm overrides for nested packages

## Context and problem

Turning on Dependabot alerts (ADR-0024) showed 14 open vulnerabilities, all with patched versions:

| Package | Worst severity | How it gets in | Runs in production? |
|---|---|---|---|
| vitest, @vitest/mocker | critical | our dev dependency | No (tests only) |
| sharp | high | our dependency | Yes (image processing) |
| mongoose | high | inside `@payloadcms/db-mongodb` | Yes (the database driver) |
| dompurify | high | inside Payload's admin UI (Monaco editor) | Yes (admin) |
| happy-dom | high | inside vitest, and `@lexical/headless` (Payload's rich text) | Installed, but Payload never imports the module that uses it |

sharp and vitest are ours, so a version bump fixes them. The other three sit inside packages we don't control, and Payload 3.94.2 (the latest) still pins the vulnerable ranges.

## Options considered

1. **pnpm `overrides`**: force patched versions of the nested packages
2. Wait for Payload and Vitest to release updated versions

## Decision

Chosen option: **overrides**, approved by the owner (7 Dec 2026).

- Bumped: `sharp` 0.35.6, `vitest` 4.1.12 (brings `@vitest/mocker` 4.1.12)
- Overrides in `package.json` → `pnpm.overrides`:
  - `mongoose` `^8.24.12` (same major as Payload uses)
  - `dompurify` `^3.5.1` (same major)
  - `happy-dom` `^21.0.4` (**one major above** what `@lexical/headless` declares, `^20.9.0`)

Checked: `pnpm audit` reports no known vulnerabilities; lint, typecheck, 25 tests and the build pass; `@lexical/headless/dom` (the only happy-dom user) was smoke-tested on happy-dom 21.

## Consequences

- Good: no known vulnerabilities in what we ship.
- Cost: an override can hide a real incompatibility, and it stays until someone removes it.
- Follow-up: **remove each override** once Payload (or Vitest) ships the patched version itself. Check when Dependabot proposes a Payload update.

## Revisit when

Any Payload or Vitest update: drop the overrides that are no longer needed.
