---
status: Accepted
date: 2026-12-11
deciders: fasluolassery
requirements: [REQ-116, REQ-117, REQ-118, REQ-119]
issue: "#184"
---

# ADR-0063: Polished motion, within hard speed limits

## Context

- Q205 (ADR-0061) parked "one set of motion timings" as the last step before hosting. Q253–Q255 drafted it: one place for the timings, the opening kept at about 2.4 s, the timings in code.
- On 11 Dec 2026 the owner asked for more: polished entering and leaving animations, hover and tap feedback across the site, with the speed and stability (LCP, INP, CLS) properly protected.
- The speed check today, measured on 11 Dec on the local site with the real photos and videos (Lighthouse, 3 runs each):

  | | Speed score | LCP | CLS | Main-thread busy time (TBT) |
  |---|---|---|---|---|
  | Phone | 93–100 | about 1.0 s | 0 | 54–313 ms |
  | Laptop | 100 | about 0.3 s | 0 | 0–1 ms |

- What the numbers hide:
  - the element Lighthouse counts for LCP is the opening veil's emblem, so LCP does not say when a visitor first sees the restaurant (when the veil lifts, after about 2.4 s);
  - CI runs Lighthouse once and only warns below a speed score of 90, so one bad run can pass or fail by chance and nothing fails a pull request;
  - Lighthouse cannot measure tap response (INP); TBT is only a stand-in for it.

## Decision

The owner's choices on 11 Dec:

- **Q264 (a): limits first, then pick from a sampler.**
  1. Hard speed limits in CI, so every animation after them must fit.
  2. One file of motion rules (replaces Q253 and Q255).
  3. A sampler page, local only, showing each candidate animation on the site's real parts, numbered; the owner ticks what they want. It covers entering, leaving, hover (laptop), tap (phone), forms, the header on scroll, the carousel, videos, and the opening veil, timed against REQ-118 (replaces Q254).
  4. What is picked is built one group per pull request, each within the limits.
- **Q265 (a): plain CSS and a few lines of script.** No animation library, so nothing more to download.
- **Q266 (a): the limits that fail a pull request, on a phone,** Google's "good" marks: speed score at least 90, LCP within 2.5 s, CLS at most 0.1, TBT at most 200 ms, using the middle of 3 runs; and a browser test that taps the menu, buttons and form and fails if any tap takes over 200 ms to respond.
- **Q267 (a): "the restaurant is on screen" time.** Our own measurement of when the first real photo or video is visible, within 3 s on a phone.

Settled while building step 1 (11 Dec):

- **Q268 (a):** CI's first run with the limits failed on LCP (2.66 s): with no hero photo, the hero heading is the largest thing on screen, and it started invisible, fading in after the page's script ran. The heading is now visible from the first paint and keeps only its slide in.
- **Q269 (a):** the next run failed on main-thread busy time, which swung from 94 to 928 ms between runs of the same page: shared CI machines vary, and the site's own script work stays near 250 ms. CI now loads the site once before measuring and takes the middle of 5 runs; the limits are unchanged.

## Order

One step per pull request, the usual way:

1. Hard speed limits in CI's Lighthouse check (Q266, REQ-116).
2. The tap-response test and the on-screen time test (Q266, Q267, REQ-117, REQ-118).
3. One file of motion rules (Q264, Q265, REQ-119).
4. The sampler page; the owner picks. Their picks are recorded here, with a requirement for each group.
5. The picked groups, one pull request each.

## Consequences

- Good: speed is checked on every pull request, so an animation that slows the site or makes it jump cannot be merged.
- Good: the owner chooses motion by seeing it, not from a description.
- Cost: CI's Lighthouse job runs 3 times per device, about a minute longer (still free).
- Cost: the 3 s on-screen limit may force a shorter opening veil than today's 2.4 s plus loading.
