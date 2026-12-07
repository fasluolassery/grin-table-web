---
status: Accepted
date: 2026-12-07
deciders: fasluolassery
requirements: [REQ-002, REQ-003]
---

# ADR-0005: Two roles to start: admin and editor

## Context and problem

Two groups will use the admin: our team and the client's staff. A separate "editor" role may be needed.

## Options considered

1. **Two roles**: admin + editor
2. Three roles: admin, editor, contributor (drafts need approval)
3. Admin only; decide later

## Decision

Chosen option: **two roles**.

- **admin** (our team): everything, including users and settings.
- **editor** (client staff): create, edit and publish content; no user management or settings.

More roles are added only when a real need appears, through a new ADR.

## Consequences

- Good: simple, easy to test and explain to the client.
- Follow-up: a draft/approval workflow would need a new role (option 2) and a new ADR.
