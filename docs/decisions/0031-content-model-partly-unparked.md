---
status: Accepted
date: 2026-12-07
deciders: fasluolassery
requirements: []
issue: "#26"
---

# ADR-0031: Content model partly unparked, from the proposal's sections

## Context and problem

ADR-0007 parked the content model until the UI direction or the client's data was known. On 7 Dec 2026 the designer's proposal arrived (`docs/inputs/2026-12-07-proposal-home-page.md`), and the owner confirmed its sections are genuine. What a team member or a job opening *is* doesn't depend on the visual design, so those can be modelled now. How they look stays with the design.

## Decision

**Unparked now** (built one collection at a time, each with its own field decisions):

- Team members (Behind the Team, Meet Our Team page)
- Job openings (Careers, Careers page)
- Catering offerings
- Banquet packages
- Enquiries (reserve, catering, banquet forms)
- Gallery (restaurant images, event highlights)

**Still parked:**

- Signature dishes: until the client supplies real dish data (the real-data rule)
- Customer reviews: ADR-0030
- The home page layout: until the design exists

## Consequences

- Good: real progress without guessing at the design.
- Cost: the design may need extra fields later. Adding fields is cheap (MongoDB, ADR-0010).
