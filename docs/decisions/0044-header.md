---
status: Accepted
date: 2026-12-08
deciders: fasluolassery
requirements: [REQ-046, REQ-047, REQ-048, REQ-049]
issue: "#54"
---

# ADR-0044: Header: editable links, highlighted button and logo

## Context

The header looks the same in all three versions of Jafer's home page ([input](../inputs/2026-12-08-home-page-v8.md)): a logo, links (Menu, Our story, later renamed Restaurant, Catering, Banquets, Team, Careers), a highlighted "Reserve a table" button, and a menu button on phones. One link was renamed between versions, so the words shouldn't be fixed in code (ADR-0042).

## Decision

Owner's choices, 8 Dec 2026:

- **Q77 (a): a Header settings page** in the admin, under a new **Site** heading. It holds an ordered list of up to 8 links, each with its words (up to 30 characters) and where it goes: a page on this site (`/careers`, `/#catering`) or a full `https://` web address. Admins and editors edit it; the public reads it; version history is kept, no drafts (like Site details).
- **Q78 (a): the logo is uploaded in Site details:** one for light backgrounds and one for dark (v8's header sits over a photo), SVG or PNG, both optional.
- **Q79 (a): the highlighted button** has editable words and link on the Header page. Leave both empty to hide it; one without the other is refused. It points to `/#reserve` until Q76 (how reservations work, ADR-0043) is decided; then only the link changes.
- **Q80 (a): build now,** because the header is the same in every version.
- A one-off command, `pnpm seed:header`, fills an empty header with v8's links and button. It never overwrites an editor's changes.

## Consequences

- Good: staff rename, reorder, add and remove header links without a developer.
- **Site details moved under the Site heading**, next to Header, since it now holds the logo (it was under Contact & Location).
- The phone menu button and the logo's position are design, not content: they stay in the frontend.
- Links pointing at home page sections (`/#dishes`) will need updating if sections move to their own pages.
