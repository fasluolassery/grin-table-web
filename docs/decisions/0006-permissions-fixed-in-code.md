---
status: Accepted
date: 2026-12-07
deciders: fasluolassery
requirements: [REQ-004]
---

# ADR-0006: Permissions are fixed in code, in one file

## Context and problem

Should admins be able to change what each role may do from inside the CMS ("dynamic" roles), or should permissions be defined in code?

## Options considered

1. **Fixed in code**: access rules in one file; a change is a reviewed PR
2. Dynamic: a Roles collection where admins tick permissions in the admin UI

## Decision

Chosen option: **fixed in code, for now**. All access rules live in one module (planned: `src/access/`), and collections import from it, never define rules inline.

## Consequences

- Good: every permission change is a PR, so it is reviewed, logged in git and traceable to an ADR. This matches ADR-0001.
- Good: Payload supports this out of the box; easy to test.
- Cost: the client cannot change permissions themselves.

## Revisit when

The client needs to adjust permissions without a developer. Then a dynamic layer can be built on top of the single access module, with its own ADR.
