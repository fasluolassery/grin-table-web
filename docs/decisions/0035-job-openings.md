---
status: Superseded by ADR-0049 (removed)
date: 2026-12-08
deciders: fasluolassery
requirements: [REQ-014, REQ-015, REQ-018, REQ-019, REQ-020]
issue: "#34"
---

# ADR-0035: Job openings collection (Careers)

> **Removed (9 Dec 2026), [ADR-0049](0049-v14-benchmark.md):** Job openings aren't in v14, the benchmark, so the code was deleted. Kept for history.

> **Partly changed by [ADR-0042](0042-editable-dropdown-lists.md):** dropdown options are editable lists, not fixed in code.

## Context and problem

The proposal has a Careers page ("job listings with descriptions and online application form") and a home page Careers section ("current open positions with job titles and a 'Join Our Team' link"). See `docs/inputs/2026-12-07-proposal-home-page.md`. ADR-0031 and ADR-0034 made Careers buildable now.

## Decision

Owner's choices, 8 Dec 2026:

| # | Question | Decision |
|---|---|---|
| Q42 | Fields | **Job title** (required), **team** (required: Kitchen, Service or Management, same as Team members), **job type** (required: Full-time or Part-time), **description** (required, formatted text for duties and requirements), **how to apply** (optional short text), **closing date** (optional) |
| Q43 | Its own page per job | **Open.** Decided when the design arrives. No web address field for now; adding one later is a small change, filled in from the saved titles |
| Q44 | After the closing date | **Hidden from the public automatically**, kept in the admin to reuse |
| Q45 | Online application form | **Later, with the other forms** (Enquiries). CVs are personal data and need email (ADR-0021). Until then, "how to apply" text covers it |
| Q46 | Order | **Newest first**, no dragging. Can switch to drag-to-reorder later (one setting, no data lost) |

From ADR-0032: drafts with version history. Admins and editors manage openings (ADR-0019).

## Consequences

- Good: openings close themselves; nobody has to remember to unpublish.
- Note: "closing date" means the opening is **visible through the whole closing day, in India time** (Asia/Kolkata), and hidden from the next day.
- Note: openings without a closing date stay visible until someone unpublishes them.
- Still open: Q43, and the application form (Q45).
