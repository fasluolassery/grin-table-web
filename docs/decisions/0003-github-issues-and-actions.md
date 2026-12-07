---
status: Accepted
date: 2026-12-07
deciders: fasluolassery
requirements: []
---

# ADR-0003: GitHub Issues for tracking, GitHub Actions for CI/CD

## Context and problem

Work needs tracking with traceability, and checks need to run automatically.

## Options considered

1. **GitHub Issues + GitHub Actions**: the code already lives on GitHub; `gh` CLI available
2. An external tracker (Linear, Jira) or CI (GitLab)

## Decision

Chosen option: **GitHub Issues + GitHub Actions**. Every change starts from an issue. Issue forms ask for the `REQ-*` and `ADR-*` ids the work serves.

## Consequences

- Good: issues, PRs, commits and CI runs link to each other natively.
- Cost: none significant at this size.
