---
status: Accepted
date: 2026-12-09
deciders: fasluolassery
requirements: [REQ-023]
issue: "#74"
---

# ADR-0053: Gallery categories follow v14

## Context

v14 shows restaurant photos in The Restaurant section and event photos in Catering & Banquets ([input](../inputs/2026-12-09-home-page-v14.md)). ADR-0049 Q103a reuses the Gallery for both. ADR-0036 Q48.2 started the list with the proposal's four categories.

## Decision

Owner's choices, 9 Dec 2026:

- **Q111 (a): a new site starts with v14's two categories, "The Restaurant" and "Events",** replacing ADR-0036 Q48.2's four. Editors can still add, rename, delete and reorder them.
- **Q116 (a): existing local data is moved over once by hand:** Interior is renamed The Restaurant; Table settings and Atmosphere are deleted if nothing uses them; Events stays. The fill-in command still never touches a list that has items.

## Consequences

- ADR-0036 Q48.2 is superseded.
