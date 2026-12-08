# Input: "Grintable_Proposal.pdf" (pages 2–3 of 7)

**Received:**
- 7 Dec 2026, from the other designer: one cropped phone screenshot of §3.2 (`client/2026-12-07-proposal-home-page-screenshot.jpeg` in the local workspace).
- 8 Dec 2026: two full-width phone screenshots of **pages 2 and 3** (`client/2026-12-08-proposal-pages-2-3-a.jpeg` and `-b.jpeg`). These replace the cropped one: every line is now readable.

**Status:** information only. Nothing here is a requirement until the owner accepts it.

## Limits of this input

- We have **pages 2–3 of 7**. Page 1 (likely a cover) and **pages 4–7** (likely timeline, technology, pricing) are missing.
- It's a **proposal** by AINORAX Technologies to Grintable Restaurant, marked "Confidential". It's not known whether the client has signed it.
- The PDF spells the restaurant "Grintable"; the brand name is "Grin Table" (see `client/grin-table-data.md`).

## What it says

### 1. Executive Summary

A full-service website (strategy, design, development, launch) for "a premium online presence". Its aims: attract new diners, showcase signature dishes and catering, and build reputation "through authentic storytelling and customer reviews".

### 2. Project Overview & Objectives

- A visually immersive experience reflecting the ambiance and culinary philosophy
- Signature dishes with high-quality food photography and chef's commentary
- Authentic customer reviews and testimonials
- Professional photography: interiors, dining settings, events
- Catering services with a dedicated portfolio, packages and enquiry functionality
- "Seamless online banquet and event booking with capacity details and package highlights"
- The team: chefs, service staff, behind-the-scenes story
- A careers page to attract talent
- Fully responsive, mobile-first, fast

### 3.1 Website Pages & Feature Coverage (all marked "Included")

| Page / Module | Description |
|---|---|
| Home Page | Hero slider, signature dishes, reviews, gallery, catering CTA, booking |
| Meet the Team | Chef profiles, behind-the-scenes stories, team photography |
| Careers Page | Job listings with descriptions and online application form |
| About Us | Restaurant story, philosophy, awards, press features |
| Contact & Location | Interactive map, opening hours, contact form, social media links |
| Blog / News | Events, chef specials, culinary articles for SEO |

### 3.2 Home Page: Detailed Specification

| Section | Text |
|---|---|
| Hero | Full-width cinematic **video/image slider** showcasing restaurant ambiance, signature dishes, and atmosphere, with a prominent **"Reserve a Table"** call-to-action button |
| Signature Dishes | Visually stunning showcase of **6–8 hero dishes** with professional food photography, brief descriptions, and a **Chef's Recommendation badge** on selected items |
| Customer Reviews | Dynamic review with **reviewer names**, and **authentic testimonials** |
| Restaurant Images | Curated photography: **interior design, table settings, atmospheric shots, event highlights**, in a stylish **masonry or lightbox** gallery |
| Catering Services | Visual highlight of catering offerings with **service category icons**, a brief description, and a prominent **"Enquire for Catering"** button |
| Banquet Booking | Quick booking widget for **banquet halls and private dining rooms**, with **capacity information, package highlights**, and an **"Enquire for Availability"** button |
| Behind the Team | Featured chef/team spotlight with **portrait image, name, role, and brief bio**, linking to the full "Meet Our Team" page |
| Careers | Concise section listing current open positions with **job titles** and a **"Join Our Team"** link to the full Careers page |

### 4. Out of Scope

Explicitly excluded (would need a separate engagement): CRM; POS integration; online food ordering or delivery; mobile apps (iOS/Android); delivery integrations (Zomato, Swiggy, Talabat, etc.); inventory or kitchen management; loyalty programme or gift cards; ongoing social media management or paid content creation.

## What it would mean for the CMS (if accepted)

- **Six pages**: Home, Meet the Team, Careers, About Us, Contact & Location, Blog / News.
- **Content editors would manage:** hero slides (video or image), signature dishes (with a chef's-pick badge), testimonials, gallery images (with categories), catering offerings (with icons), banquet spaces and packages (with capacity), team members, job openings, blog/news posts, awards and press, and site-wide details (address, hours, phones, social links).
- **Five public forms:** reserve a table, catering enquiry, banquet availability enquiry, contact, job application (with a CV upload). The CMS stores submissions; staff would need notifying, which points to email (ADR-0021).
- **Banquet is an enquiry, not live booking:** the button says "Enquire for Availability". (§2 says "seamless online booking", but §3.2 describes an enquiry.)
- **Reviews may be partly stored:** "authentic testimonials" could be quotes kept in the CMS, alongside live Google reviews (ADR-0030).
- **Out of scope confirms the boundary:** no ordering, POS, CRM, loyalty or delivery inside the CMS.

## Open questions

1. **Pages 1 and 4–7.** Do they name a technology, CMS or hosting? If so, check them against ADR-0003 (Payload) and ADR-0011.
2. **Is the proposal signed** as it stands?
3. **Dishes and the real-data rule:** the 6–8 dishes need real names, descriptions and photos from the client.
4. **Reserve a Table:** an enquiry form like banquet, a phone/WhatsApp link, or a third-party booking service? Real availability booking is a much larger system.
5. **Testimonials vs Google reviews:** stored, live, or both?
6. **Job applications:** where CVs are kept, who can see them, and for how long (personal data).
