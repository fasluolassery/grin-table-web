---
status: Accepted
date: 2026-12-07
deciders: fasluolassery
requirements: []
issue: "#7"
---

# ADR-0023: Hosting is the last step, with no staging environment

## Context and problem

A staging deploy was proposed, so client staff could try the admin before the website exists.

## Options considered

1. A staging deploy now, production later
2. **No staging**; hosting is done once, as the final step

## Decision

Chosen option: **no staging; hosting comes last.** ADR-0011 (hosting, DB hosting, media storage) stays parked until then, and there will be one production environment.

## Consequences

- Good: no hosting cost or setup before the site exists.
- Cost: nobody outside a developer's machine can try the admin until launch; CD (deploy on merge) is built then.
