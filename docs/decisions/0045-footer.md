---
status: Accepted
date: 2026-12-09
deciders: fasluolassery
requirements: [REQ-050]
issue: "#56"
---

# ADR-0045: Footer

## Context

The footer is the same in all three versions of Jafer's home page ([input](../inputs/2026-12-08-home-page-v8.md)): Visit (address, Get directions), Hours, an Explore list of links, Call, Reserve a table, Instagram, and "© 2026 Grin Table by Castle Restaurants". The address, map link, phone, Instagram and button are already in the CMS (Locations, Site details, Header).

## Decision

Owner's choices, 9 Dec 2026:

- **Q84 (a): the Explore list reuses the Header links** (REQ-046). One list to edit; no footer-only links.
- **Q85 (a): an editable company name in Site details** ("Castle Restaurants", up to 60 characters, optional). The frontend adds the year. The one-off `pnpm seed:site-details` fills it in when empty; the name is confirmed in `client/grin-table-data.md` (printed on the logo).
- **Q86 (b): opening hours stay empty** until the client confirms them. v8 shows "Every day 11:30 am to 12:00 am", but that isn't client-confirmed (the real-data rule).

## Consequences

- No new settings page: the footer is built by the frontend from Locations, Site details and Header.
- The words around the company name ("© … Grin Table by …") are part of the design, not content.
