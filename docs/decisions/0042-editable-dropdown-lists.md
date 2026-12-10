---
status: Accepted
date: 2026-12-08
deciders: fasluolassery
requirements: [REQ-017, REQ-018, REQ-025, REQ-030, REQ-033, REQ-042, REQ-043, REQ-044, REQ-045]
issue: "#48"
---

# ADR-0042: No hardcoded data in dropdowns

> **Changed by [ADR-0060](0060-public-site.md) Q158:** the Teams list was removed with the team field that used it.

## Context and problem

While testing the admin on 8 Dec 2026, the owner found dropdowns whose options were written in code, and said: "I do not want any hardcoded data." Five dropdowns held data (labels the code doesn't depend on); three held logic (values the code acts on).

## Decision

Owner's choice, 8 Dec 2026:

1. **The five data dropdowns become editable lists** in the admin, under a **Lists** heading, built the same way as the gallery and blog categories:

   | List | Used by | Starting values | Icon |
   |---|---|---|---|
   | Teams | Team members, Job openings | Kitchen, Service, Management | no |
   | Job types | Job openings | Full-time, Part-time | no |
   | Space types | Banquet spaces | Banquet hall, Private dining room, Board room | no |
   | Branch link platforms | Locations | Zomato, Swiggy, Google | optional (SVG or PNG) |
   | Social platforms | Site details | Instagram, Facebook, YouTube | optional (SVG or PNG) |

   - Admins and editors add, rename, delete and drag them into order; the public reads them.
   - An item in use can't be deleted; the message says who uses it.
   - A one-off command (`pnpm seed:lists`) fills each **empty** list with today's values. `pnpm seed:site-details` runs it first, because its links point at list items.
2. **Three stay in code, because the code acts on them:**
   - **Status** (Open, Coming soon) decides which location fields are required;
   - **Days** drive opening hours and "Open now";
   - **Role** (Admin, Editor) decides permissions.
3. **Starting values in the fill-in commands stay in code.** They run once and write into the database; after that everything is edited in the admin.

This changes ADR-0033 Q38 (team), ADR-0035 Q42 (team, job type), ADR-0038 Q53 (space type, "fixed in code") and ADR-0040 Q67.2 (platforms).

## Consequences

- Good: client staff can change every label without a developer.
- Good: a new platform added later can carry its own icon.
- Found while building: Payload only checks a picked item's id *format*, not that it exists. The five list fields now check that the item exists in the right list (`existsIn`). The older relationship fields (gallery category, blog category, post author, banquet "available in") got the same check in #50.
- Note: Payload doesn't check fields that are hidden. A Coming soon location's hidden fields (address, links…) aren't checked until it's switched to Open.
