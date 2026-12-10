---
status: Accepted
date: 2026-12-10
deciders: fasluolassery
requirements: [REQ-092, REQ-093, REQ-094, REQ-095, REQ-096, REQ-097, REQ-098, REQ-099, REQ-100, REQ-101, REQ-102, REQ-103]
issue: "#114"
---

# ADR-0061: UI polish and a fully dynamic CMS and page

## Context

- The public page matches Jafer's v15 and reads everything it shows from the CMS (ADR-0060).
- On 10 Dec 2026 the owner asked for more before hosting (which stays parked, ADR-0011):
  - the CMS should feel tidy, with lists and groups starting closed;
  - the page should be properly dynamic: an added button or link shows up, each section can be hidden, and the enquiry form's fields can be added and removed, with their errors;
  - phone and laptop each get their own improvements;
  - more polish, and an enterprise-grade build overall.

## Decision

Owner's choices, 10 Dec 2026:

- **Q164 (a): everything starts closed in the CMS.** Every list row, and every group in Home page settings and Site details, starts closed; groups get a click-to-open header. The fields themselves don't change.
- **Section switches (REQ-093):**
  - **Q174 (a): the hero and every block have a "Show on page" switch,** on by default. With the hero off, the page starts at the first section, and the header is solid from the start.
  - **Q175 (a): links to a switched-off section are left out by the page itself:** menu, footer, header button and hero buttons. Switching it back on brings them back. Warnings in the CMS come with S7.
  - **Q176 (a): with no enquiry form on the page, visitors can't send enquiries.** The server refuses with an editable message ("formOff"). Signed-in staff can still log one by hand.
  - **Q177 (a): a switched-off block's closed row starts with "Hidden ·".** Its content is kept, and its photos and videos stay protected from deletion.
- **Q165 (a): every button spot is a list** (hero, careers, header). Each button has a label, a link and a style: filled, outline or text link. Each spot has a maximum, so the design can't break; the numbers are proposed in its pull request.
  - **Q178 (a): the maximums are hero 2, careers 2 and header 1.** A second header button doesn't fit next to the menu on laptops. On phones the header's button shows in the menu, full width. A new button is filled until another style is chosen.
- **Q166 (a): the enquiry form is a hybrid.**
  - The core fields stay, because the admin filters and sorts by them: type, event date, guests, occasion, venue, name and mobile. Each can be required or optional, and its words and error messages are editable.
  - Editors can add extra questions: short text, long text, number, dropdown or date. Each can be required; its answers are saved with the enquiry and shown in the admin.
  - **Q179 (a): type, name and mobile are always required,** so the team can call back. Event date, guests, occasion and venue can each be required or optional; v15's form is the starting point (venue optional).
  - **Q180 (a): each extra question picks its form:** Catering, Banquet, or both.
  - **Q181 (a): extra questions sit after venue and before name and mobile,** so contact details stay last.
  - **Q182 (a): each enquiry keeps a question's words as they were when it was sent,** next to the answer. Editing or deleting a question never changes past enquiries.
  - **Q183 (a): at most six extra questions.** A dropdown needs two choices or more. Answers are checked by kind on the server too, with editable messages.
- **Q167 (c): phone and laptop differences are design work,** done in the UI review: the phone hides some things or gets its own improvements, and the laptop gets others. No per-device switches in the CMS.
- **Q168 (a): a UI review first.** Claude reviews the page on phone and laptop and lists suggestions with screenshots. The owner picks which to build, and adds their own one or two.
  - **Q184: the owner picked all eight of Claude's review items (U1–U8)** on 10 Dec:
    - U1, event videos: a branded play button over the still; the browser's controls only once a video plays;
    - U2, the footer's hours say "midnight", like the restaurant section;
    - U3, the Banquets column gets its own optional facts, filled in by editors;
    - U4, phones: the kitchen video is full width, 4:5;
    - U5, phones: the footer's Visit and Hours each take the full width;
    - U6, phones: the menu ends with the hours, a call link and directions;
    - U7, laptops: the Restaurant section lines up with the other sections' edges;
    - U8, laptops: the event videos are 4:5 instead of 9:16, so the section is shorter.
  - **U9 (content):** the repeated team photo (the same chef from another angle) was unpublished, not deleted.
  - **Q185: the owner's own changes**, with two from their head, answered on 10 Dec:
    - Q186 (a): no visible "Photo 1 of 6" counters; the count is still read aloud to screen readers;
    - Q187 (a): no progress bars under the carousels;
    - Q188 (a, the head's): no arrow buttons on phones, which swipe; laptops keep them;
    - Q189 (a, the head's): the arrow buttons are round, like the video buttons; text buttons stay square;
    - Q190: declined, the Instagram link stays where it is;
    - Q191: declined, the Team heading stays centred on purpose;
    - Q192 (a): the space between sections is tighter: one spacing value, from 112–176px to 80–128px;
    - Q193 (a): all of this goes into the same PR as U1–U8.
  - **A polish pass, so the page feels like one app** (10 Dec):
    - Q194: the hero photo is soft because it is only 1440px wide;
    - Q195 (a): the photo's fade into the page is eased (12 steps), not a straight line;
    - Q196 (a): a thin brand scrollbar, in CSS only; phones keep their own;
    - Q197 (a): on laptops, dropdowns open an on-brand list like the date picker's, where the browser supports styling it; elsewhere, and on phones, the browser's own;
    - Q198 (a): one focus ring everywhere; places set only its colour and offset;
    - Q199: declined, text selection keeps the browser's colour;
    - Q200 (a): the phone browser's bar is the page's cream, and the menu's green while the menu is open;
    - Q201 (a): autofilled fields stay cream;
    - Q202 (a): no grey flash on tap; buttons and links show their own pressed state;
    - Q203 (a): photos fade in over their peach frame;
    - Q204: the branded 404 stays with S4 (#123), built with the error pages;
    - Q205: one set of motion timings is parked as the last step before hosting;
    - Q206 (a): #133 merged; this is a second PR under #119.
    - Q194 (b), then undone: the lit-sign photo was tried as the hero, but the owner prefers the previous photo. It only exists at 1440×960, so it is to be upscaled locally (Real-ESRGAN) if the owner approves running it;
    - Q207 (a): the hero is cropped around the photo's focal point, set in the CMS like the card photos; no crop value stays in code for photos. The previous photo keeps its crop (50% across, 74% down) as its focal point.
    - Q194, settled: the owner kept the previous photo, upscaled 2× locally with Real-ESRGAN (run by the owner) to 2880×1920 after a side-by-side check of the sign's lettering;
    - Q208 (c): the fade starts two-thirds down (was halfway), and the photo's focal point is on its sign (28% across, 86% down: the owner wanted the sign a little below the middle on laptops), so the name stays readable on laptop and phone.
- **The client's design request** (voice notes in Malayalam, passed on by the owner on 10 Dec): no photo in the hero, a plain hero on a bold colour, then one big photo of the facade, then the other sections. REQ-104:
  - Q209 (a): the hero is dark green, the footer's colour, with the headline in peach;
  - Q210 (a): the big photo runs edge to edge on laptops;
  - Q211 (a): on phones it is square, so it stays big; cropped around its focal point;
  - Q212 (a, for now): the whole building at dusk (the 2400px shoot photo), confirmed by the owner on 10 Dec; it can be swapped in the CMS;
  - Q213 (a): the hero's photo is optional and its background (cream or dark green) is set in the CMS; the big photo is a new "Big photo" section, added, moved or hidden like the others, with an optional link name. Over a plain hero the header has no dark fade behind it, and the phone browser's bar starts dark green.
  - The owner's follow-up: the plain hero fills the whole first screen, so the big photo starts below it, not peeking in at the bottom.
- **S2, live preview** (#121, REQ-098), the owner's choices on 10 Dec:
  - Q214 (a): the Home page and Header get drafts, with Save draft and Publish, like the item lists. This replaces ADR-0050's and ADR-0044's "no drafts"; their version history stays. Visitors only ever read published content: their read rule is now "published, or signed in", the rule the item lists already use. Without it, anyone could ask the API for the draft.
  - Q215 (a): a preview panel beside the form, with phone, tablet and laptop sizes, plus a Preview button that opens the page in a new tab. Preview turns on only for a signed-in admin or editor, and the page checks the sign-in on every request, so a leftover preview cookie shows nothing unpublished.
  - Q216 (a): drafts save themselves about once a second, and the panel refreshes each time.
  - Q217 (a): in preview, draft dishes, team members, gallery photos and event videos show too; their own edit screens have the panel as well.
  - Content saved before drafts has no published mark, so `src/seed/publish-legacy.run.ts` marks it published, once per database. It never touches a page that was already published, or its pending draft. Run it on any database that existed before this change, the hosted one included.
- **Section switches:** each Home page section gets a show/hide switch (REQ-093), part of the owner's "dynamic" ask.
- **Later, one at a time (S1 to S7):** each gets its own questions when it starts.
  - **S1:** sections as blocks: reorder, add or remove sections.
    - **Q170 (a): the hero stays fixed** at the top, in its own tab. Everything below it is a block.
    - **Q171 (a): a kind of section can appear more than once.** Each block has an editable link name, like `restaurant`, which header links jump to (`/#restaurant`). Two blocks can't share a link name, and `top` and `main` are kept for the page itself.
    - **Q172 (a): v15's sections only for now:** Signature dishes, The Restaurant, Catering & Banquets, Enquiry form, Team and Careers. Generic blocks come later, once we know what's wanted.
    - **Q173 (a): the enquiry form is its own block,** so it can go anywhere. Right after Catering & Banquets it joins that section, exactly as in v15. The page has at most one, since the server uses its words for its own messages.
    - The existing Home page content moves into blocks in v15's order, once per database, so the page looks the same.
  - **S2:** live preview of unpublished changes, replacing the parked draft preview.
  - **S3:** well-built SEO: on-page, technical and off-page, and proper CMS fields for it. It gets its own plan.
  - **S4:** branded 404 and error pages.
  - **S5:** browser, accessibility and speed checks in CI. This changes ADR-0060 Q142b (no browser tests).
  - **S6:** a privacy page, editable in the CMS, since the enquiry form collects names and phone numbers.
  - **S7:** link checks: the CMS warns when a link points to a hidden or missing section.
- **The usual way:** one step per pull request, with green CI, the owner deciding each choice, and hosting last.
- **S3, SEO** (#122), the owner's choices on 10 Dec:
  - Q218 (a): five small steps: S3.1 technical (REQ-099), S3.2 structured data (REQ-105, #142), S3.3 CMS search tools (REQ-106, #143), S3.4 on-page audit (REQ-107, #144), S3.5 off-page checklist (REQ-108, #145).
  - Q219 (a): keep our search fields, and add a Google-result preview and length meters; no SEO plugin, no data moves.
  - Q220 (a): with no share image set, a branded 1200×630 card is made from the CMS (dark green, logo, headline).
  - Q221 (a): Cuisines (an editable list) and Price range become optional Site details fields, filled with the client's real answers, never guessed.
  - Q222 (b): search-engine verification codes come at hosting, not now.
  - Q223 (a): indexing is allowed only when a request reaches the real address in `SITE_URL`, set at hosting. Everything else says noindex. No CMS switch, so nobody can turn Google off by accident.
  - Q224 (a): each S3 PR reports the page's Lighthouse scores (SEO, speed, accessibility, good practice), aiming for 95 or more on SEO.
- **S3.2, structured data** (#142, REQ-105), the owner's choices on 10 Dec:
  - Q225 (a): one Restaurant entry per open location, sharing the brand's name, logo and socials, plus one WebSite entry. A second branch appears by itself.
  - Q226 (a): Cuisines is an editable list under Lists, picked on Site details. It starts empty.
  - Q227 (a): Price range is an optional short text on Site details.
  - Q228: no guessing. Cuisines and price range stay empty until the client gives them, and are not sent until then.
  - Q229 (a): Site details had no field for the restaurant's own name (Company name is the legal-style "… by Castle Restaurants"), so it gets an optional Restaurant name. Until it is filled in, nothing is sent to search engines.
  - Q230 (a): a location's address is in parts, street, town, state and PIN code, so Google matches it (REQ-109, #149). `src/seed/split-addresses.run.ts` splits addresses saved as one box, once per database; run it on the hosted one too. The seed's district line (Malappuram) is dropped, as the town and PIN code already place it.
- **S3.4, on-page** (#144, REQ-107), the owner's choices on 10 Dec:
  - Q231 (a): the veil stays, but its emblem is fully visible from the first frame and settles in by scale alone. With the fade from nothing, browsers recorded no main paint, so neither Lighthouse nor Google could time the page.
  - Q232 (a): with that fix, the audit is recorded and S3.4 closes. Headings, link text and image alt text were already right.
  - Found while measuring: Payload's config asks every page for a colour-scheme hint (`Critical-CH`), which makes Chrome load each page twice, about 0.6 s on a phone. It is now asked for on `/admin` only, where the CMS's dark mode uses it. Phone speed went from 84 to 92.
  - Q234 (a): photos get a third copy, 1600 pixels wide. A phone showing a photo full width needs about that, and without it took the full original (the facade photo: 332 KB, now 147 KB). `pnpm media:sizes` adds it to photos uploaded before; run it on the hosted database too.
- **S3.5, off-page** (#145, REQ-108), the owner's choices on 10 Dec:
  - Q235 (a): the checklist is `docs/seo-off-page.md`, plus a private doc the owner can share with the client when they choose.
  - Q236 (a): it gives the exact details the website uses, read from the CMS, to copy into every listing. Writing them out showed three things to settle: the restaurant name's spelling (229a, still empty), two phone styles on the site (`095264 48899` and `+91 95624 48877`), and the Zomato link spelling the town "perintalmanna".
  - Settled by the owner on 10 Dec: the name is **Grin Table**, with a space; phones are written `+91 95264 48899` style. Both are set in the CMS, and the seed fills the name into an empty database. The Zomato spelling is for the client to check on the listing.
- **S5 brought forward in part: Lighthouse in CI** (REQ-110, #155), the owner's choice on 10 Dec:
  - Q233 (a): a Lighthouse job on every pull request and push to main, for a phone and a laptop. SEO, accessibility or good practice below 95 fails it. Speed is only reported: the CI database holds the starting content without photos, and CI machines vary. Reports stay with the run for 14 days. `@lhci/cli` (Apache-2.0), free; nothing is uploaded outside GitHub. The rest of S5 (browser and accessibility checks) is still to plan.
- **S4, branded 404 and error pages** (#123, REQ-100), the owner's choices on 10 Dec:
  - Q237 (a): an address with no page shows "Page not found" inside the site's own header and footer: the emblem, a heading, a line and a "Back to home" button, answering 404. The words are in Home page › Shared words.
  - Q238 (a): when part of a page fails, "Something went wrong" in the same look, with "Try again" and "Back to home", using the CMS words.
  - Q239 (a): if the page frame itself fails, for example with the database down, a stand-alone page in the brand colours. It can't read the CMS, so it uses the words each field starts with.
  - Found while building: the header and footer links were written for the home page only ("#dishes"), so off it they led nowhere. Off the home page they now lead home ("/#dishes"); the logo leads to "/", and the header is solid when no hero is on the page.
- **S5, browser and accessibility checks** (#124, REQ-101), the owner's choices on 10 Dec:
  - Q240 (a): browser tests for a few journeys, each on a phone and a laptop: the home page loads with no console errors; the phone menu opens, keeps focus inside and closes; the carousel moves; the enquiry form shows what to fix, then sends; "page not found" answers 404 and its links lead home.
  - Q241 (a): an axe scan of the home page, "page not found" and the open phone menu. Any serious or critical issue fails.
  - Q242 (a): speed stays reported only (REQ-110): the CI database has the starting content, not the real photos.
  - Q243 (a): Chromium only.
  - Q244 (a): its own "Browser checks" job, beside Lighthouse.
  - The starting content has no photos, so the job adds four test dishes with plain test images, so there is a carousel to check. That script refuses any database whose name lacks "e2e".
- **S6, privacy page** (#125, REQ-102), the owner's choices on 10 Dec:
  - Q245 (a): a `/privacy` page inside the site's header and footer, edited in the CMS as "Privacy page", linked from the footer once published.
  - Q246 (a): a plain-English starting draft, written only from what the site does, checked in the code: the enquiry form's fields, the one-way connection code for the hourly limit, no visitor cookies or browser storage, fonts served by the site, and only links (no embeds) to Google Maps and Instagram. Nothing deletes enquiries by itself, so the draft says they are kept until staff delete them; a set keeping period is the client's call. It stays a draft until the owner or the client publishes it; until then `/privacy` answers 404.
  - Q247 (b): the footer link only; no line at the form.
  - Q248 (a): the page is a heading, a short summary and a list of parts, each a heading and its text, where a blank line starts a new paragraph. No rich-text editor: nothing new to install, and every part comes out in the brand style.
- **S7, link checks** (#126, REQ-103), the owner's choices on 10 Dec:
  - Q249 (a): a link on this site is checked. A warning shows for a section link (`/#…`) with no section of that link name, or one switched off (the hero is `#top`); for `/privacy` while unpublished; and for any other address on this site, which has no page. Outside links and phone links are not checked.
  - Q250 (a): the warning shows under the field as the editor types, naming what is wrong and what to check. Saving still works: the editor may be about to add the section.
  - Q251 (a): every link field has it: the header's links and button, the hero's buttons and the careers buttons.
  - The examples in the link fields' help said `/careers`, which has no page; they now say `/#careers`.
  - Q252 (a): a section switched on but with nothing to show is not drawn, so a link to it goes nowhere: it warns too. Only two sections can be empty, Signature dishes with no published dish and Team with no published team member; every other section requires its heading or photo. The warning says where to publish one.

## Order

- **Q169 (a): sections as blocks (S1) come right after the CMS tidy,** so the section switches and button lists are built once, inside the blocks.

1. CMS tidy (#115)
2. Sections as blocks, S1 (#120)
3. Section switches (#116)
4. Buttons as lists (#117)
5. Enquiry form fields (#118)
6. UI review and polish (#119)
7. Then S2 to S7 (#121 to #126), in an order the owner sets.

## Consequences

- Good: editors control what shows, without a developer.
- Good: the plan and its order are written down, so each step can be checked against it.
- Cost: blocks (S1) change how sections are stored, so they come before the switches and buttons (Q169a).
- Cost: S5 adds a browser to CI, so CI takes longer.
