---
status: Accepted
date: 2026-12-07
deciders: fasluolassery
requirements: [REQ-014, REQ-015, REQ-016]
issue: "#26"
---

# ADR-0032: Conventions for every content collection

## Context and problem

Every content collection faces the same few choices. Settling them once means each collection just follows them.

## Decision

Owner's choices, 7 Dec 2026:

| # | Question | Decision |
|---|---|---|
| Q32 | Drafts | **Drafts on.** Editors save drafts and press Publish. Payload keeps a **version history** of every change (who, what, when), with restore. **The public only ever sees published content.** |
| Q33 | Languages | **English only.** No localization setup. |
| Q34 | Ordering | **Drag-to-reorder** in the admin, only in collections where order matters (decided per collection). |
| Q35 | Web addresses | A readable address field (e.g. `/careers/head-chef`), generated from the title and editable, **only for items that get their own page** (decided per collection). |

Access follows ADR-0019: admins and editors create, edit, publish and delete content; the rule that hides drafts from the public lives in `src/access` (ADR-0006).

## Consequences

- Good: client staff can prepare content safely; the history fits the traceability goal (ADR-0001).
- **Cost of Q33:** adding Malayalam (or any language) later means reworking each collection's text fields and moving their existing data. Chosen knowingly.
