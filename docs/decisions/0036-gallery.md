---
status: Accepted
date: 2026-12-08
deciders: fasluolassery
requirements: [REQ-014, REQ-015, REQ-016, REQ-021, REQ-022, REQ-023, REQ-024]
issue: "#36"
---

# ADR-0036: Gallery (photos and editable categories)

## Context and problem

The proposal's home page has a "Restaurant Images" section: "Curated photography section: interior design, table settings, atmospheric shots, event highlights, presented in a stylish masonry or lightbox gallery" (`docs/inputs/2026-12-07-proposal-home-page.md`). ADR-0031 made the Gallery buildable now.

## Decision

Owner's choices, 8 Dec 2026:

| # | Question | Decision |
|---|---|---|
| Q47 | One item | **One photo per item**, with a category. One gallery the site can filter, not albums. Albums can be added later as an optional field without losing photos |
| Q48 | Categories | **Editable in the admin**, as their own list |
| Q48.1 | Who edits categories | **Admins and editors** |
| Q48.2 | Starting categories | ~~Interior, Table settings, Atmosphere, Events~~ **Superseded by ADR-0053:** v14's The Restaurant and Events; editors can change them |
| Q48.3 | Deleting a category in use | **Blocked**, with a message saying how many photos use it |
| Q48.4 | Category order | **Drag-to-reorder** |
| Q48.5 | Drafts for categories | **None.** A category is live as soon as it's saved |
| Q49 | Photo fields | **Photo** (required, from the media library, which requires alt text), **category** (required), **caption** (optional), **show on home page** (yes/no, default no) |
| Q50 | Video | **Photos only.** Video belongs to the hero slider |
| Q51 | Photo order | **Drag-to-reorder** |

From ADR-0032: photos have drafts and version history; no web address (photos open in a lightbox, not on their own page). Admins and editors manage photos (ADR-0019).

## Consequences

- Good: editors control both the photos and the categories without a developer.
- Cost: categories can multiply or be misspelled; that's for the client's editors to keep tidy.
- Note: the starting four categories are added by a one-off command, run once per database, so a category an editor renamed or deleted never comes back by itself.
- Note: the CMS can't check photo rights or guest consent (see `client/grin-table-data.md`). Whoever uploads a photo is responsible for that.
