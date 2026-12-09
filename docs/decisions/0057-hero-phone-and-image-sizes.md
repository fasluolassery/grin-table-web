---
status: Accepted
date: 2026-12-09
deciders: fasluolassery
requirements: [REQ-075, REQ-076]
issue: "#83"
---

# ADR-0057: A hero for phones, and smaller copies of every photo

## Context

ADR-0056 left Q123 open: the owner wants the hero to have a separate phone image. v14 also serves each photo at two widths (560 and 1000 pixels) so phones load less; the CMS stored only the original.

## Decision

Owner's choices, 9 Dec 2026:

- **Q123.1 (a): the phone version is optional.** When it's empty, phones show the main hero.
- **Q123.2 (a): it can be an image or a video;** a phone video needs its own still image (images only), like the main hero (REQ-061). A file it uses cannot be deleted.
- **Q123.3 (a): the CMS makes smaller copies of every photo on upload,** 560 and 1000 pixels wide, keeping the shape, in WebP as v14 serves. The original is kept. No copy is wider than the original; SVG logos and videos get none.
- **Photos uploaded before this** get their copies from a one-off command, `pnpm media:sizes`, which saves each photo's own file again and is safe to run twice.

## Consequences

- The frontend picks the phone hero with a media query and the photo sizes with `srcset`.
