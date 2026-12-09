---
status: Accepted
date: 2026-12-09
deciders: fasluolassery
requirements: [REQ-054, REQ-055, REQ-056, REQ-057]
issue: "#60"
---

# ADR-0047: Keeping content safe: files in use, upload limits, removing a post author

## Context

Media accepted any file of any size, a file could be deleted while the site still used it (leaving a broken picture), and deleting a team member left their posts pointing at nobody (found in #51).

## Decision

Owner's choices, 9 Dec 2026:

- **Q91 (a): a file in use can't be deleted.** The message says who uses it ("1 banquet space, 2 posts and Site details use this file. Remove it from them first."). It checks all 11 places a file can be used: team member photos, gallery photos, banquet space photos, catering icons and photos, post cover and SEO images, **images inside post text**, platform icons, and the Site details logos. Drafts count: an unpublished edit that uses the file blocks the delete too.
- **Q92 (a): Media accepts** JPEG, PNG, WebP, AVIF, GIF and SVG images, and MP4 and WebM videos. The file's content is checked, not only its name.
- **Q93 (a): at most 10 MB for an image and 100 MB for a video.** Anything over 100 MB is stopped before it's read.
- **Q94 (a): SVG files are cleaned on upload** with DOMPurify: scripts, event handlers and embedded outside content are removed. (Payload also refuses an SVG it still finds harmful.)
- **Q95 (a): deleting a team member clears them as author** on their posts, live and newest draft. The posts stay published; nothing is republished and no version is added.

## Consequences

- Good: no broken pictures from a deleted file; no oversized or unexpected files; no hidden code in SVGs.
- Older versions in a post's history aren't checked; restoring a very old version could point at a deleted file or member.
- Two packages added: `dompurify` and `jsdom` (the cleaner needs a browser-like document on the server).
- **Tests now run in Node** rather than a simulated browser, like the real server: Payload's file type check fails in the simulated browser. Tests that need a video use a real 941-byte MP4 (`tests/fixtures/tiny.mp4`).
