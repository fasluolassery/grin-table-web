---
status: Accepted
date: 2026-12-08
deciders: fasluolassery
requirements: []
issue: "#38"
---

# ADR-0037: CI checks the admin import map

## Context and problem

Payload's admin loads some components (for example the rich-text editor) through a generated file, `src/app/(payload)/admin/importMap.js`. Dev mode regenerates it automatically, but nothing forced it to be committed. In #35 the job description became the first rich-text field and the file wasn't regenerated, so a production build's admin would have been missing the editor. It was caught by chance and fixed in #37.

## Decision

Owner's choice, 8 Dec 2026: **CI regenerates the import map and fails if the committed file differs.** The fix is to run `pnpm generate:importmap` and commit the result.

## Consequences

- Good: this kind of bug can't reach `main` again.
- Cost: a few seconds per CI run.
