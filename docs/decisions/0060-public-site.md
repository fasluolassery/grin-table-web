---
status: Accepted
date: 2026-12-09
deciders: fasluolassery
requirements: [REQ-079, REQ-080, REQ-081, REQ-082, REQ-083, REQ-084, REQ-085, REQ-086, REQ-087, REQ-088, REQ-089, REQ-090, REQ-091]
issue: "#89"
---

# ADR-0060: The public site, in Next.js

## Context

- The CMS holds everything Jafer's v14 page shows (ADR-0049 to ADR-0058), with v14's content imported.
- Jafer's latest page, v15, is plain HTML, CSS (9 files, about 1,900 lines, stacked version by version) and one script.
- The owner first planned to build the frontend alone (Q122); on 9 Dec 2026 they chose to build it with Claude.

## Decision

Owner's choices, 9 Dec 2026:

- **Q133: build it now.** Wiring the page also shows which fields read badly.
- **Q134 (a): built together,** planned first, one section per pull request, in v15's order.
- **Q135 (a): in this Next.js app,** at `/` next to `/admin`. Sections are React server components reading the CMS directly; only the carousels, menu, videos and form run in the browser.
- **Q136 (a): Jafer's CSS is sorted into one file per section,** with his version files (v7 to v15) merged. No visual change; each section is compared with v15 before merging.
- **Q137 (a): the reviews section is left out** until reviews are unparked (ADR-0030).
- **Q138 (a): the enquiry form sends to `/api/enquiries`,** which already has the spam trap, the hourly limit and the checks (ADR-0054).
- **Q139 (a): the page is built ahead of time** and rebuilt as soon as anything it shows is published or changed.
- **Q140 (a): photos are plain images** using the 560 and 1000 pixel copies (ADR-0057); the browser picks the size.
- **Q141 (a): fonts (Albert Sans, Marcellus) are served by the site itself,** not by Google.
- **Q142 (b): no browser tests.** The page is checked by hand against v15; CMS changes keep their tests.
- **Q143 (b): the page's built-in words are editable,** for example "Dish 1 of 37", "Previous dish", the form's labels and messages, and "press play for sound".
- **Q146 (a): each word sits next to its section** in Home page settings; words used everywhere ("Previous", "Next", "Skip to content", the menu and footer words) go in a new Shared words tab. Every word is required, has a length limit, and starts as v15's wording (built in as each field's starting value, so no one-off command is needed). Three messages v15 doesn't have (after sending, if sending fails, after too many enquiries) are new wording for the owner to check.
- **Q144 (a): the "Rating: 4.7 on Google" fact is left out** with reviews. "Open" and "Find us" come from the location's hours and address.
- **Q145 (b), Q147 (a): Site details gets three optional uploads:** the emblem and two compact logos (on dark, on light). With no emblem there is no opening animation and the tab icon uses the logo; with no compact logo the header keeps the full logo when scrolled. The admin's tab icon uses the emblem once uploaded. A one-off command uploads Jafer's three files.

Later choices, 9 Dec 2026, after the page frame (#102):

- **Q148 (a): Jafer's full logos replace the uploaded emblem-only ones;** the one-off logo command uploads them too, when empty.
- **Q149 (a): a Search & sharing tab** holds the page title, description and link preview, filled with v15's wording.
- **Q150 (b): the local content follows v15:** the address in two lines, the phone as "095264 48899" (its link still dials +91), and "GrinTable by Castle Restaurants" as the company name.
- **Q151 (a): each photo section picks its gallery category** in Home page settings (Restaurant and Catering & Banquets tabs), so renaming a category breaks nothing; a category in use cannot be deleted (REQ-090).
- **Q152 (b): the "Show on home page" tick stays;** only ticked photos show. The v14 import ticks the photos it adds, and the 11 local photos were ticked.
- **Q153 (a): Find us shows the location's full address,** one source that is always right, rather than a separate short line.
- **Q154 (a): the Restaurant section writes a 00:00 closing as "midnight",** an editable shared word, as v15 does there; the footer keeps "12:00 am", as v15's does.
- **Q155 (a): an event video's length is read from the file by the browser as it loads** ("1:01 · press play for sound"); nothing is stored, so it can never be out of date.
- **Q156 (a): the missing-answer message reads "Please add {field}."** and the name label "Name", instead of v15's "Please add the your name."
- **Q157 (a): the team carousel shows every published team member,** in the editors' order; the unused Featured tick is removed.
- **Q158 (a): team members are photos only, as in v15,** and with no leftovers: name, role, bio and team are removed, and so is the Teams list, which only the team field used (REQ-017, REQ-042). Local data had none of them filled in.
- **Q159 (a): the server's enquiry messages are editable words** (REQ-091), read from Home page settings, so no visible sentence is typed into the code.

## Consequences

- Nothing on the page is typed into the code: words, photos, videos, links, phone, address, hours and logos all come from the CMS.
- Work items: #90 and #91 (CMS), then #92 to #98 (the page, section by section).
- Draft preview (ADR-0056) becomes possible once the page exists.
