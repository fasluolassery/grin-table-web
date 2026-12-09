# Grin Table – web

The Grin Table website: **Payload CMS v3** inside a **Next.js** app, with **MongoDB**. Started from Payload's blank template (ADR-0014): the admin, Users and Media. The content model is parked (ADR-0007).

## Run it locally

Needs Node 26 (`.nvmrc`; fnm/nvm pick it up), pnpm (`corepack enable`) and Docker.

```sh
cp .env.example .env          # then set PAYLOAD_SECRET (openssl rand -hex 32)
docker compose up -d          # MongoDB on localhost:27018
pnpm install                  # also installs the commit-msg hook
pnpm dev                      # admin at http://localhost:3000/admin (next free port if taken)
```

| Command                                        | Does                                                   |
| ---------------------------------------------- | ------------------------------------------------------ |
| `pnpm lint` / `pnpm format` / `pnpm typecheck` | ESLint / Prettier / `tsc` (ADR-0016)                   |
| `pnpm test`                                    | Vitest; needs MongoDB running (ADR-0017)               |
| `pnpm build`                                   | Production build                                       |
| `pnpm generate:types`                          | Regenerate `src/payload-types.ts` after schema changes |

## Start here

- [Decision log](docs/decisions/README.md): why everything is the way it is
- [Requirements](docs/requirements.md): what the CMS must do (`REQ-*`)
- [Traceability](docs/traceability.md): requirement → decision → issue → PR → test
- [How work flows](docs/process.md): issues, branches, commits, PRs
- [Inputs](docs/inputs/README.md): material received (information, not requirements), and research notes

## Status

| Area                                                               | State                            |
| ------------------------------------------------------------------ | -------------------------------- |
| Planning base (ADRs, requirements)                                 | In place                         |
| Repo governance (templates, labels, CI, Dependabot)                | In place (#1, #9)                |
| Payload app (Node 26, MongoDB 8)                                   | Built (#3, #13)                  |
| Roles and access (admin, editor)                                   | Built (#5)                       |
| Team members                                                       | Built (#28)                      |
| Careers (job openings)                                             | Built (#34)                      |
| Gallery (photos, categories)                                       | Built (#36)                      |
| Banquet (spaces, packages)                                         | Built (#40)                      |
| Catering (services)                                                | Built (#42)                      |
| Locations and site details (Contact & Location)                    | Built (#44)                      |
| Enquiries (forms)                                                  | Unparked; needs email (ADR-0021) |
| Blog / News (posts, categories, SEO)                               | Built (#46)                      |
| Editable dropdown lists (teams, job types, space types, platforms) | Built (#48)                      |
| Header (links, highlighted button, logo)                           | Built (#54)                      |
| Footer (company name; reuses header links and contact details)     | Built (#56)                      |
| Admin branding (logo from Site details, brand colours)             | Built (#58)                      |
| Content safety (files in use, upload limits, SVG cleaning)         | Built (#60)                      |
| Automatic traceability check in CI                                 | Built (#62)                      |
| Dishes, reviews, home layout                                       | Parked (ADR-0031, ADR-0030)      |
| Email, admin branding                                              | Parked (ADR-0021, ADR-0022)      |
| Hosting                                                            | Last step (ADR-0011, ADR-0023)   |
