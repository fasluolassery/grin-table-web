# Study: showing the Google rating and reviews on the website

**Status:** information only. Asked for by the owner's head, 7 Dec 2026. **Parked** (ADR-0030) until the open questions at the end are answered.
**Sources:** Google's developer docs, read 7 Dec 2026: Place Details (New), Places data fields, Maps Platform pricing, Places policies, Business Profile API review data. Prices and rules change; check again before building.

## What's on Google today

From `client/grin-table-data.md` (the workspace's sourced facts): **4.7 ★ from about 2,820 reviews**. That count changes every week, which is why the mockups had to round it to "2,800+". A live fetch removes that problem.

## The two official ways to get it

### A. Places API (New): Place Details

One HTTP request with the restaurant's **Place ID** returns exactly the fields you ask for (a field mask is required).

| What | Field | Pricing tier (SKU) |
|---|---|---|
| Star rating (1.0–5.0) | `rating` | Enterprise |
| Number of ratings | `userRatingCount` | Enterprise |
| Reviews | `reviews` | Enterprise + Atmosphere |
| AI summary of reviews | `reviewSummary` | Enterprise + Atmosphere |
| Link to the place on Google Maps | `googleMapsUri` | Pro |

- **At most 5 reviews**, ordered by Google ("by relevance" by default). **You can't choose which ones, and you can't page through to get more.**
- Needs a Google Cloud project with the Places API enabled and an API key. A billing account is standard for Google Maps Platform (not stated on the pages read).

**Cost** (USD per 1,000 requests, first tier, from the pricing page):

| SKU | Free each month | Then |
|---|---|---|
| Place Details Enterprise (rating + count) | 1,000 | $20.00 |
| Place Details Enterprise + Atmosphere (+ reviews) | 1,000 | $25.00 |

If the website server asks Google **once an hour**, that's about 720 requests a month: **inside the free 1,000**, so effectively free. Asking on every page view would not be.

### B. Google Business Profile API

The owner's own API for their Business Profile.

- Can list **all** reviews of the location, and **reply** to them.
- Needs OAuth 2.0 credentials tied to the **owner's (client's) Google account** that manages the profile. That means the client granting access, plus Google's setup for the API (approval and quota details were not confirmed).
- More setup, but the only official way to get more than 5 reviews or to pick which to show.

## Google's rules for displaying it

From the Places policies page:

- **Credit the author** of every review: avatar, name, link to their profile (at minimum the avatar if space is tight).
- Each review must **link to the original on Google Maps**.
- Show **Google Maps attribution**: the Google Maps logo (16–19 dp tall), or the text "Google Maps" if space is tight. Don't alter or translate it.
- Say **how reviews are ordered and filtered** (e.g. "Most relevant reviews from Google").
- Recommended: show when each review was posted, and that reviews aren't verified by Google.
- **Storing:** the **Place ID may be stored forever**. Copying and saving **user reviews** (and other Google content) is restricted to what the Service Specific Terms allow. So the CMS should **not** save Google reviews in its database. Fetch them, show them, refresh them. How long a server may keep a fetched rating before refreshing was **not confirmed**; read the Service Specific Terms before building.

## Options for Grin Table

| Option | Gets | Effort | Notes |
|---|---|---|---|
| **1. Live rating only** (Places, Enterprise) | 4.7 ★ · 2,8xx reviews, always current | Small | Solves the stale-number problem. Free at hourly refresh. |
| **2. Live rating + 5 reviews** (Places, Enterprise + Atmosphere) | Above + 5 reviews Google picks | Small–medium | Must follow the attribution rules; can't curate. |
| **3. Business Profile API** | All reviews; choose which to show; reply | Large | Needs the client's Google account access. |
| 4. Third-party widget | Varies | Small | Usually paid, slower, styled by someone else. |

## How it would fit this repo

- **Payload:** an admin-only setting (a Payload "global"): the Place ID and a show/hide switch. Rules from `src/access` (ADR-0006). **No collection of Google reviews**, per the storing rule above.
- **Server-side fetch** in Next.js, with the API key in an environment variable, never sent to the browser. Responses refreshed on a timer (e.g. hourly), within whatever the terms allow.
- **Tests:** the fetch is mocked in tests, so CI never calls Google.

## Questions for the head / client

1. Rating only, or rating + reviews?
2. Is "Google picks the 5" acceptable, or do they want to choose (option 3)?
3. Whose Google Cloud account pays (even if usage stays free), and who holds the key?
4. The Grin Table **Place ID** (findable from the Maps listing).
