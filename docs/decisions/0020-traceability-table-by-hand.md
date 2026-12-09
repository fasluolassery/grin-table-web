---
status: Superseded by ADR-0048
date: 2026-12-07
deciders: fasluolassery
requirements: []
issue: "#7"
---

# ADR-0020: The traceability table is kept by hand; automation is parked

> **Superseded by [ADR-0048](0048-traceability-check.md)** (9 Dec 2026): automation is now built.

## Context and problem

`docs/traceability.md` links each requirement to its ADRs, issue, PR and test. Kept by hand, it can drift. A CI script could generate it from requirements, ADR front matter, issues, PRs and test names, and fail PRs that break the chain.

## Options considered

1. **Keep it by hand** and update it in every PR (PR template checklist)
2. Generate it in CI and fail PRs on gaps (about half a day to build; stricter PRs)

## Decision

**Keep it by hand.** Automation is parked: the project is small (13 requirements, one decider), and the chain already lives in the sources themselves. Test names start with their REQ id, ADRs list their REQs, issue forms ask for REQ and ADR ids, and PRs say `Closes #N`. `grep REQ-NNN` finds the full chain even if the table drifts.

## Consequences

- Good: no extra tooling or PR friction now.
- Cost: the table can drift if a PR forgets to update it; review catches it.

## Revisit when

Any of: more than about 30 requirements; a second regular contributor opening PRs here (for example the UI owner); the client or an auditor needs formal proof of coverage.
