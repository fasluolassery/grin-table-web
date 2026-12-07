---
status: Accepted
date: 2026-12-07
deciders: fasluolassery
requirements: []
issue: "#3"
---

# ADR-0015: MongoDB in Docker for local development

## Options considered

1. **Local MongoDB in Docker** (`docker-compose.yml`)
2. A free MongoDB Atlas cluster

## Decision

Chosen option: **Docker**. `docker compose up -d` starts MongoDB on `localhost:27017`, with data in a named volume. The connection string lives in `.env` (never committed); `.env.example` documents it.

## Consequences

- Good: offline, free, identical for every developer; no shared dev data to break.
- Cost: needs Docker locally. Production database hosting stays parked (ADR-0011).
