---
status: Accepted
date: 2026-12-07
deciders: fasluolassery
requirements: [REQ-014, REQ-015, REQ-016, REQ-017]
issue: "#28"
---

# ADR-0033: Team members collection

> **Changed by [ADR-0060](0060-public-site.md) Q157, Q158:** a team member is now just a photo; name, role, bio, team and featured were removed.

> **Partly changed by [ADR-0042](0042-editable-dropdown-lists.md):** dropdown options are editable lists, not fixed in code.

## Context and problem

The proposal's "Behind the Team" section (a featured chef/team spotlight) and its "Meet Our Team" page (ADR-0031) need team members in the CMS.

## Decision

Owner's choices, 7 Dec 2026:

| # | Question | Decision |
|---|---|---|
| Q37 | Fields | **Name** (required), **role** (required, e.g. "Head Chef"), **photo** (Q39), **short bio** (optional, plain text), **featured** (yes/no) |
| Q38 | Grouping | A **team** field: Kitchen, Service, Management |
| Q39 | Photo | **Required** (from the media library, which already requires alt text) |
| Q40 | Featured | **Any number** can be featured; the design decides how many it shows |
| Q41 | Who manages | **Admins and editors** (ADR-0019). The public sees only published members (REQ-014). |

From ADR-0032: drafts with version history; **drag-to-reorder** (team order matters); **no web address**, since nobody gets their own page.

## Consequences

- Good: a simple, complete pattern the other collections can copy.
- Note: drag-to-reorder uses Payload's `orderable`, marked experimental in Payload 3.94; the REQ-016 test catches any breaking change in an update.
