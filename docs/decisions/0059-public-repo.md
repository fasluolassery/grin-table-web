---
status: Accepted
date: 2026-12-09
deciders: fasluolassery
requirements: []
issue: "#87"
---

# ADR-0059: The repo is public, for free CI

## Context

- GitHub stopped running CI on 9 Dec 2026. Private repos on the free plan share 2,000 check minutes a month, and the owner's private repos had used them up.
- CI passing on every pull request is a rule of this project (ADR-0048), and the owner doesn't pay for GitHub.

## Decision

Owner's choice, 9 Dec 2026, **Q131 (b): make `grin-table-web` public.** Public repos get CI with no minute limit. The company agreed, for now.

Checked first: no secrets in the code or its history (gitleaks, 88 commits), no Actions secrets, no client files. Content and data stay in the database, not the repo.

## Consequences

- CI runs again for every pull request and for `main`.
- Anyone can read the code and docs. Secrets stay in `.env`, which is never committed.
- New commits use the owner's GitHub noreply address; older commits still show their email.
- If the company changes its mind, going private again means waiting for free minutes or running CI on a self-hosted runner (Q131 a).
