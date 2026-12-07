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
| REQ-007 | Each user has exactly one role: `admin` or `editor`. | ADR-0019 Q19 | Accepted |
| REQ-008 | Only admins can create, edit and delete user accounts; they can create admins and editors. Editors can see and edit only their own account (name, email, password). | ADR-0019 Q20, Q21 | Accepted |
| REQ-009 | Only admins can set or change a user's role; editors cannot, even on their own account. | ADR-0019 Q22 | Accepted |
| REQ-010 | The first user ever created becomes admin; later users start as editor unless an admin picks admin. | ADR-0019 Q23 | Accepted |
| REQ-011 | The last remaining admin cannot be deleted or demoted. | ADR-0019 Q24 | Accepted |
| REQ-012 | Signed-in users (admins and editors) can upload, edit and delete media. | ADR-0019 Q25 | Accepted |
| REQ-013 | Anyone, including the public, can view media. | ADR-0019 Q26 | Accepted |

Content requirements (locations, hours, pages, menu, events, reviews) are **parked** with ADR-0007.
