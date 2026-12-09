---
status: Accepted
date: 2026-12-09
deciders: fasluolassery
requirements: [REQ-077, REQ-078]
issue: "#85"
---

# ADR-0058: Test uploads in their own folder; GraphQL off

## Context

- The tests saved their uploads into `media/`, the same folder as the real photos and videos. After many runs it held about 6,000 files, mostly test leftovers.
- Payload offers two ways to read content: the regular API and GraphQL. The frontend needs only one, and nothing uses GraphQL.

## Decision

Owner's choices, 9 Dec 2026:

- **Q126 (a): tests save their uploads to `media-test/`,** emptied at the start of every test run and ignored by git. The site still uses `media/`; the folder can be changed with `MEDIA_DIR`.
- **Q127 (a): GraphQL is turned off** and its two routes (`/api/graphql` and its playground) are removed. The frontend reads the regular API.

## Consequences

- `media/` holds only files the CMS uses.
- One less public way into the content. If GraphQL is ever needed, it's one line of config and Payload's two route files.
