---
status: Superseded by ADR-0049
date: 2026-12-08
deciders: fasluolassery
requirements: []
issue: "#52"
---

# ADR-0043: Women of Grin Table, and Reserve a table (parked)

> **Settled (9 Dec 2026), [ADR-0049](0049-v14-benchmark.md):** v14 removed both Women of Grin Table and Reserve a table, so both are dropped.

## Context

Jafer's home page v8 ([input](../inputs/2026-12-08-home-page-v8.md)) adds two things the CMS doesn't cover: a **Women of Grin Table** section (8 portraits, a heading and one line) and a **Reserve a table** form.

## Decision

Owner's choices, 8 Dec 2026:

- **Q75 (a): Women of Grin Table is a tick on team members** ("Show in Women of Grin Table"), reusing each member's photo, name and role. No separate collection.
  - **Build waits** until v8 is confirmed as the design to build from. Requirements are written then.
- **Q76: parked.** Whether the CMS stores table bookings like the other enquiries, or the site only shows a phone/WhatsApp button, is undecided (the owner is also unsure). Revisit with the head's answer, together with enquiries (ADR-0021).

## Consequences

- Good: one place for staff photos and names; a person shown in both sections is edited once.
- To settle when building: the section's heading and line (fixed in the design or editable), and the order of portraits (the team order, or its own).
- The page notes **staff consent for each photo** is still to confirm; the CMS doesn't track consent.
