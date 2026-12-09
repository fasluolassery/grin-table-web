---
status: Accepted
date: 2026-12-09
deciders: fasluolassery
requirements: []
issue: "#66"
---

# ADR-0049: Jafer's v14 is the benchmark

## Context

The owner's head confirmed on 9 Dec 2026 that Jafer's live v14 is the current direction ([input](../inputs/2026-12-09-home-page-v14.md)). The CMS was built for a fuller site (blog, banquet spaces, catering services, job openings) that v14 doesn't have.

## Decision

Owner's choices, 9 Dec 2026. **v14 is the benchmark:** the CMS holds what v14 shows, and nothing it doesn't.

- **Q97 (a): the brand is written "GrinTable"** (one word), as in v14, including the admin's tab title.
- **Q98 (a): opening hours are filled in as v14 shows them:** every day, 11:30 am to midnight. The head approved the live site, which counts as confirmation.
- **Q99 (a): a Home page settings page** holds the page's text, one group per section, so no text lives in code.
- **Q100 (a): a Signature dishes collection:** a photo and the dish name (used as the image description), drag to order, drafts.
- **Q101: reviews stay parked** (ADR-0030).
- **Q102 (a): an Event videos collection** (title, video, poster, order). The kitchen video and **the hero, which plays an image or a video**, are on the Home page settings.
- **Q103 (a): Gallery is reused** for the restaurant and event photos, with categories "The Restaurant" and "Events".
- **Q104 (a): enquiries are stored** in the admin, with editable option lists and spam protection. Email alerts come later (ADR-0021).
- **Q105 (a): team members need only a photo;** name, role and team become optional.
- **Q106 (c): delete what v14 doesn't use:** Catering services, Banquet spaces and packages, Job openings, Blog (posts, blog categories, the SEO plugin), and the Job types and Space types lists. The owner doesn't want clutter in the admin or the code.

## Consequences

- Removed: ADR-0035 (job openings), ADR-0038 (banquet), ADR-0039 (catering), ADR-0041 (blog), and REQ-018 to REQ-020, REQ-025 to REQ-029, REQ-035 to REQ-041 and REQ-057 are **Dropped**. They stay in git history if a later design brings them back.
- ADR-0043 is settled: **Women of Grin Table is dropped** (v14 removed it) and **Reserve a table is dropped** (v14 removed reservations; the header button is "Enquire").
- The deleted collections' data stays in existing databases until someone removes it; the app no longer reads it.
- Hero, page text, dishes, event videos and enquiries are built in their own PRs, each with its fields decided by the owner.
