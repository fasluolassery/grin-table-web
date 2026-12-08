---
status: Accepted
date: 2026-12-08
deciders: fasluolassery
requirements: [REQ-003, REQ-016, REQ-030, REQ-031, REQ-032, REQ-033, REQ-034]
issue: "#44"
---

# ADR-0040: Locations and site details (Contact & Location)

> **Partly changed by [ADR-0042](0042-editable-dropdown-lists.md):** dropdown options are editable lists, not fixed in code.

## Context and problem

The proposal's "Contact & Location" page has "Interactive map, opening hours, contact form, social media links" (ADR-0034). The owner's head says Grin Table **will open more branches**; their Instagram already shows "Coming soon: Kochi · Bangalore · Coimbatore".

Known real data (`client/grin-table-data.md`): confirmed address, map location and link, two phones, Instagram and Zomato for Perinthalmanna. Opening hours, email and WhatsApp are **not confirmed** (sources disagree on hours).

## Decision

Owner's choices, 8 Dec 2026:

| # | Question | Decision |
|---|---|---|
| Q62 | Who edits | **Admins and editors.** REQ-003's "settings" means the app's own settings and users, not the restaurant's details, which are content |
| Q63 | Fields | **Address**, **map** (Google Maps link plus latitude and longitude), **phone numbers** (at least one), **email** (optional), **WhatsApp** (optional), **links** (optional) |
| Q64 | Opening hours | **Structured rows**: days, opening time, closing time (24-hour), plus an optional note. Lets the site show "Open now" and Google read the hours |
| Q65 | Drafts | **None.** Saving is live; a **version history** with restore is kept |
| Q66 | Real data | **Fill in the confirmed parts** with a one-off command. **Hours stay empty** until the client confirms them |
| Q67 | One or several locations | **Several**: the head confirmed more branches are coming |
| Q67.1 | Not-yet-open branches | A **status: Open or Coming soon**. Coming soon needs only the name; address, map and a phone are required once Open |
| Q67.2 | Social links | **Split**: brand-wide links (Instagram, Facebook, YouTube) on a **Site details** settings page; branch links (Zomato, Swiggy, Google) on each location |
| Q67.3 | Main branch | **Order decides**: drag-to-reorder, and the first location is the main branch |
| Q67.4 | Own page per branch | **Open.** Decided when the design arrives |
| Q67.5 | What to fill in | **Perinthalmanna only, as Open.** The three Coming soon cities are not added: announcing them is the client's call |

## Consequences

- Good: a new branch is one new entry; "Coming soon" matches what the client already posts.
- Good: structured hours support "Open now" and search engines.
- Cost: no drafts, so a mistake is live until fixed; the history makes it quick to restore.
- Note: the fill-in command only writes into empty data, so it never overwrites an editor's changes.
- Note: REQ-003 now reads "cannot manage users or the app's settings"; restaurant details are content.
