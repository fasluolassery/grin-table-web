---
status: Accepted
date: 2026-12-07
deciders: fasluolassery
requirements: []
---

# ADR-0001: Record every decision as a MADR file

## Context and problem

The project owner wants control over every decision on the CMS, small ones included, and wants each one recorded so that any line of code can be traced back to why it exists.

## Options considered

1. **MADR**: one Markdown file per decision in `docs/decisions/` (Context, Options, Decision, Consequences)
2. **One running `DECISIONS.md` log**

## Decision

Chosen option: **MADR**, one file per decision, numbered `NNNN-kebab-title.md`, using `0000-template.md`.

Process:
- Every choice is decided by the project owner. Anyone (human or AI assistant) may only *propose*, with status `Proposed`.
- A decision is acted on only once its status is `Accepted`.
- Accepted records are not rewritten. A changed mind gets a new ADR, and the old one becomes `Superseded by ADR-NNNN`.
- `Parked` records name the trigger that reopens them.
- Each ADR lists the `REQ-*` ids it serves, so `docs/traceability.md` can link requirement → decision → issue → PR → test.

## Consequences

- Good: every choice has a written why, and nothing is decided silently.
- Cost: small overhead per decision. Batch related small choices into one ADR where sensible.
