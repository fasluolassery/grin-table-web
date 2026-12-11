# Decision log

One file per decision, in [MADR](https://adr.github.io/madr/) format. See ADR-0001 for the rules. Copy `0000-template.md` for a new one.

| ADR | Decision | Status |
|---|---|---|
| [0001](0001-record-decisions-with-madr.md) | Record every decision as a MADR file | Accepted |
| [0002](0002-local-workspace-only-app-on-github.md) | Everything local; only the CMS + frontend repo on GitHub | Accepted |
| [0003](0003-github-issues-and-actions.md) | GitHub Issues + GitHub Actions | Accepted |
| [0004](0004-payload-cms-single-nextjs-app.md) | Payload v3, one Next.js app at the repo root | Accepted |
| [0005](0005-roles-admin-and-editor.md) | Two roles: admin and editor | Accepted |
| [0006](0006-permissions-fixed-in-code.md) | Permissions fixed in code, in one file | Accepted |
| [0007](0007-content-model-parked.md) | Content model (only Users + Media for now) | Superseded by 0031 |
| [0008](0008-conventional-commits.md) | Conventional Commits, enforced by commitlint | Accepted |
| [0009](0009-branch-pr-squash-merge.md) | Branch + PR + squash merge | Accepted |
| [0010](0010-mongodb.md) | MongoDB | Accepted |
| [0011](0011-hosting-and-media-storage-parked.md) | Hosting, DB hosting, media storage | Parked |
| [0012](0012-repo-conventions.md) | Repo conventions: branches, labels, scopes, templates | Accepted |
| [0013](0013-pnpm.md) | pnpm | Accepted |
| [0014](0014-payload-blank-template.md) | Start from Payload's blank template | Accepted |
| [0015](0015-mongodb-docker-for-dev.md) | MongoDB in Docker for local development | Accepted |
| [0016](0016-lint-format-typescript-hooks.md) | ESLint, Prettier, strict TypeScript, Husky | Accepted |
| [0017](0017-vitest.md) | Vitest for tests, browser tests later | Accepted |
| [0018](0018-node-22.md) | Node 22 LTS | Superseded by 0025 |
| [0019](0019-roles-and-access-rules.md) | How roles and access rules work | Accepted |
| [0020](0020-traceability-table-by-hand.md) | Traceability table kept by hand; automation parked | Superseded by 0048 |
| [0021](0021-email-and-password-reset-parked.md) | Email and password reset | Parked |
| [0022](0022-admin-branding-parked.md) | Admin branding | Superseded by 0046 |
| [0023](0023-hosting-last-no-staging.md) | Hosting is the last step, with no staging environment | Accepted |
| [0024](0024-dependabot.md) | Automatic dependency updates with Dependabot | Accepted |
| [0025](0025-node-26.md) | Node 26 LTS | Accepted |
| [0026](0026-security-overrides.md) | Fix security alerts, using pnpm overrides for nested packages | Accepted |
| [0027](0027-no-handover-note.md) | No design-to-CMS handover note | Accepted |
| [0028](0028-contributor-onboarding-parked.md) | Contributor onboarding for the UI person | Closed (not needed) |
| [0029](0029-mongodb-majors-held.md) | Hold MongoDB major versions until hosting is decided | Accepted |
| [0030](0030-google-reviews-parked.md) | Showing the Google rating and reviews | Parked |
| [0031](0031-content-model-partly-unparked.md) | Content model partly unparked, from the proposal | Accepted |
| [0032](0032-content-collection-conventions.md) | Conventions for every content collection | Accepted |
| [0033](0033-team-members.md) | Team members collection | Accepted |
| [0034](0034-contact-blog-and-no-pause.md) | Add Contact & Location and Blog / News; no pause for the UI | Accepted |
| [0035](0035-job-openings.md) | Job openings collection (Careers) | Superseded by 0049 (removed) |
| [0036](0036-gallery.md) | Gallery: photos and editable categories | Accepted |
| [0037](0037-ci-import-map-check.md) | CI checks the admin import map | Accepted |
| [0038](0038-banquet.md) | Banquet: spaces and packages | Superseded by 0049 (removed) |
| [0039](0039-catering.md) | Catering services | Superseded by 0049 (removed) |
| [0040](0040-locations-and-site-details.md) | Locations and site details (Contact & Location) | Accepted |
| [0041](0041-blog.md) | Blog / News: posts and editable categories | Superseded by 0049 (removed) |
| [0042](0042-editable-dropdown-lists.md) | No hardcoded data in dropdowns | Accepted |
| [0043](0043-women-of-grin-table-and-reserve.md) | Women of Grin Table (team member tick); Reserve a table parked | Superseded by 0049 |
| [0044](0044-header.md) | Header: editable links, highlighted button and logo | Accepted |
| [0045](0045-footer.md) | Footer: Explore reuses header links; company name in Site details | Accepted |
| [0046](0046-admin-branding.md) | Admin branding: logo from Site details, brand colours, light and dark | Accepted |
| [0047](0047-content-safety.md) | Keeping content safe: files in use, upload limits, removing a post author | Accepted |
| [0048](0048-traceability-check.md) | Check traceability automatically in CI | Accepted |
| [0049](0049-v14-benchmark.md) | Jafer's v14 is the benchmark | Accepted |
| [0050](0050-home-page-settings.md) | Home page settings, and the choices for v14's new pieces | Accepted |
| [0051](0051-signature-dishes.md) | Signature dishes | Accepted |
| [0052](0052-event-videos.md) | Event videos | Accepted |
| [0053](0053-gallery-categories-v14.md) | Gallery categories follow v14 | Accepted |
| [0054](0054-enquiries.md) | Enquiries | Accepted |
| [0055](0055-import-v14-media.md) | Import v14's photos and videos | Accepted |
| [0056](0056-admin-dashboard-and-next.md) | New enquiries on the admin home page; what's next after v14 | Accepted |
| [0057](0057-hero-phone-and-image-sizes.md) | A hero for phones, and smaller copies of every photo | Accepted |
| [0058](0058-test-uploads-and-graphql.md) | Test uploads in their own folder; GraphQL off | Accepted |
| [0059](0059-public-repo.md) | The repo is public, for free CI | Accepted |
| [0060](0060-public-site.md) | The public site, in Next.js | Accepted |
| [0061](0061-polish-and-dynamic-cms.md) | UI polish and a fully dynamic CMS and page | Accepted |
| [0062](0062-one-restaurant-simpler-cms.md) | One restaurant, and a CMS shaped like the page | Accepted |
| [0063](0063-motion-within-speed-limits.md) | Polished motion, within hard speed limits | Accepted |
