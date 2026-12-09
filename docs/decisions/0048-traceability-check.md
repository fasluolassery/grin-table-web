---
status: Accepted
date: 2026-12-09
deciders: fasluolassery
requirements: [REQ-058]
issue: "#62"
---

# ADR-0048: Check traceability automatically in CI

Supersedes [ADR-0020](0020-traceability-table-by-hand.md).

## Context

ADR-0020 kept the traceability table by hand and parked automation until there were "more than about 30 requirements". There are now 57. The owner approved the check on 9 Dec 2026.

## Decision

A CI step, `pnpm check:traceability`, fails the build when:

- a requirement has no row in `docs/traceability.md` (or more than one), or a row names a requirement that doesn't exist;
- a row's test file doesn't exist, or has no `describe`/`it` title with that REQ id;
- a requirement marked Done (or a row marked Done) names no test, unless the row starts with `Manual:` (for things only a person can check, like colours);
- a test title names a REQ id that doesn't exist;
- a requirement and its row disagree about Done (`Done` in one, anything else in the other).

The table is still written by hand: the check only says when it's wrong. The check itself has tests (REQ-058).

## Consequences

- Good: a requirement can't be added, built or removed without the table and tests following.
- After a PR merges, its requirements are flipped from Accepted / "Done when merged" to Done **in both files together**, or CI fails. This was already the habit.
