---
status: Accepted
date: 2026-12-09
deciders: fasluolassery
requirements: [REQ-060, REQ-061, REQ-062, REQ-063]
issue: "#68"
---

# ADR-0050: Home page settings, and the choices for v14's new pieces

## Context

ADR-0049 made v14 the benchmark and asked for a Home page settings page (Q99a), Signature dishes (Q100a), Event videos (Q102), Gallery categories (Q103a) and Enquiries (Q104a). Each needed a few more choices before building. The words and media come from [the v14 input](../inputs/2026-12-09-home-page-v14.md).

## Decision

Owner's choices, 9 Dec 2026:

- **Q107 (a): the hero is one item,** an image or a video. A video needs a still image, shown while it loads and to visitors who turn off motion. v14 has one item, so no slider.
- **Q108 (a): the Home page settings mirror v14 exactly,** one tab per section: Hero, Signature dishes, The Restaurant, Catering & Banquets, Enquiry form, Team, Careers. Each has its small label, heading and intro (all required, with length limits), plus its own extras: the hero's headline, intro and two buttons; the kitchen video; the catering text and facts ("Menus", "Area") and the banquets text; the careers text and button. **A one-off command fills it with v14's words.** No drafts; every save is kept in the version history (like Header and Site details).
- **Q109 (a): dish photos may be any shape;** the site crops them to 4:5 around a focus point the editor sets.
- **Q110 (a): a one-off command imports v14's real photos and videos** (dishes, restaurant and event photos, team photos, videos) into an empty CMS.
- **Q111 (a): the gallery's starting categories become v14's "The Restaurant" and "Events".**
- **Q112 (a): every event video needs its still image** (the poster).
- **Q113 (a): enquiries:** admins and editors see them and change their status (New, Called, Done; fixed in code, because the admin filters by it). Only admins delete. Spam protection: a hidden trap field and a limit of a few enquiries per hour from one source. Enquiries are kept until someone deletes them.

Buttons also accept a phone link (`tel:+919526448899`), because v14's careers button calls the restaurant.

## Consequences

- The shared button field (words and link, both or neither) moved from Header to `src/fields/button.ts`, so Header and the home page check buttons the same way.
- A file the home page uses (hero, still images, kitchen video) cannot be deleted from the media library (REQ-054).
- Q109 to Q113 are built in their own PRs.
