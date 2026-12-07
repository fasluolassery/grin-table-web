---
status: Accepted
date: 2026-12-07
deciders: fasluolassery
requirements: []
issue: "#9"
---

# ADR-0024: Automatic dependency updates with Dependabot

## Context and problem

Payload, Next.js and the other packages get bug and security fixes. Without automation, updates depend on someone remembering to check.

## Decision

Owner's choices, 7 Dec 2026:

| # | Question | Decision |
|---|---|---|
| Q27 | What is watched | npm packages, GitHub Actions versions, and the MongoDB image in `docker-compose.yml` |
| Q28 | How often | Weekly, on Monday |
| Q29 | Grouping | All Payload packages in one PR (they must share a version). Other minor and patch updates bundled into one weekly PR. Each major update gets its own PR. |
| Q30 | Security | GitHub vulnerability alerts and automatic security-fix PRs on, outside the weekly schedule |
| Q31 | Process | Dependency PRs are the **one exception** to "every change starts from an issue" (ADR-0003). Titles are `chore(deps): …`, label `type:chore`. **The owner reviews and merges each one**; no auto-merge. |

Supporting details:
- commitlint skips commits signed by Dependabot (their bodies have long lines). The PR title is still checked, and it is what lands on `main` (ADR-0009).
- Packages that must move together are grouped for every update type, majors included: Payload (`payload`, `@payloadcms/*`), Next (`next`, `eslint-config-next`), React (`react`, `react-dom`, `@types/react`, `@types/react-dom`).
- `@types/node` major updates are ignored, so the types stay on Node 22 (ADR-0018).

## Consequences

- Good: fixes arrive as tested PRs; CI runs on each one.
- Cost: a few PRs a week to review.
