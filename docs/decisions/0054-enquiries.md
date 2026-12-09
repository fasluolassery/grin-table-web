---
status: Accepted
date: 2026-12-09
deciders: fasluolassery
requirements: [REQ-042, REQ-068, REQ-069, REQ-070, REQ-071, REQ-072]
issue: "#76"
---

# ADR-0054: Enquiries

## Context

v14 has one enquiry form for Catering and Banquet bookings ([input](../inputs/2026-12-09-home-page-v14.md)); today it only asks the visitor to call. ADR-0049 Q104a stores enquiries in the admin.

## Decision

Owner's choices, 9 Dec 2026:

- **The form is v14's.** Type (Catering or Banquet booking), event date, guests, name and mobile are required. Catering asks for an occasion (required) and a venue or area (optional); a banquet booking asks for its own occasion (required).
- **Q117 (a): the choices are three editable lists** (Guest ranges, Catering occasions, Banquet occasions), filled with v14's values. The type stays in code, because the form asks different questions for each. A choice an enquiry uses cannot be deleted.
- **Q113 (a): admins and editors see enquiries and change their status:** New, Called or Done, fixed in code because the admin filters by it. Every enquiry starts as New. The visitor's answers are kept as sent. **Only admins delete.** Enquiries are kept until someone deletes them. The public can send the form but never read it.
- **Q118 (a): Indian mobiles only:** 10 digits starting 6 to 9, with an optional +91 or 0; spaces and dashes are fine.
- **Q119 (a): the event date is today or later, India time,** when the enquiry is sent. A date that has since passed doesn't block changing the status.
- **Q113 (a), Q120 (a): spam protection.** A hidden trap field that people never see (a bot that fills it in is refused), and **at most 5 enquiries per hour from one connection**. Signed-in users aren't limited. To count, the CMS keeps a one-way fingerprint of the connection (never the address itself), which nobody can read.
- No drafts or versions: an enquiry is a message, not content.

## Consequences

- Email or WhatsApp alerts for new enquiries come later (ADR-0021).
- The limit relies on the hosting proxy's `x-forwarded-for` header; this is checked when hosting is chosen.
