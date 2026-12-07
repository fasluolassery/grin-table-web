---
status: Accepted
date: 2026-12-07
deciders: fasluolassery
requirements: []
---

# ADR-0002: Everything stays local; only the CMS + frontend repo goes to GitHub

## Context and problem

The local `grin table/` folder holds years of mockup work (design versions 1 to 5, assets, client PDFs, AI art) in its own git history. The real product (CMS and later the frontend) needs a shared, online repo. The owner wants to manage everything from the one local folder, but only what is necessary should be online.

## Options considered

1. Push the whole local repo to GitHub
2. Move the mockup into a subfolder of one repo and push everything
3. **Nested repo**: the app is its own git repo inside the local folder, and only it is pushed

## Decision

Chosen option: **nested repo**.

```
grin table/              local only (git, never pushed): mockup, assets, client files
└── grin-table-web/      this repo → github.com/fasluolassery/grin-table-web (private)
```

- Repo name `grin-table-web`, **private**, under the owner's personal GitHub account for now. It may move to an organisation later.
- The outer folder's `.gitignore` excludes `grin-table-web/`, so the two histories never mix.
- The old mockup is **out of scope** for this repo: the new UI may be completely different.

## Consequences

- Good: no mockup history, client PDFs or large art online. A clean history from commit one.
- Cost: assets this app needs from the mockup must be copied in deliberately, never linked.

## Revisit when

The repo moves to an organisation (transfer the repo; update remotes and CODEOWNERS).
