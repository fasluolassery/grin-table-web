---
status: Accepted
date: 2026-12-07
deciders: fasluolassery
requirements: []
---

# ADR-0010: MongoDB as the database

## Context and problem

Payload needs a database adapter.

## Options considered

1. Postgres (`@payloadcms/db-postgres`): relational, schema migrations; free hosted options (Neon, Supabase)
2. **MongoDB** (`@payloadcms/db-mongodb`): Payload's original adapter; document model, no SQL migrations

## Decision

Chosen option: **MongoDB**.

## Consequences

- Good: no SQL migration files while the content model is still parked (ADR-0007); the schema can change freely.
- Cost: data-shape changes are not versioned by migrations, so they need care (and their own notes) once real content exists.
- Follow-up: where MongoDB is hosted (for example MongoDB Atlas) is part of ADR-0011. Locally, a Docker container or Atlas is fine.
