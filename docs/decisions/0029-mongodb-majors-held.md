---
status: Accepted
date: 2026-12-07
deciders: fasluolassery
requirements: []
issue: "#22"
---

# ADR-0029: Hold MongoDB major versions until hosting is decided

## Context and problem

Dependabot proposed MongoDB 8 → 9 for the dev database (#15). CI tests against its own Mongo 8 service, so the PR wasn't really tested. Payload's driver is mongoose 8 (ADR-0026), and full support for a MongoDB 9 server is unconfirmed. The production MongoDB version will be set by hosting (ADR-0011).

## Decision

**Stay on MongoDB 8** for dev and CI. #15 is closed, and Dependabot ignores MongoDB *major* versions in `docker-compose.yml`. Minor and patch updates still come through.

## Consequences

- Good: no untested database jump; dev matches CI.
- Follow-up: when hosting is decided, set dev and CI to the production MongoDB major, in one change.

## Revisit when

Hosting is decided (ADR-0011), or Payload states MongoDB 9 support.
