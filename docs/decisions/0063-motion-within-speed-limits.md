---
status: Accepted
date: 2026-12-11
deciders: fasluolassery
requirements: [REQ-116, REQ-117, REQ-118, REQ-119, REQ-120, REQ-121, REQ-122, REQ-123, REQ-124, REQ-125, REQ-126]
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

Settled while building step 2 (11 Dec):

- **Q270 (a):** the Home page's first screen had no photo or video (the hero is text only), so "on screen" means the first screen is ready: the veil has lifted, the fonts are in, and every photo and video in the first screen is drawn.
- **Q271 (a):** the page downloaded every photo and video still at once, competing with the first screen. Photos below the first screen now load lazily, and video stills and details only near view.
- **Q272 (a):** the veil waits 0.6 s and lifts in 0.6 s (v15: 1.45 s and 0.95 s); the hero text and header come in to match. The look stays; the sampler can still change it.
- **Q273 (a):** a phone picked the hero photo's full-size original (about 620 KB for a 2400-pixel photo); phones now get at most the 1600 copy. This narrows Q234a for the hero on phones.
- **Q274 (a):** on Lighthouse's slow 4G the page, stylesheet, fonts and veil alone take about 2.9 s, so the test uses a typical 4G connection (9 Mbps, 150 ms); Lighthouse's check (REQ-116) still covers slow 4G. Measured: about 1.7 s with a hero photo, and taps answered within 88 ms.

Settled while building step 3 (11 Dec):

- **Q275 (a):** besides moving and fading, hover and focus may change colour, shadow or an underline (cheap, and small); nothing may animate the layout. The skip link, which slid in by changing its position, now slides in by moving.

Step 4 (11 Dec): the sampler is at `/motion-sampler`, only when the server runs with `MOTION_SAMPLER=1`; anywhere else the address answers 404 (a browser check guards it). It shows 32 numbered options in 9 groups, on the site's real buttons, links, fields and dish photos. 
The owner's picks (11 Dec): **2, 4, 7, 10, 12, 16, 18, 22, 23, 24, 26, 30**.

- **Q276 (a):** what the site does today and the owner didn't pick stays unless a pick replaces it: the filled buttons' colour change (13), the link underline and arrow (14), the date picker's drop (8) and the header's shadow (25) stay; the press (17 → 18), the plain sections (6 → 2, 4) and the veil (29 → 30) are replaced.
- **Q277:** the carousel's front card (26) is in, though the sampler showed it poorly.
- **Q278 (a):** built in this order, one pull request each, each within the speed limits:
  1. a quicker veil (30, REQ-120, #194);
  2. the header hiding and returning (24, REQ-121, #195);
  3. sections entering (4, 2, REQ-122, #196);
  4. the menu closing and page changes (7, 10, REQ-123, #197);
  5. hover and press (12, 16, 18, REQ-124, #198);
  6. the carousel's front card (26, REQ-125, #199);
  7. the form's error shake and sent tick (22, 23, REQ-126, #200).

## Order

One step per pull request, the usual way:

1. Hard speed limits in CI's Lighthouse check (Q266, REQ-116).
2. The tap-response test and the on-screen time test (Q266, Q267, REQ-117, REQ-118).
3. One file of motion rules (Q264, Q265, REQ-119).
4. The sampler page; the owner picks. Their picks are recorded here, with a requirement for each group.
5. The picked groups, one pull request each (see Q278 below).

## Consequences

- Good: speed is checked on every pull request, so an animation that slows the site or makes it jump cannot be merged.
- Good: the owner chooses motion by seeing it, not from a description.
- Cost: CI's Lighthouse job runs 3 times per device, about a minute longer (still free).
- Cost: the 3 s on-screen limit may force a shorter opening veil than today's 2.4 s plus loading.

## Done (11 Dec)

All five steps are built: the speed limits (#190), the tap and first-screen tests (#191), the motion rules (#192), the sampler (#193) and the owner's picks (#201), and the seven groups of picks (#202–#208). CI checks the speed limits on every pull request. REQ-116 to REQ-126 are Done.

## A more dramatic opening (Q287, 11 Dec)

The quicker veil (sampler 30, REQ-120) felt quick, not dramatic. The owner asked for a sampler first (#210, #211): five full-screen candidates on the real emblem and hero. Between 33 (build and hold) and 35 (just longer) the owner left the choice to Claude, and **33** was picked: it has a build, a beat of stillness and a release, where 35 only stretches the same motion. REQ-127 replaces REQ-120: 1.7 s in all, within the 3 s first-screen limit (REQ-118). Tap or scroll still skips it.
