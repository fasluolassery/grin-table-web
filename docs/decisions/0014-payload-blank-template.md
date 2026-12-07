---
status: Accepted
date: 2026-12-07
deciders: fasluolassery
requirements: [REQ-001, REQ-005]
issue: "#3"
---

# ADR-0014: Start from Payload's blank template

## Options considered

1. **Blank template**: the admin, Users and Media, nothing else
2. Website template: comes with pages, posts, blocks, SEO and a frontend

## Decision

Chosen option: **blank template**. The website template would quietly decide the content model that ADR-0007 parked.

## Consequences

- Good: only what is decided gets built; Users and Media match ADR-0007's exception.
- Cost: pages, blocks and frontend are built by hand later, once decided.
