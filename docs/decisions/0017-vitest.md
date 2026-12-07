---
status: Accepted
date: 2026-12-07
deciders: fasluolassery
requirements: [REQ-002, REQ-003, REQ-004]
issue: "#3"
---

# ADR-0017: Vitest for tests, browser tests later

## Options considered

1. Vitest for access rules + Playwright for browser tests of the admin
2. **Vitest only, for now**

## Decision

Chosen option: **Vitest only**. Access rules (ADR-0006) are plain functions, so they are tested directly. Each test name starts with the REQ id it proves, for example `REQ-003: editor cannot manage users`.

## Consequences

- Good: fast, simple CI.
- Cost: no test drives the real admin in a browser.

## Revisit when

The frontend exists, or a bug slips through that only a browser test would catch.
