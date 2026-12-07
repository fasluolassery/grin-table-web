---
status: Parked
date: 2026-12-07
deciders: fasluolassery
requirements: []
---

# ADR-0011: Hosting, database hosting and media storage are parked

## Context and problem

The app, its MongoDB database and uploaded photos and video all need a home in production.

## Decision

**Parked** until the first deploy. Local development uses a local MongoDB and local file storage.

## Revisit when

The first deploy is planned. Options to weigh then: app hosting (Vercel, a VPS, others), MongoDB Atlas vs self-hosted, and object storage for media (S3, R2, others).
