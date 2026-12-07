---
status: Parked
date: 2026-12-07
deciders: fasluolassery
requirements: []
issue: "#7"
---

# ADR-0021: Email and password reset are parked

## Context and problem

Payload has no email adapter yet, so password-reset mails only go to the server console. An editor who forgets their password needs an admin to set a new one.

## Decision

**Parked.** No email provider for now.

## Consequences

- Cost: admins reset passwords by hand (allowed by ADR-0019: admins manage users).

## Revisit when

Real client editors are about to be given accounts.
