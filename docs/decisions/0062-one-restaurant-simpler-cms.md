---
status: Accepted
date: 2026-12-11
deciders: fasluolassery
requirements: [REQ-111, REQ-112, REQ-113, REQ-114, REQ-115]
issue: "#169"
---

# ADR-0062: One restaurant, and a CMS shaped like the page

## Context

- On 11 Dec 2026 the client decided there are no new locations in this round: the site is for one restaurant, Perinthalmanna.
- The owner, looking at the CMS on 11 Dec, found it confusing. Its menu has 20 items in 7 groups, organised the way the database is rather than the way the page is edited:
  - changing the Restaurant section's photos needs three places: Gallery photos, a Gallery category on each photo, and the Home page section that picks that category;
  - Signature dishes, Team Members, Event videos, Gallery photos and Gallery categories each sit in their own menu entry, away from the section that shows them;
  - Locations (ADR-0040) is built for many branches: an Open / Coming soon status, rules that change with it, one search-engine entry per open branch (Q225a), and an address-splitting script (REQ-109);
  - six dropdown lists sit at the same level as the content.

## Decision

The owner's choices on 11 Dec:

- **Q256 (a): one restaurant.** Its address, map, phones, hours and listing links (Zomato and so on) move into Site details. Locations, its status rules and the "open locations" logic are removed. A one-off script moves the current data, after a backup, then removes the old records. This reverses Q225a (one search-engine entry per open location): there is one Restaurant entry.
- **Q257 (a): each section holds what it shows.** On the Home page:
  - the Signature dishes section holds its dishes (name and photo);
  - the Restaurant section holds its photos;
  - the Catering & Banquets section holds its videos and its photos;
  - the Team section holds its photos.

  Signature dishes, Team Members, Event videos, Gallery photos and Gallery categories leave the menu. One-off scripts move what exists (37 dishes, 12 team photos, 3 videos, 11 photos), after a backup. Dishes and photos no longer each have their own draft: they are drafted and published with the Home page, which is also how the preview works (REQ-098).
- **Q258 (a): three groups in the menu.**
  - **Enquiries**, at the top: the daily job.
  - **Website:** Home page, Header, Privacy page, Site details.
  - **Settings:** Dropdown choices (the lists, folded away), Media library, Staff accounts (the Users).

  About 8 entries instead of 20.

  Settled while building step 5 (11 Dec):
  - **Q260 (a):** the CMS home page shows only the daily things: the New enquiries count (with a link to all enquiries) and the Website pages. Settings is in the menu only.
  - **Q261 (a):** Enquiries is the first link in the menu, with no heading above it; a heading "Enquiries" over one item "Enquiries" said the same thing twice.
  - **Q262 (a):** the "in use" message gives each user its own verb: "Home page uses this file", "Site details use this file"; several users take "use".
  - **Q263 (a):** a file's "in use" message ends "Remove it from there first" when one page or list uses it, "…from them first" when several do; it calls the icon list "listing platforms", as the menu does.

## Order

One step per pull request, the usual way:

1. One restaurant in Site details; Locations removed (Q256, REQ-111).
2. Dishes inside the Signature dishes section (Q257, REQ-112).
3. Team photos inside the Team section (Q257, REQ-113).
4. Photos and videos inside the Restaurant and Catering & Banquets sections; Gallery photos, Gallery categories and Event videos removed (Q257, REQ-114).
5. The menu in three groups (Q258, REQ-115).

## Consequences

- Good: an editor changes a section in one place, the section itself, and sees in the preview exactly what shows.
- Good: less code and fewer rules: no branch statuses, no categories, no per-item drafts.
- Cost: each step moves real data, so each has a one-off script, a backup first, and tests for the move.
- Cost: requirements built for many locations and for the separate lists are replaced, not kept.
