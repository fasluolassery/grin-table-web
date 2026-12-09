---
status: Accepted
date: 2026-12-09
deciders: fasluolassery
requirements: [REQ-066, REQ-067]
issue: "#72"
---

# ADR-0052: Event videos

## Context

v14's Catering & Banquets section shows short event videos (Business Conference, Birthday Celebration, Team Outing), each with a still image and its length ([input](../inputs/2026-12-09-home-page-v14.md)). ADR-0049 Q102 asked for a collection.

## Decision

Owner's choices, 9 Dec 2026:

- **Q102: an Event videos collection** with a title (up to 60 characters), the video and a still image, following ADR-0032: drafts and versions, drag to order, no web address of its own.
- **Q112 (a): the still image is required,** shown before the video plays.
- **Q115 (a): the length is not stored.** The site reads it from the video file, so it can never be wrong.
- Videos only in the video field, images only in the still image; a file an event video uses cannot be deleted from the media library (REQ-054).
- In the admin it sits in the **Gallery** group, next to the event photos.

## Consequences

- The v14 videos and their still images are filled in by the v14 import (ADR-0050 Q110a).
