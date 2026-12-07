# Traceability

How it links: **REQ** (why it's needed) → **ADR** (how we decided) → **Issue** (the work) → **PR / commit** (the change) → **Test** (the proof).

- Issues list REQ and ADR ids (issue forms ask for them).
- Commits and PRs reference the issue (`Refs #N` / `Closes #N`).
- Tests name the requirement they prove, for example `it('REQ-003: editor cannot open Users', …)`.

| REQ | ADR | Issue | PR | Test | State |
|---|---|---|---|---|---|
| REQ-001 | 0004, 0014 | #3 | #4 | `scaffold.int.spec.ts` › REQ-001 | Users collection with auth |
| REQ-002 | 0005, 0019 | #5 | #6 | `access.int.spec.ts` › REQ-002 | Done when merged |
| REQ-003 | 0005, 0019 | #5 | #6 | `access.int.spec.ts` › REQ-003 | Done when merged (settings: none exist yet) |
| REQ-004 | 0006, 0019 | #5 | #6 | `access.int.spec.ts` › REQ-004 | Done when merged |
| REQ-005 | 0007, 0014 | #3 | #4 | `scaffold.int.spec.ts` › REQ-005 | Media collection |
| REQ-006 | 0007, 0014 | #3 | #4 | `scaffold.int.spec.ts` › REQ-006 | Alt text required |
| REQ-007 | 0019 | #5 | #6 | `access.int.spec.ts` › REQ-007 | Done when merged |
| REQ-008 | 0019 | #5 | #6 | `access.int.spec.ts` › REQ-008 | Done when merged |
| REQ-009 | 0019 | #5 | #6 | `access.int.spec.ts` › REQ-009 | Done when merged |
| REQ-010 | 0019 | #5 | #6 | `access.int.spec.ts` › REQ-010 | Done when merged |
| REQ-011 | 0019 | #5 | #6 | `access.int.spec.ts` › REQ-011 | Done when merged |
| REQ-012 | 0019 | #5 | #6 | `access.int.spec.ts` › REQ-012 | Done when merged |
| REQ-013 | 0019 | #5 | #6 | `access.int.spec.ts` › REQ-013 | Done when merged |

Kept by hand for now. A CI script can generate this table from issues, PR bodies and test names later.
