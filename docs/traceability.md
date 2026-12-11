# Traceability

How it links: **REQ** (why it's needed) → **ADR** (how we decided) → **Issue** (the work) → **PR / commit** (the change) → **Test** (the proof).

- Issues list REQ and ADR ids (issue forms ask for them).
- Commits and PRs reference the issue (`Refs #N` / `Closes #N`).
- Tests name the requirement they prove, for example `it('REQ-003: editor cannot open Users', …)`.

| REQ | ADR | Issue | PR | Test | State |
|---|---|---|---|---|---|
| REQ-001 | 0004, 0014 | #3 | #4 | `scaffold.int.spec.ts` › REQ-001 | Done |
| REQ-002 | 0005, 0019 | #5 | #6 | `access.int.spec.ts` › REQ-002 | Done |
| REQ-003 | 0005, 0019 | #5 | #6 | `access.int.spec.ts` › REQ-003 | Done |
| REQ-004 | 0006, 0019 | #5 | #6 | `access.int.spec.ts` › REQ-004 | Done |
| REQ-005 | 0007, 0014 | #3 | #4 | `scaffold.int.spec.ts` › REQ-005 | Done |
| REQ-006 | 0007, 0014 | #3 | #4 | `scaffold.int.spec.ts` › REQ-006 | Done |
| REQ-007 | 0019 | #5 | #6 | `access.int.spec.ts` › REQ-007 | Done |
| REQ-008 | 0019 | #5 | #6 | `access.int.spec.ts` › REQ-008 | Done |
| REQ-009 | 0019 | #5 | #6 | `access.int.spec.ts` › REQ-009 | Done |
| REQ-010 | 0019 | #5 | #6 | `access.int.spec.ts` › REQ-010 | Done |
| REQ-011 | 0019 | #5 | #6 | `access.int.spec.ts` › REQ-011 | Done |
| REQ-012 | 0019 | #5 | #6 | `access.int.spec.ts` › REQ-012 | Done |
| REQ-013 | 0019 | #5 | #6 | `access.int.spec.ts` › REQ-013 | Done |
| REQ-014 | 0032, 0033 | #26, #28 | #29 | `drafts.int.spec.ts` › REQ-014 | Done |
| REQ-015 | 0032, 0033 | #26, #28 | #29 | `drafts.int.spec.ts` › REQ-015 | Done |
| REQ-016 | 0032, 0033 | #26, #28 | #29 | `drafts.int.spec.ts` › REQ-016 | Done |
| REQ-017 | 0033, 0042 | #28 | #29 | `team.int.spec.ts` › REQ-017 | Done |
| REQ-018 | 0035, 0042 | #34 | #35 | Removed (ADR-0049) | Dropped |
| REQ-019 | 0035 | #34 | #35 | Removed (ADR-0049) | Dropped |
| REQ-020 | 0035 | #34 | #35 | Removed (ADR-0049) | Dropped |
| REQ-021 | 0036, 0062 | #36, #50 | #37, #51 | Removed (ADR-0062) | Dropped |
| REQ-022 | 0036, 0062 | #36 | #37 | Removed (ADR-0062) | Dropped |
| REQ-023 | 0036, 0053, 0062 | #36, #74 | #37, #75 | Removed (ADR-0062) | Dropped |
| REQ-024 | 0036, 0062 | #36 | #37 | Removed (ADR-0062) | Dropped |
| REQ-025 | 0038, 0042 | #40 | #41 | Removed (ADR-0049) | Dropped |
| REQ-026 | 0038 | #40, #50 | #41, #51 | Removed (ADR-0049) | Dropped |
| REQ-027 | 0038 | #40 | #41 | Removed (ADR-0049) | Dropped |
| REQ-028 | 0039 | #42 | #43 | Removed (ADR-0049) | Dropped |
| REQ-029 | 0039 | #42 | #43 | Removed (ADR-0049) | Dropped |
| REQ-030 | 0040, 0042, 0062 | #44 | #45 | Removed (ADR-0062) | Dropped |
| REQ-031 | 0040 | #44 | #45 | `restaurant.int.spec.ts` › REQ-031 | Done |
| REQ-032 | 0040 | #44 | #45 | `restaurant.int.spec.ts` › REQ-032 | Done |
| REQ-033 | 0040, 0042 | #44 | #45 | `restaurant.int.spec.ts` › REQ-033 | Done |
| REQ-034 | 0040 | #44 | #45 | `restaurant.int.spec.ts` › REQ-034 | Done |
| REQ-035 | 0041 | #46, #50 | #47, #51 | Removed (ADR-0049) | Dropped |
| REQ-036 | 0041 | #46 | #47 | Removed (ADR-0049) | Dropped |
| REQ-037 | 0041 | #46 | #47 | Removed (ADR-0049) | Dropped |
| REQ-038 | 0041 | #46 | #47 | Removed (ADR-0049) | Dropped |
| REQ-039 | 0041 | #46 | #47 | Removed (ADR-0049) | Dropped |
| REQ-040 | 0041 | #46 | #47 | Removed (ADR-0049) | Dropped |
| REQ-041 | 0041 | #46, #50 | #47, #51 | Removed (ADR-0049) | Dropped |
| REQ-042 | 0042 | #48 | #49 | `lists.int.spec.ts` › REQ-042 | Done |
| REQ-043 | 0042 | #48 | #49 | `lists.int.spec.ts` › REQ-043 | Done |
| REQ-044 | 0042 | #48 | #49 | `lists.int.spec.ts` › REQ-044 | Done |
| REQ-045 | 0042 | #48 | #49 | `lists.int.spec.ts` › REQ-045 | Done |
| REQ-046 | 0044 | #54 | #55 | `header.int.spec.ts` › REQ-046 | Done |
| REQ-047 | 0044 | #54 | #55 | `header.int.spec.ts` › REQ-047 | Done |
| REQ-048 | 0044 | #54 | #55 | `header.int.spec.ts` › REQ-048 | Done |
| REQ-049 | 0044 | #54 | #55 | `header.int.spec.ts` › REQ-049 | Done |
| REQ-050 | 0045 | #56 | #57 | `restaurant.int.spec.ts` › REQ-050 | Done |
| REQ-051 | 0046 | #58 | #59 | `admin-branding.int.spec.ts` › REQ-051 | Done |
| REQ-052 | 0046 | #58 | #59 | `admin-branding.int.spec.ts` › REQ-052 | Done |
| REQ-053 | 0046 | #58 | #59 | Manual: the owner viewed it in light and dark mode (9 Dec 2026) | Done |
| REQ-054 | 0047 | #60 | #61 | `media-safety.int.spec.ts` › REQ-054 | Done |
| REQ-055 | 0047 | #60 | #61 | `media-safety.int.spec.ts` › REQ-055 | Done |
| REQ-056 | 0047 | #60 | #61 | `media-safety.int.spec.ts` › REQ-056 | Done |
| REQ-057 | 0047 | #60 | #61 | Removed (ADR-0049) | Dropped |
| REQ-058 | 0048 | #62 | #63 | `traceability.int.spec.ts` › REQ-058 | Done |
| REQ-059 | 0046 | #64 | #65 | `admin-branding.int.spec.ts` › REQ-059 | Done |
| REQ-060 | 0050 | #68 | #69 | `home-page.int.spec.ts` › REQ-060 | Done |
| REQ-061 | 0050 | #68 | #69 | `home-page.int.spec.ts` › REQ-061 | Done |
| REQ-062 | 0050 | #68 | #69 | `home-page.int.spec.ts` › REQ-062 | Done |
| REQ-063 | 0050 | #68 | #69 | `home-page.int.spec.ts` › REQ-063 | Done |
| REQ-064 | 0051 | #70 | #71 | `dishes.int.spec.ts` › REQ-064 | Done |
| REQ-065 | 0051 | #70 | #71 | `dishes.int.spec.ts` › REQ-065 | Done |
| REQ-066 | 0052 | #72 | #73 | `photos-videos.int.spec.ts` › REQ-066 | Done |
| REQ-067 | 0052 | #72 | #73 | `photos-videos.int.spec.ts` › REQ-067 | Done |
| REQ-068 | 0054 | #76 | #77 | `enquiries.int.spec.ts` › REQ-068 | Done |
| REQ-069 | 0054 | #76 | #77 | `enquiries.int.spec.ts` › REQ-069 | Done |
| REQ-070 | 0054 | #76 | #77 | `enquiries.int.spec.ts` › REQ-070 | Done |
| REQ-071 | 0054 | #76 | #77 | `enquiries.int.spec.ts` › REQ-071 | Done |
| REQ-072 | 0054 | #76 | #77 | `enquiries.int.spec.ts` › REQ-072 | Done |
| REQ-073 | 0055 | #78 | #79 | `v14-media.int.spec.ts` › REQ-073 | Done |
| REQ-074 | 0056 | #81 | #82 | `new-enquiries.int.spec.ts` › REQ-074 | Done |
| REQ-075 | 0057 | #83 | #84 | `home-page.int.spec.ts` › REQ-075 | Done |
| REQ-076 | 0057 | #83 | #84 | `media-sizes.int.spec.ts` › REQ-076 | Done |
| REQ-077 | 0058 | #85 | #86 | `housekeeping.int.spec.ts` › REQ-077 | Done |
| REQ-078 | 0058 | #85 | #86 | `housekeeping.int.spec.ts` › REQ-078 | Done |
| REQ-079 | 0060 | #92 | #102–#112 | Manual: whole page compared with v15 at 1280, 1024 and 390 (10 Dec) | Done |
| REQ-080 | 0060 | #92 | #102–#112 | Manual: whole page compared with v15 at 1280, 1024 and 390 (10 Dec) | Done |
| REQ-081 | 0060 | #90 | #101 | `page-words.int.spec.ts` › REQ-081 | Done |
| REQ-082 | 0060 | #91, #103 | #100 | `brand-marks.int.spec.ts` › REQ-082 | Done |
| REQ-083 | 0060 | #91 | #100, #102 | `brand-marks.int.spec.ts` › REQ-083 (the page's animation and header: checked by hand in #102) | Done |
| REQ-084 | 0060 | #92 | #102 | Manual: on the production build, a changed header link showed on the next visit, and the restored one after (9 Dec 2026) | Done |
| REQ-085 | 0060 | #93 | #105, #106 | Manual: checked in the browser at phone and desktop widths | Done |
| REQ-086 | 0060 | #92 | #102 | Manual: the page loads both fonts from the site itself, no Google requests (9 Dec 2026) | Done |
| REQ-087 | 0060 | #97 | #109, #111 | Manual: sent a catering and a banquet enquiry, and checked the errors | Done |
| REQ-088 | 0060 | #92 | #102, #106–#109 | Manual: compared side by side with v15 | Done |
| REQ-089 | 0060 | #103 | #104 | `home-page.int.spec.ts` › REQ-089 | Done |
| REQ-090 | 0060, 0062 | #95 | #107 | Removed (ADR-0062) | Dropped |
| REQ-091 | 0060 | #110 | #111 | `enquiries.int.spec.ts` › REQ-091 | Done |
| REQ-092 | 0061 | #115 | #128 | `cms-tidy.int.spec.ts` › REQ-092 | Done |
| REQ-093 | 0061 | #116 | #130 | `home-page.int.spec.ts` › REQ-093; `enquiries.int.spec.ts` › REQ-093 | Done |
| REQ-094 | 0061 | #117 | #131 | `home-page.int.spec.ts` › REQ-094; `header.int.spec.ts` › REQ-094 | Done |
| REQ-095 | 0061 | #118 | #132 | `enquiries.int.spec.ts` › REQ-095 | Done |
| REQ-096 | 0061 | #119 | #133–#136 | `home-page.int.spec.ts` › REQ-096; `polish.int.spec.ts` › REQ-096; Manual: screenshots at 1440 and 390 in the PR | Done |
| REQ-097 | 0061 | #120 | | `home-page.int.spec.ts` › REQ-097 | Planned |
| REQ-098 | 0061 | #121 | #140 | `preview.int.spec.ts` › REQ-098; Manual: the live preview panel in the CMS, checked in the PR | Done |
| REQ-099 | 0061 | #122 | #146 | `seo.int.spec.ts` › REQ-099; Manual: robots.txt, sitemap.xml and the robots tag on a build with SITE_URL set, checked in the PR | Done |
| REQ-100 | 0061 | #123 | #161 | `status-pages.int.spec.ts` › REQ-100; Manual: the three pages on a production build, phone and laptop, in the PR | Done |
| REQ-101 | 0061 | #124 | #163 | `home.e2e.spec.ts` › REQ-101; `enquiry.e2e.spec.ts` › REQ-101; `status-pages.e2e.spec.ts` › REQ-101; Manual: the Browser checks job in CI, and rules broken on purpose, in the PR | Done |
| REQ-102 | 0061 | #125 | #165 | `privacy.int.spec.ts` › REQ-102; `privacy.e2e.spec.ts` › REQ-102; Manual: the page on a phone, in the PR | Done |
| REQ-103 | 0061 | #126 | #166, #167 | `link-checks.int.spec.ts` › REQ-103; Manual: the warning in the Header admin, typed on a scratch database, in the PR | Done |
| REQ-104 | 0061 | #137 | #138 | `home-page.int.spec.ts` › REQ-104; `polish.int.spec.ts` › REQ-096; Manual: screenshots at 1440 and 390 in the PR | Done |
| REQ-105 | 0061 | #142 | #148 | `structured-data.int.spec.ts` › REQ-105; Manual: the JSON-LD on the page with a test name, checked in the PR | Done |
| REQ-106 | 0061 | #143 | #152 | `search-tools.int.spec.ts` › REQ-106; Manual: the preview in the CMS and the card, screenshots in the PR | Done |
| REQ-107 | 0061 | #144 | #154, #157 | `onpage.int.spec.ts` › REQ-107; Manual: Lighthouse on a production build, scores in the PR | Done |
| REQ-108 | 0061 | #145 | #159 | Manual: `docs/seo-off-page.md` against the CMS details, in the PR | Done |
| REQ-109 | 0061 | #149 | #150 | `address.int.spec.ts` › REQ-109; `restaurant.int.spec.ts` › REQ-111 | Done |
| REQ-110 | 0061 | #155 | #156 | Manual: the Lighthouse job in CI, and a raised bar failing it locally, in the PR | Done |
| REQ-111 | 0062 | #170 | #176 | `restaurant.int.spec.ts` › REQ-111; `structured-data.int.spec.ts` › REQ-111; Manual: the move on the local database, and the page before and after, in the PR | Done |
| REQ-112 | 0062 | #171 | #177 | `dishes.int.spec.ts` › REQ-112; `link-checks.int.spec.ts` › REQ-112; Manual: the move on the local database, and the page before and after, in the PR | Done |
| REQ-113 | 0062 | #172 | #178 | `team.int.spec.ts` › REQ-113; `link-checks.int.spec.ts` › REQ-113; Manual: the move on the local database, and the page before and after, in the PR | Done |
| REQ-114 | 0062 | #173 | #179 | `photos-videos.int.spec.ts` › REQ-114; Manual: the move on the local database, and the page before and after, in the PR | Done |
| REQ-115 | 0062 | #174 | #180 | `menu.int.spec.ts` › REQ-115; Manual: screenshots of the menu, Settings folded and open, in the PR | Done |
| REQ-116 | 0063 | #185 | #190 | `speed-limits.int.spec.ts` › REQ-116; `home.e2e.spec.ts` › REQ-116; Manual: the Lighthouse job in CI, and a tighter limit failing it locally, in the PR | Done |
| REQ-117 | 0063 | #186 | #191 | `speed.e2e.spec.ts` › REQ-117; Manual: a slowed menu button failing it, in the PR | Done |
| REQ-118 | 0063 | #186 | #191 | `speed.e2e.spec.ts` › REQ-118; `media-sizes.int.spec.ts` › REQ-118; Manual: a long veil, eager photos and the full-size hero failing it, in the PR | Done |
| REQ-119 | 0063 | #187 | #192 | `motion-rules.int.spec.ts` › REQ-119; `home.e2e.spec.ts` › REQ-119; Manual: every element's timing before and after, identical, in the PR | Done |
| REQ-120 | 0063 | #194 | #202 | Removed (replaced by REQ-127) | Dropped |
| REQ-121 | 0063 | #195 | #203 | `home.e2e.spec.ts` › REQ-121; Manual: scroll a phone and a laptop | Done |
| REQ-122 | 0063 | #196 | #204 | `home.e2e.spec.ts` › REQ-122; `speed.e2e.spec.ts` › REQ-118; Manual: scroll a phone and a laptop | Done |
| REQ-123 | 0063 | #197 | #205 | `home.e2e.spec.ts` › REQ-123; Manual: close the menu on a phone; open the privacy page | Done |
| REQ-124 | 0063 | #198 | #206 | `home.e2e.spec.ts` › REQ-124; `motion-rules.int.spec.ts` › REQ-119; Manual: hover and press on a laptop, press on a phone | Done |
| REQ-125 | 0063 | #199 | #207 | `home.e2e.spec.ts` › REQ-125; Manual: swipe a carousel on a phone | Done |
| REQ-126 | 0063 | #200 | #208 | `enquiry.e2e.spec.ts` › REQ-126; Manual: send the form empty, then filled in | Done |
| REQ-127 | 0063 | #212 | #213 | `veil.int.spec.ts` › REQ-127; `speed.e2e.spec.ts` › REQ-118; Manual: the opening filmed on a phone and a laptop, in the PR | Planned |

Kept by hand: every PR updates it (ADR-0020). Automation is parked until the triggers in ADR-0020.
