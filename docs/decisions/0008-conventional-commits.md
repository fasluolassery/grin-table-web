---
status: Accepted
date: 2026-12-07
deciders: fasluolassery
requirements: []
---

# ADR-0008: Conventional Commits, enforced by commitlint

## Context and problem

Commits must carry trace links and be readable as a changelog.

## Options considered

1. **Conventional Commits**: `type(scope): subject` + `Refs #issue`, checked by commitlint
2. Free-form messages with a `Refs #` line

## Decision

Chosen option: **Conventional Commits**, checked:

- **in CI** on every PR: the PR title (which becomes the squash commit on `main`, see ADR-0009) and every commit in the PR;
- **locally** by a Husky `commit-msg` hook, added once the Payload app creates `package.json`.

Types: `feat`, `fix`, `docs`, `chore`, `refactor`, `test`, `ci`, `build`, `perf`, `style`, `revert`.
Scopes: proposed in `docs/process.md`.

## Consequences

- Good: a machine-readable history; release notes can be generated later.
- Cost: a little friction when writing commit messages; `.gitmessage` gives a template.
