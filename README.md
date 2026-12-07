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

| Area                                    | State             |
| --------------------------------------- | ----------------- |
| Planning base (ADRs, requirements)      | In place          |
| Repo governance (templates, labels, CI) | In place (#1)     |
| Payload app                             | Not started       |
| Content model                           | Parked (ADR-0007) |
| Hosting                                 | Parked (ADR-0011) |
