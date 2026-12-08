# Input: the home page hero plays a video or shows an image

**Received:** 8 Dec 2026, from the owner (in conversation).
**Status:** information only. Read it when the home page layout is unparked (ADR-0031). Nothing here is a requirement until the owner accepts it.

## What it says

The hero section at the top of the home page will **play a video or show an image**. This matches the proposal's hero line, "Full-width cinematic video/image […]" (see [2026-12-07-proposal-home-page.md](2026-12-07-proposal-home-page.md)), so it's now confirmed and not just in the proposal. The full proposal text (pages 2–3, received the same day) calls it a **"video/image slider"** with a prominent **"Reserve a Table"** button: several items, not one.

## What it would mean for the CMS

- **Uploads already accept video.** The Media collection (`src/collections/Media.ts`) uses `upload: true` with no file-type or size limit, so editors can upload a video today. Whether to limit file types or sizes is still open.
- **The hero needs a place in the CMS** where an editor picks the video or image. Its shape depends on the design, which is why it waits.
- **Hosting and storage (ADR-0011).** Video files are large. Where they're stored and how they're served (a storage bucket or CDN, or an outside host such as YouTube or Vimeo) affects cost and page speed. Settle this together with hosting.

## Questions for when the design arrives

1. Video, image, or **either**: does the editor choose for each case?
2. ~~One item or several?~~ **Several**: the proposal says "slider". Still open: how many, and does it auto-advance?
3. A **still "poster" image** shown while the video loads, on slow connections, and for visitors who turn off motion?
4. A **different crop or file for phones**?
5. **Sound:** always muted (browsers only autoplay muted video)? Does it loop?
6. **Text over the media** (a heading, the "Reserve" button): is it fixed in the design or editable?
7. Who supplies the footage, and is it real Grin Table footage (the real-data rule)?
8. **Upload limits:** the largest file size and which formats (MP4/WebM) to accept?
