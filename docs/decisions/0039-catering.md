---
status: Superseded by ADR-0049 (removed)
date: 2026-12-08
deciders: fasluolassery
requirements: [REQ-014, REQ-015, REQ-016, REQ-028, REQ-029]
issue: "#42"
---

# ADR-0039: Catering services

> **Removed (9 Dec 2026), [ADR-0049](0049-v14-benchmark.md):** Catering services aren't in v14, the benchmark, so the code was deleted. Kept for history.

## Context and problem

The proposal's home page has "Catering Services: Visual highlight of catering offerings with service category icons, a brief description, and a prominent 'Enquire for Catering' call-to-action button". Its objectives add "a dedicated portfolio, packages, and inquiry functionality" (`docs/inputs/2026-12-07-proposal-home-page.md`).

Known real data (`client/grin-table-data.md`): they catered the *Chadangu* film pack-up party, and use #GrinTableCatering. No list of services or packages yet.

## Decision

Owner's choices, 8 Dec 2026:

| # | Question | Decision |
|---|---|---|
| Q57 | What to model | **Catering services only.** The portfolio reuses the Gallery (ADR-0036): an editor adds a "Catering" category there. Packages wait until the client says what they offer |
| Q58 | Service icon | **Editors upload an icon image** (SVG or PNG) to the media library |
| Q59 | Fields | **Name** (required), **short description** (required, up to 300 characters), **icon** (optional), **photo** (optional, images only). The home page shows all services: no "featured" flag |
| Q60 | Order | **Drag-to-reorder** |
| Q61 | Own pages | **Open.** Decided when the design arrives |

From ADR-0032: drafts with version history. Admins and editors manage services (ADR-0019). The "Enquire for Catering" form comes later with the other forms.

## Consequences

- Good: one photo system for the whole site; no guessed packages.
- Note: the "Catering" gallery category isn't added automatically. An editor adds it when there are photos for it.
- Note: icons follow whatever style the designer draws; the CMS only checks they're SVG or PNG.
