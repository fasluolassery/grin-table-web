---
status: Accepted
date: 2026-12-07
issue: "#1"
deciders: fasluolassery
requirements: []
---

# ADR-0012: Repo conventions: branches, labels, scopes, IDs, templates

## Context and problem

ADR-0003, 0008 and 0009 need small conventions to work. They were proposed in one batch so they could be reviewed together.

## Decision

Accepted by the owner as proposed, 7 Dec 2026.

**IDs**
- Requirements: `REQ-NNN` in `docs/requirements.md`. Never reused, never renumbered.
- Decisions: `ADR-NNNN` (file number).

**Branch names:** `type/issue-short-desc`, for example `chore/1-repo-governance`, `feat/7-editor-role`.

**Commit scopes:** `cms`, `web` (frontend), `access`, `db`, `ci`, `docs`, `deps`, `repo`. Scope is optional.

**Commit footer:** `Refs #N` (work towards an issue) or `Closes #N` (finishes it).

**Labels**
- type: `type:feature`, `type:bug`, `type:chore`, `type:docs`, `type:decision`
- area: `area:cms`, `area:web`, `area:ci`, `area:docs`
- status: `status:blocked`, `status:parked`, `status:needs-decision`
- GitHub's default labels are removed, so there's one way to label things.

**Issue forms:** Task, Bug, Decision (proposes a new ADR). Blank issues off, so every issue carries REQ/ADR fields.

**PR template:** linked issue, REQ/ADR ids, what changed, how it was tested, checklist.

**CI on every PR:** PR title lint + commit message lint (commitlint). Build, typecheck and tests are added when the Payload app exists.

**CODEOWNERS:** `* @fasluolassery` for now. Frontend paths go to the UI owner once their handle is known.

## Consequences

- Good: everything has one obvious way.
- Cost: any change to these later is a new ADR.
