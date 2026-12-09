---
status: Superseded by ADR-0049 (removed)
date: 2026-12-08
deciders: fasluolassery
requirements: [REQ-014, REQ-015, REQ-016, REQ-025, REQ-026, REQ-027]
issue: "#40"
---

# ADR-0038: Banquet (spaces and packages)

> **Removed (9 Dec 2026), [ADR-0049](0049-v14-benchmark.md):** Banquet spaces and packages aren't in v14, the benchmark, so the code was deleted. Kept for history.

> **Partly changed by [ADR-0042](0042-editable-dropdown-lists.md):** dropdown options are editable lists, not fixed in code.

## Context and problem

The proposal's home page has "Banquet Booking: Quick booking widget for banquet halls and private dining rooms, with capacity information, package highlights, and an 'Enquire for Availability' call-to-action button" (`docs/inputs/2026-12-07-proposal-home-page.md`). ADR-0034 settled that it's an enquiry, not live booking.

Known real data (`client/grin-table-data.md`): 2 private dining rooms, and a Board Room for up to 24 guests. No banquet hall is named and no packages are known; editors enter them once the client supplies them.

## Decision

Owner's choices, 8 Dec 2026:

| # | Question | Decision |
|---|---|---|
| Q52 | Model | **Two lists: Spaces and Packages.** A package can optionally name the spaces it's available in |
| Q53 | Space fields | **Name** (required), **type** (required, fixed in code: Banquet hall, Private dining room, Board room), **capacity** (required, maximum guests), **photos** (at least one, images only), **description** (optional), **features** (optional short list) |
| Q54 | Package fields | **Name** (required), **short description** (required), **highlights** (at least one), **available in** (optional, spaces), **minimum guests** (optional). **No price**: visitors ask through "Enquire for Availability" |
| Q55 | Order | **Drag-to-reorder** for both |
| Q56 | Own pages | **Open.** Decided when the design arrives; adding web addresses later is a small change |

From ADR-0032: drafts with version history for both. Admins and editors manage them (ADR-0019). The "Enquire for Availability" form comes later with the other forms.

## Consequences

- Good: a package shared by several rooms is written once.
- Good: no prices on the site to go out of date.
- Note: deleting a space removes it from every package's "available in" list, so no package points at a space that no longer exists. Both the live package and any unpublished edit are cleaned, without publishing anything or adding versions. Older versions in the history keep the old list.
