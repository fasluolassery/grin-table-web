---
status: Accepted
date: 2026-12-09
deciders: fasluolassery
requirements: [REQ-051, REQ-052, REQ-053, REQ-059]
issue: "#58"
---

# ADR-0046: Admin branding

Unparks [ADR-0022](0022-admin-branding-parked.md).

## Context

ADR-0022 parked admin branding "until the new UI settles the brand colours and logo use". The official colours are known (client PDFs, 28 Nov 2026), and Site details can now hold the logo (REQ-048).

## Decision

Owner's choices, 9 Dec 2026:

- **Q88 (a): the admin shows Grin Table** on the sign-in page (logo), at the top of the menu (logo) and in the browser tab (title "… - Grin Table" and the logo as the tab icon).
- **Q89 (b): the logo comes from Site details,** the one the client uploads, not from files in the code. Until one is uploaded, Payload's own logo shows. If only one of the two is uploaded, it's used in both modes.
- **Q90 (a): light and dark mode both stay.** Light mode uses the "for light backgrounds" logo; dark mode uses the "for dark backgrounds" one.
- **Q88 (b): brand colours, kept after a preview.** The owner saw a local preview on 9 Dec 2026 and kept it: main buttons in brand teal (#004547, white text) in light mode and brand gold (#FFD18B, teal text) in dark mode; the current page in the menu in the same colour. Everything else keeps Payload's look.

## Addendum (9 Dec 2026): default theme

- **Q96: no forced default.** The admin follows each person's computer (Payload's "Automatic"): dark if their computer is in dark mode, light otherwise. Each person can change it under their account, Admin Theme.

## Consequences

- No logo files in the code: replacing the logo is an upload.
- The tab icon is served from `/brand-icon`, which forwards the browser to the uploaded logo (`?scheme=dark` for the dark one). With no logo it answers "not found" and the browser shows no icon.
- "Grin Table" in the tab title is fixed in the config: the admin's own name, like the product name, not content.
