# Traceability

How it links: **REQ** (why it's needed) → **ADR** (how we decided) → **Issue** (the work) → **PR / commit** (the change) → **Test** (the proof).

- Issues list REQ and ADR ids (issue forms ask for them).
- Commits and PRs reference the issue (`Refs #N` / `Closes #N`).
- Tests name the requirement they prove, for example `it('REQ-003: editor cannot open Users', …)`.

| REQ | ADR | Issue | PR | Test | State |
|---|---|---|---|---|---|
| REQ-001 | 0004, 0014 | #3 | – | `scaffold.int.spec.ts` › REQ-001 | Users collection with auth |
| REQ-002 | 0005 | – | – | – | Not started |
| REQ-003 | 0005 | – | – | – | Not started |
| REQ-004 | 0006 | – | – | – | Not started |
| REQ-005 | 0007, 0014 | #3 | – | `scaffold.int.spec.ts` › REQ-005 | Media collection |
| REQ-006 | 0007, 0014 | #3 | – | `scaffold.int.spec.ts` › REQ-006 | Alt text required |

Kept by hand for now. A CI script can generate this table from issues, PR bodies and test names later.
