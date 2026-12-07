---
status: Accepted
date: 2026-12-07
deciders: fasluolassery
requirements: []
---

# ADR-0009: Every change goes through a branch and a PR, squash-merged

## Context and problem

How do changes get into `main`?

## Options considered

1. **Branch + PR + squash merge**: one commit per issue on `main`
2. Commit straight to `main`

## Decision

Chosen option: **branch + PR + squash merge**.

- The repo allows **squash merges only**, and deletes branches after merge.
- The PR title must be a valid Conventional Commit (ADR-0008), because it becomes the commit on `main`.
- The PR body links its issue (`Closes #N`) and the REQ/ADR ids it serves.
- The bootstrap commit that created the repo is the only direct commit to `main`.

## Consequences

- Good: `main` reads as one commit per issue; every commit links to a PR with CI results.
- **Limit:** GitHub enforces branch protection on **private** repos only on a paid plan (Pro or above). On the free plan, CI runs on every PR, but nothing technically blocks a direct push to `main`. Until then this rule relies on discipline.

## Revisit when

The account or organisation moves to a paid plan: turn on a ruleset for `main` (require PR + passing checks).
