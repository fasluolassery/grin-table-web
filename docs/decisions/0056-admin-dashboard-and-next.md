---
status: Accepted
date: 2026-12-09
deciders: fasluolassery
requirements: [REQ-074]
issue: "#81"
---

# ADR-0056: New enquiries on the admin home page; what's next after v14

## Context

With v14's content in the CMS (ADR-0049 to ADR-0055), the owner chose what comes next. Jafer's v15 (9 Dec 2026) only moved the kitchen video in line with the photo slider, so the CMS doesn't change for it.

## Decision

Owner's choices, 9 Dec 2026:

- **Q122: no separate guide for the frontend.** The owner writes the frontend.
- **Q124: the admin home page shows how many enquiries are New,** linking to the enquiries list filtered to New. It is highlighted in the brand colour while any are waiting.
- **Q125: alerts for new enquiries are parked** until the email question is settled (ADR-0021).
- **Q123: the hero gets a separate phone image:** decided in its own follow-up questions.

## Consequences

- The count is shown to everyone who can sign in (admins and editors both see enquiries, ADR-0054).
