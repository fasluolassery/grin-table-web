# Input: "Grintable_Proposal.pdf", §3.2 Home Page (screenshot)

**Received:** 7 Dec 2026, from the other designer, as one phone screenshot (WhatsApp). The original is kept in the local workspace: `client/2026-12-07-proposal-home-page-screenshot.jpeg`.
**Status:** information only. Nothing here is a requirement until the owner accepts it.

## Limits of this input

- It's **one screenshot of a PDF**, with the **right edge cut off**: most lines are missing their last words. The gaps below are marked `[…]`, with a likely reading only where it's obvious.
- It shows only **§3.2** and the start of **§4**. Sections 1–3.1 (likely the scope and the sitemap) and the rest of §4 are not visible.
- It's a **proposal**: it's not known whether the client has approved it.

## What it says

**3.2 Home Page — Detailed Specification.** "The Home Page is the most critical touchpoint an[d …] crafted for maximum visual impact and conversion:"

| Section | Text (as visible) | Likely meaning |
|---|---|---|
| Hero | "Full-width cinematic video/image s[…] dishes, and atmosphere — with a prominent "Rese[…]" | Video/image of food and space, with a prominent "Reserve [a table]" button |
| Signature Dishes | "Visually stunning showcase o[f …] photography, brief descriptions, and a Chef's Recom[mendation …]" | Featured dishes with photos, short descriptions, a chef's pick |
| Customer Reviews | "Dynamic review with reviewe[r …]" | Live reviews with reviewer details; fits the Google reviews study |
| Restaurant Images | "Curated photography sectio[n …] shots, event highlights — presented in a stylish ma[sonry?]" | Gallery of the space and events |
| Catering Services | "Visual highlight of catering of[ferings …] description, and a prominent "Enquire for Catering"" | Catering, with an enquiry call to action |
| Banquet Booking | "Quick booking widget for ban[quets …] information, package highlights, and a " Enquire fo[r …]"" | Banquet packages, with an enquiry or booking widget |
| Behind the Team | "Featured chef/team spotlight […] linking to the full "Meet Our Team" page" | Team teaser, plus a separate Team page |
| Careers | "Concise careers section listing current o[penings …] link directing to the full Careers page" | Job openings, plus a separate Careers page |

A table row above §3.2 (mostly hidden) mentions "Events, chef sp[ecials?] … [culin]ary art".

**4. Out of Scope.** "The following items are explicitly excluded from thi[s …] if needed:"
- Customer Relationship Management (CRM) systems
- Point-of-Sale (POS) system integration
- Online food ordering and delivery platform […] (cut off)

## What it would mean for the CMS (if accepted)

This is the first concrete signal for the parked content model (ADR-0007, ADR-0027).

- **A multi-page site**, not a single scrolling story: Home, Meet Our Team, Careers, and likely more.
- **Content editors would manage:** signature dishes (with a "chef's recommendation" flag), gallery images and events, catering offerings, banquet packages, team members, job openings.
- **Enquiry forms** (reserve, catering, banquet, maybe job applications): the CMS would store submissions and notify staff. That would likely **unpark email** (ADR-0021) and need spam protection.
- **Reviews:** live from Google, not stored (see `docs/research/google-reviews.md`).
- **Out of scope confirms the boundary:** no ordering, POS or CRM inside the CMS.

## Conflicts and open questions

1. **Dishes vs the real-data rule.** Earlier mockups avoided dish lists because nobody could confirm the current menu. Signature dishes need real names, descriptions and photos from the client.
2. **Design direction.** The proposal reads like a conventional restaurant site ("conversion", booking widgets), while the mockups were story-led. The new UI will settle that.
3. **Reserve and banquet "booking":** an enquiry form, or real table booking with availability? Real booking is a much larger system.
4. **Need the full PDF:** the sitemap, the other pages, the rest of "Out of scope", and whether the client approved it.
