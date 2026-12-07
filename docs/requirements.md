# Requirements

Each requirement has a permanent id. Status: `Proposed` → `Accepted` (by the project owner) → `Done` (code merged and test passing), or `Parked` / `Dropped`.
The **Source** column says where it came from, so every requirement traces back to a person or a decision.

| ID | Requirement | Source | Status |
|---|---|---|---|
| REQ-001 | Our team and the client's staff can sign in to a web admin to manage site content. | Owner, 7 Dec 2026; ADR-0004 | Accepted |
| REQ-002 | An **admin** role (our team) can do everything, including managing users and settings. | ADR-0005 | Accepted |
| REQ-003 | An **editor** role (client staff) can create, edit and publish content, but cannot manage users or settings. | ADR-0005 | Accepted |
| REQ-004 | All access rules are defined in code in one module, so every permission change goes through a reviewed PR. | ADR-0006 | Accepted |
| REQ-005 | A media library stores photos and video for the site. | ADR-0007 | Accepted |
| REQ-006 | Media items carry alt text, so the site can meet accessibility needs. | Proposed by assistant, accepted by owner 7 Dec 2026 | Accepted |

Content requirements (locations, hours, pages, menu, events, reviews) are **parked** with ADR-0007.
