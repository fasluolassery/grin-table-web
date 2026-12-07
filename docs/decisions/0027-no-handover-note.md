---
status: Accepted
date: 2026-12-07
deciders: fasluolassery
requirements: []
issue: "#22"
---

# ADR-0027: No design-to-CMS handover note

## Context and problem

A one-page "design to CMS" handover process was proposed, on the assumption that the UI person would also write frontend code here. Two coders would then need an agreed way to turn each design section into CMS fields.

The UI person is most likely **design only**, and the owner writes the code.

## Decision

**No handover note.** When a design section is ready, the owner decides its fields and builds them through the usual process: ADR → REQ → issue → PR → test (ADR-0001). The only handover is the designer sending designs.

## Consequences

- Good: no extra document or approval round.
- Note: this replaces the "handover process" mentioned in ADR-0007's note.

## Revisit when

The UI person starts writing code in this repo (see ADR-0028).
