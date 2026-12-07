---
status: Accepted
date: 2026-12-07
deciders: fasluolassery
requirements: []
issue: "#3"
---

# ADR-0016: ESLint, Prettier, strict TypeScript, Husky hooks

## Options considered

1. **ESLint + Prettier + strict TypeScript + Husky**
2. The same without Prettier

## Decision

Chosen option: **all four**.

- **ESLint**: Payload's template config (Next.js rules).
- **Prettier**: formatting; checked in CI with `prettier --check`.
- **TypeScript `strict: true`**; `pnpm typecheck` runs `tsc --noEmit` in CI.
- **Husky** `commit-msg` hook runs commitlint locally (fulfils ADR-0008's local check).

## Consequences

- Good: style is never a review topic; broken commit messages fail before they are made.
- Cost: one-time formatting of the scaffold.
