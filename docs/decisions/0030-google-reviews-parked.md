---
status: Parked
date: 2026-12-07
deciders: fasluolassery
requirements: []
issue: "#24"
---

# ADR-0030: Showing the Google rating and reviews is parked

## Context and problem

The owner's head asked for a study of showing Grin Table's Google rating and reviews on the website. The study is in `docs/research/google-reviews.md`: Places API (rating, count, at most 5 reviews chosen by Google; effectively free at an hourly refresh) or Business Profile API (all reviews, needs the client's Google account). Google's rules require author credit and Maps attribution, and restrict storing reviews.

## Decision

**Parked.** Nothing is built. The study stays as the reference.

## Revisit when

The head and client answer the study's open questions: rating only or with reviews; whether Google picking the 5 is acceptable; whose Google Cloud account holds the key; the Place ID.
