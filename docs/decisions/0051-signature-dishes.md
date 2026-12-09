---
status: Accepted
date: 2026-12-09
deciders: fasluolassery
requirements: [REQ-064, REQ-065]
issue: "#70"
---

# ADR-0051: Signature dishes

## Context

v14's "Signature dishes" section shows a strip of dish photos, each with the dish name ([input](../inputs/2026-12-09-home-page-v14.md)). ADR-0049 Q100a asked for a collection; ADR-0050 Q109a settled the photo shape.

## Decision

Owner's choices, 9 Dec 2026:

- **Q100 (a): a Signature dishes collection,** following ADR-0032: drafts and versions, drag to order, no web address of its own.
- **Q114 (a): name and photo only,** as v14 shows. The name (up to 60 characters) also describes the photo for screen readers.
- **Q109 (a): any photo shape.** The site shows it in portrait (4:5), cropped around the focus point the editor sets on the photo in the media library (Payload keeps a focus point for every image, so no extra field is needed).
- Images only; a photo a dish uses cannot be deleted from the media library (REQ-054).
- In the admin it sits in its own menu group, **Menu**.

## Consequences

- The section's small label and heading are on the Home page settings (ADR-0050); the dishes are this collection, in drag order.
- The v14 dish photos and names are filled in by the v14 import (ADR-0050 Q110a).
