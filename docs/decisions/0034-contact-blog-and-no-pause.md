---
status: Accepted
date: 2026-12-08
deciders: fasluolassery
requirements: []
issue: "#32"
---

# ADR-0034: Add Contact & Location and Blog / News; no pause for the UI

## Context and problem

ADR-0031 chose what content to model from the cropped 7 Dec screenshot, which showed only the home page (§3.2). On 8 Dec, pages 2–3 of the proposal arrived (`docs/inputs/2026-12-07-proposal-home-page.md`). Its page list (§3.1) has six pages, and two of them aren't in ADR-0031:

- **Contact & Location**: "Interactive map, opening hours, contact form, social media links"
- **Blog / News**: "Events, chef specials, culinary articles for SEO"

Separately, on 7 Dec the owner considered **pausing** the remaining collections (Careers, Catering, Banquet, Enquiries, Gallery) until the UI design arrives. The reasons were four open questions:

1. Do jobs get their own pages?
2. What is the banquet "booking widget"?
3. How does the gallery group images?
4. What does each enquiry form ask for?

The pause was never recorded. The rest of the proposal (pages 1 and 4–7) may never arrive, so waiting for it isn't a plan.

## Decision

Owner's choices, 8 Dec 2026:

1. **Add to the content that can be modelled now** (on top of ADR-0031's list):
   - **Site details** for Contact & Location: address, phone numbers, map location, opening hours, social links. One set of values for the whole site, not a list.
   - **Blog / News posts**: events, chef specials, articles.
2. **No pause.** Careers, Catering, Banquet, Enquiries and Gallery stay buildable now, as ADR-0031 says, because pages 2–3 answer most of the pause's reasons:
   1. Jobs: a Careers page with listings, descriptions and an online application form. Whether each job gets its own page is decided when Careers is built.
   2. Banquet: halls and private dining rooms with capacity and package highlights, and an **"Enquire for Availability"** button. It's an **enquiry, not live booking**.
   3. Gallery: interior, table settings, atmosphere, events.
   4. Form fields: still open; decided per form when Enquiries is built.
3. **Don't wait for pages 4–7.** Build on what we have. If they arrive and name a different technology or hosting, check them against ADR-0003 and ADR-0011 then.

Each collection still gets its own field decisions (ADR-0031, ADR-0032). Real values (hours, addresses) follow the real-data rule: anything unconfirmed stays empty until the client confirms it.

## Consequences

- Good: the content list now matches all six pages of the proposal.
- Good: work continues while the design is in progress.
- Cost: the design may need fields we didn't predict. Adding fields is cheap (ADR-0010).
- Risk: pages 4–7, if they ever arrive, could conflict with choices made here.
- Still parked: signature dishes (needs real dish data), reviews and testimonials (ADR-0030), the home page layout and hero slider (needs the design), email notifications for the forms (ADR-0021).
