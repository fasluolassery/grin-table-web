# Traceability

How it links: **REQ** (why it's needed) → **ADR** (how we decided) → **Issue** (the work) → **PR / commit** (the change) → **Test** (the proof).

- Issues list REQ and ADR ids (issue forms ask for them).
- Commits and PRs reference the issue (`Refs #N` / `Closes #N`).
- Tests name the requirement they prove, for example `it('REQ-003: editor cannot open Users', …)`.

| REQ | ADR | Issue | PR | Test | State |
|---|---|---|---|---|---|
| REQ-001 | 0004 | – | – | – | Not started |
| REQ-002 | 0005 | – | – | – | Not started |
| REQ-003 | 0005 | – | – | – | Not started |
| REQ-004 | 0006 | – | – | – | Not started |
| REQ-005 | 0007 | – | – | – | Not started |
| REQ-006 | 0007 | – | – | – | Not started |

Kept by hand for now. A CI script can generate this table from issues, PR bodies and test names later.
