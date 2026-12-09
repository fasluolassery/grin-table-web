---
status: Accepted
date: 2026-12-09
deciders: fasluolassery
requirements: [REQ-073]
issue: "#78"
---

# ADR-0055: Import v14's photos and videos

## Context

v14 carries the restaurant's real photos and videos: 37 dishes, 6 restaurant and 5 event photos, 12 team photos, 3 event videos and the kitchen video, and the hero image ([input](../inputs/2026-12-09-home-page-v14.md)). Editors would otherwise upload them one by one.

## Decision

Owner's choices, 9 Dec 2026:

- **Q110 (a): a one-off command, `pnpm seed:v14-media [folder]`, imports them** from a copy of Jafer's repo (default `../jafer-grintable`): dishes into Signature dishes, restaurant and event photos into the gallery's two categories, team photos into Team members (photo only), the event videos with their titles and still images, and the hero image and kitchen video into Home page settings. Everything imported is published.
- **Q121 (a): v14's image descriptions become each file's description.**
- **The list of files** (`src/seed/v14Media.ts`) was generated from v14's page at commit 5b8d1b8, taking the largest size of each image. **Dish names were read off the photos,** where v14 prints them; v14's descriptions run on past the name, so they couldn't be used as names.
- **Each part is filled only while it is still empty,** so running it twice or after editors start adds nothing. The gallery waits for its two categories and the home page parts wait for the page's text.

## Consequences

- Review photos stay out (reviews are parked, ADR-0049 Q101).
- The files are not in this repository; the command needs a copy of Jafer's repo.
