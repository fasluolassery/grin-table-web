---
status: Accepted
date: 2026-12-07
deciders: fasluolassery
requirements: [REQ-001]
---

# ADR-0004: Payload CMS v3, as one Next.js app at the repo root

## Context and problem

Content will be edited by our team and by the client's staff. The frontend may later live in this same repo. A different person owns the UI.

## Options considered

1. **Payload v3**: TypeScript, self-hosted, runs *inside* a Next.js app, built-in access control
2. Sanity: hosted studio, but content lives on their cloud and the frontend is always separate
3. Strapi: a separate Node server next to any frontend
4. Decap: git-based; editors need GitHub-style logins, which doesn't suit client staff

Layout options (with Payload):
- **a. One app** (Payload's official template: admin at `/admin`, frontend in `src/app/(frontend)`)
- b. Monorepo (`apps/cms` + `apps/web`, pnpm workspaces + Turborepo)

## Decision

Chosen: **Payload v3**, laid out as **one Next.js app at the root of this repo**.

- CMS code and frontend code are split by folder. `.github/CODEOWNERS` assigns the frontend folders to the UI owner and the CMS folders to the CMS owner (the UI owner is added once their GitHub handle is known).

## Consequences

- Good: one deploy, one codebase, shared types between CMS and frontend.
- Cost: we run our own database and hosting (see ADR-0010, ADR-0011).
