---
status: Superseded by ADR-0031
date: 2026-12-07
deciders: fasluolassery
requirements: []
---

# ADR-0007: The content model is parked

> **Superseded (9 Dec 2026).** The content model was unparked by [ADR-0031](0031-content-model-partly-unparked.md) and built section by section (ADR-0033 onwards). Kept for history.

## Context and problem

The new UI may be completely different from the mockup, so the mockup's pages can't define what the CMS stores. The direction proposed was to model the business, not the UI: business facts (locations, hours, contact), a media library, pages built from blocks, with menu, events and reviews added only once the client confirms that data.

## Decision

**Parked.** No content collections are built yet, except what is needed whatever the UI turns out to be:

- **Users** (logins and roles: ADR-0005)
- **Media** (photos and video)

## Revisit when

The new UI direction is known, or the client confirms what data they will manage, whichever comes first.

## Note (7 Dec 2026)

The site is unconventional, so the content model can't be predicted ahead of the design. When unparked, it will be done one design section at a time. The owner decides each section's fields when building it; there is no separate handover note (ADR-0027).

## Note (7 Dec 2026, later)

Partly unparked by ADR-0031: Team, Careers, Catering, Banquet packages, Enquiries and Gallery. Dishes and the home layout stay parked here.
