# How work flows

1. **Decide.** A new choice gets an ADR (`Proposed`). The project owner accepts it before anyone acts on it (ADR-0001).
2. **Require.** New needs get a `REQ-NNN` line in `requirements.md`.
3. **Issue.** Open an issue with the Task, Bug or Decision form. Fill in the REQ and ADR ids.
   *Exception:* Dependabot PRs (`chore(deps): …`) link to no issue (ADR-0024). The owner still reviews and merges each one.
4. **Branch.** `type/issue-short-desc`, for example `feat/7-editor-role` (ADR-0012).
5. **Commit.** Conventional Commits, footer `Refs #N` (ADR-0008). Run `git config commit.template .gitmessage` once to get the template.
6. **PR.** The title is a Conventional Commit; the body uses the PR template and says `Closes #N`.
7. **CI** must pass. The owner reviews and **squash-merges** (ADR-0009).
8. **Trace.** Update `traceability.md`; mark the REQ `Done` when its test passes, in both `requirements.md` and `traceability.md`. CI runs `pnpm check:traceability` and fails if they disagree (ADR-0048).
