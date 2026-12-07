---
status: Accepted
date: 2026-12-07
deciders: fasluolassery
requirements: [REQ-002, REQ-003, REQ-004, REQ-007, REQ-008, REQ-009, REQ-010, REQ-011, REQ-012, REQ-013]
issue: "#5"
---

# ADR-0019: How roles and access rules work

## Context and problem

ADR-0005 set two roles (admin, editor) and ADR-0006 put all access rules in code, in one module. This record settles the details, each decided by the owner (Q19 to Q26, 7 Dec 2026).

## Decision

| # | Question | Decision |
|---|---|---|
| Q19 | How a role is stored | One `role` field per user: `admin` or `editor` |
| Q20 | Who manages user accounts | **Admins only** create, edit and delete users. Admins can create **admins or editors**; there can be several admins. |
| Q21 | What an editor sees of Users | **Only their own account**: they can change their own name, email and password |
| Q22 | Who can change roles | **Admins only**. The `role` field is locked for editors, including on their own account. |
| Q23 | The first user | The user created on the "create first user" screen **always becomes admin**. Later accounts start as **editor** on the form, and an admin can set them to admin. |
| Q24 | Last admin | The **last remaining admin cannot be deleted or demoted** to editor. |
| Q25 | Editors and media | Editors (and admins) can **upload, edit and delete** media. |
| Q26 | Who can view media | **Anyone**, including the public: the website needs the images. |

**Where it lives:** all rules are in `src/access/` (ADR-0006). Collections import them and define none inline. Settings (Payload globals) will use `adminOnly` when they exist (REQ-003).

## Consequences

- Good: least privilege by default; no one can lock everyone out; an editor can't make themselves admin.
- Cost: an editor who forgets their password needs an admin, unless password-reset email is set up (email is not configured yet).
