# Requirements

Each requirement has a permanent id. Status: `Proposed` → `Accepted` (by the project owner) → `Done` (code merged and test passing), or `Parked` / `Dropped`.
The **Source** column says where it came from, so every requirement traces back to a person or a decision.

| ID | Requirement | Source | Status |
|---|---|---|---|
| REQ-001 | Our team and the client's staff can sign in to a web admin to manage site content. | Owner, 7 Dec 2026; ADR-0004 | Done |
| REQ-002 | An **admin** role (our team) can do everything, including managing users and settings. | ADR-0005 | Done |
| REQ-003 | An **editor** role (client staff) can create, edit and publish content, but cannot manage users or the app's own settings. Restaurant details (locations, site details) are content, not settings (ADR-0040 Q62). | ADR-0005, ADR-0040 | Done |
| REQ-004 | All access rules are defined in code in one module, so every permission change goes through a reviewed PR. | ADR-0006 | Done |
| REQ-005 | A media library stores photos and video for the site. | ADR-0007 | Done |
| REQ-006 | Media items carry alt text, so the site can meet accessibility needs. | Proposed by assistant, accepted by owner 7 Dec 2026 | Done |
| REQ-007 | Each user has exactly one role: `admin` or `editor`. | ADR-0019 Q19 | Done |
| REQ-008 | Only admins can create, edit and delete user accounts; they can create admins and editors. Editors can see and edit only their own account (name, email, password). | ADR-0019 Q20, Q21 | Done |
| REQ-009 | Only admins can set or change a user's role; editors cannot, even on their own account. | ADR-0019 Q22 | Done |
| REQ-010 | The first user ever created becomes admin; later users start as editor unless an admin picks admin. | ADR-0019 Q23 | Done |
| REQ-011 | The last remaining admin cannot be deleted or demoted. | ADR-0019 Q24 | Done |
| REQ-012 | Signed-in users (admins and editors) can upload, edit and delete media. | ADR-0019 Q25 | Done |
| REQ-013 | Anyone, including the public, can view media. | ADR-0019 Q26 | Done |
| REQ-014 | The public (not signed in) can only read **published** content; drafts are visible only to signed-in users. | ADR-0032 Q32 | Done |
| REQ-015 | Editors and admins can save drafts, publish, and see and restore earlier versions of content. | ADR-0032 Q32 | Done |
| REQ-016 | In collections where order matters, editors can drag items into order, and that order is what the site uses. | ADR-0032 Q34 | Done |
| REQ-017 | Admins and editors can manage team members: each is a photo (required), shown in the home page's team carousel, with its description in Media read aloud. Name, role, bio, team and featured were removed (ADR-0060 Q157, Q158). | ADR-0033, ADR-0049 Q105, ADR-0060 Q157, Q158 | Done |
| REQ-018 | Admins and editors can manage job openings: a title, a team (from the Teams list), a job type (from the Job types list) and a description (all required), plus optional "how to apply" text and an optional closing date. | ADR-0035 Q42, ADR-0042, ADR-0049 | Dropped |
| REQ-019 | The public does not see a job opening after its closing date (it stays visible through the closing day, India time). It stays in the admin. | ADR-0035 Q44, ADR-0049 | Dropped |
| REQ-020 | Job openings are listed newest first. | ADR-0035 Q46, ADR-0049 | Dropped |
| REQ-021 | Admins and editors can manage gallery photos: a photo and a category (required), an optional caption, and a "show on home page" flag (default no). Photos have drafts and can be dragged into order. | ADR-0036 Q47, Q49, Q51 | Done |
| REQ-022 | Gallery photos accept images only, not video. | ADR-0036 Q50 | Done |
| REQ-023 | Admins and editors can add, rename, delete and reorder gallery categories; the public can read them. A new site starts with v14's The Restaurant and Events. | ADR-0036 Q48, Q48.1, Q48.4, Q48.5, ADR-0053 Q111 | Done |
| REQ-024 | A gallery category that photos still use cannot be deleted; the message says how many photos use it. | ADR-0036 Q48.3 | Done |
| REQ-025 | Admins and editors can manage banquet spaces: a name, a type (from the Space types list), a capacity (maximum guests) and at least one photo (images only), all required, plus an optional description and an optional list of features. | ADR-0038 Q53, ADR-0042, ADR-0049 | Dropped |
| REQ-026 | Admins and editors can manage banquet packages: a name, a short description and at least one highlight (all required), plus optional spaces it's available in and an optional minimum number of guests. Packages have no price. | ADR-0038 Q52, Q54, ADR-0049 | Dropped |
| REQ-027 | Deleting a banquet space removes it from every package's "available in" list. | ADR-0038 Q52, ADR-0049 | Dropped |
| REQ-028 | Admins and editors can manage catering services: a name and a short description (up to 300 characters), both required, plus an optional icon and an optional photo (images only). Services have drafts and can be dragged into order. | ADR-0039 Q57, Q59, Q60, ADR-0049 | Dropped |
| REQ-029 | A catering service's icon must be an SVG or PNG image. | ADR-0039 Q58, ADR-0049 | Dropped |
| REQ-030 | Admins and editors can manage locations. Each has a name and a status (Open or Coming soon). An **Open** location also needs an address, a Google Maps link, latitude and longitude, and at least one phone number; email, WhatsApp, opening hours, an hours note and branch links (platform from the Branch link platforms list) are optional. A **Coming soon** location needs only its name. Locations can be dragged into order; the first is the main branch. | ADR-0040 Q63, Q67, Q67.1, Q67.2, Q67.3; ADR-0042 | Done |
| REQ-031 | Opening hours are structured: each row has one or more days, an opening time and a closing time (24-hour HH:MM). | ADR-0040 Q64 | Done |
| REQ-032 | Locations and site details have no drafts: saving makes a change live. Every change is kept in a version history that admins and editors can see and restore; the public can read the details but not the history. | ADR-0040 Q62, Q65 | Done |
| REQ-033 | A Site details settings page holds the brand-wide social links (platform from the Social platforms list), editable by admins and editors. | ADR-0040 Q67.2, ADR-0042 | Done |
| REQ-034 | A one-off command fills in Perinthalmanna (Open, with its confirmed details and v14's hours: every day 11:30 to midnight), the Instagram link and the company name, only where the data is still empty; it also fills empty hours on an existing Perinthalmanna. | ADR-0040 Q66, Q67.5, ADR-0049 Q98 | Done |
| REQ-035 | Admins and editors can manage blog posts: a title, a cover image (images only), a summary (up to 200 characters), a body and a category, all required. Posts have drafts and version history, and are listed newest first by published date. | ADR-0041 Q68, ADR-0049 | Dropped |
| REQ-036 | Each post has a web address made from its title (lowercase, words joined by hyphens), which editors can change; no two posts share one. | ADR-0041 Q68; ADR-0032 Q35, ADR-0049 | Dropped |
| REQ-037 | A post's published date is set automatically the first time it's published, is not changed by later edits, and can be changed by an editor. | ADR-0041 Q68, ADR-0049 | Dropped |
| REQ-038 | Admins and editors can add, rename, delete and reorder blog categories; the public can read them. A new site starts with Events, Chef specials and Articles. A category that posts still use cannot be deleted. | ADR-0041 Q69, ADR-0049 | Dropped |
| REQ-039 | Each post has SEO fields (meta title, description and share image) that editors can fill in or generate from the title, summary and cover image. | ADR-0041 Q71, ADR-0049 | Dropped |
| REQ-040 | The post body allows only headings (H2, H3), bold, italic, underline, bulleted and numbered lists, links, quotes and images from the media library. | ADR-0041 Q73, ADR-0049 | Dropped |
| REQ-041 | A post can optionally name an author from Team members. | ADR-0041 Q70, ADR-0049 | Dropped |
| REQ-042 | The options of every data dropdown (Branch link platforms, Social platforms, and the enquiry form's Guest ranges, Catering occasions and Banquet occasions; Job types and Space types were removed with ADR-0049, and Teams with ADR-0060 Q158) are editable lists: admins and editors add, rename, delete and reorder them; the public reads them. Names are unique within a list. A field accepts only an item that exists in its own list. | ADR-0042, ADR-0049, ADR-0054, ADR-0060 | Done |
| REQ-043 | A list item that content still uses cannot be deleted (including use in Site details); the message says who uses it. | ADR-0042 | Done |
| REQ-044 | Branch link platforms and social platforms can have an optional icon (SVG or PNG only). | ADR-0042 | Done |
| REQ-045 | A one-off command fills each empty dropdown list with its starting values, in order, and leaves lists that already have items alone. | ADR-0042 | Done |
| REQ-046 | A Header settings page holds up to 8 links, in order, each with words (at most 30 characters) and a target: a page on this site (starting with /) or a full https:// web address. Admins and editors edit it; the public reads it; its version history is visible only to signed-in users. | ADR-0044 Q77 | Done |
| REQ-047 | The header has an optional highlighted button (a list of at most one, REQ-094) with editable words (at most 30 characters) and a target (same rules as REQ-046). No row hides it; a row needs both words and a link. | ADR-0044 Q79, ADR-0061 Q178 | Done |
| REQ-048 | Site details holds an optional logo for light backgrounds and one for dark backgrounds, SVG or PNG only. | ADR-0044 Q78 | Done |
| REQ-049 | A one-off command fills an empty header with the links and button from Jafer's home page v14 (Menu, Restaurant, Catering & Banquets, Team, Careers; button Enquire), and never overwrites what an editor changed. | ADR-0044, ADR-0049 | Done |
| REQ-050 | Site details holds an optional company name (at most 60 characters) for the footer, editable by admins and editors and readable by the public. The one-off site details command fills it with Castle Restaurants when empty. | ADR-0045 Q85 | Done |
| REQ-051 | The admin's sign-in page and menu show the logo uploaded in Site details: the light-background logo in light mode and the dark-background one in dark mode (either one if only one is uploaded), or Payload's own logo if none is uploaded. | ADR-0046 Q88a, Q89b, Q90a | Done |
| REQ-052 | The admin's browser tab shows "GrinTable" in its title and the uploaded logo as its icon. | ADR-0046 Q88a, ADR-0049 Q97 | Done |
| REQ-053 | The admin's main buttons and the current menu page use the brand colours: teal (#004547) in light mode, gold (#FFD18B) in dark mode. | ADR-0046 Q88b | Done |
| REQ-054 | A media file that anything uses (team members, gallery photos, platform icons, signature dishes, event videos and their still images, Site details logos, the Home page's hero, phone hero, still images and kitchen video), drafts included, cannot be deleted; the message says who uses it. | ADR-0047 Q91, ADR-0049 | Done |
| REQ-055 | Media accepts only JPEG, PNG, WebP, AVIF, GIF and SVG images (at most 10 MB) and MP4 and WebM videos (at most 100 MB), checked by the file's content; the message gives the limit and the file's size. | ADR-0047 Q92, Q93 | Done |
| REQ-056 | SVG files are cleaned on upload: scripts and event handlers are removed. | ADR-0047 Q94 | Done |
| REQ-057 | Deleting a team member clears them as author on their posts (live and newest draft); the posts stay as they are otherwise. | ADR-0047 Q95, ADR-0049 | Dropped |
| REQ-058 | CI fails when requirements, the traceability table and the tests disagree: a requirement without a row, a row without a requirement, a missing test file or test, a test naming an unknown requirement, or Done in one place but not the other. Rows that only a person can check start with "Manual:". | ADR-0048 | Done |
| REQ-059 | The admin doesn't force a theme: it follows each person's computer (light or dark), and each person can switch it. | ADR-0046 Q96 | Done |
| REQ-060 | The home page's text is edited in a Home page settings page, one tab per v14 section; every label, heading and intro is required and has a length limit; buttons need both words and a link (a page, a web address or a phone link). The public reads it; only signed-in users change it; no drafts, version history kept. | ADR-0050 Q108 | Done |
| REQ-061 | The hero is one image or one video; a video needs a still image (which must be an image). A file the hero uses cannot be deleted. | ADR-0050 Q107 | Done |
| REQ-062 | The Restaurant section can have a kitchen video (optional, videos only), with a still image required when there is one. | ADR-0049 Q102, ADR-0050 | Done |
| REQ-063 | A one-off command fills the home page with v14's words, only in sections that are still empty. | ADR-0050 Q108 | Done |
| REQ-064 | Admins and editors manage signature dishes: a dish name (required, up to 60 characters, also the photo's description) and a photo (required), nothing else; drafts, version history and drag to order. A photo a dish uses cannot be deleted. | ADR-0049 Q100, ADR-0051 Q114 | Done |
| REQ-065 | Dish photos are images only, of any shape; the site crops them to 4:5 around the focus point set on the photo. | ADR-0050 Q109, ADR-0051 | Done |
| REQ-066 | Admins and editors manage event videos: a title (required, up to 60 characters), a video and a still image (both required), nothing else (the length is read from the file); drafts, version history and drag to order. Files an event video uses cannot be deleted. | ADR-0049 Q102, ADR-0052 Q112, Q115 | Done |
| REQ-067 | An event video's video field takes only videos, and its still image only images. | ADR-0052 | Done |
| REQ-068 | Anyone can send v14's enquiry form: type (Catering or Banquet booking), event date, guests, name and mobile (all required); catering adds an occasion (required) and a venue or area (optional); a banquet booking adds its own occasion (required). Every enquiry starts as New; a visitor cannot set the status. | ADR-0054 | Done |
| REQ-069 | Admins and editors see enquiries and change only their status (New, Called, Done); the visitor's answers stay as sent. Only admins delete. The public cannot read enquiries. | ADR-0054 Q113 | Done |
| REQ-070 | The mobile is an Indian mobile (10 digits starting 6 to 9, optional +91 or 0); the event date is today or later, India time, when sent. | ADR-0054 Q118, Q119 | Done |
| REQ-071 | The form's choices are editable lists (Guest ranges, Catering occasions, Banquet occasions) that start with v14's values; the public reads them; a choice an enquiry uses cannot be deleted. | ADR-0054 Q117 | Done |
| REQ-072 | Spam protection: a hidden trap field, and at most 5 enquiries per hour from one connection (signed-in users aren't limited); only a one-way fingerprint of the connection is stored, and nobody can read it. | ADR-0054 Q113, Q120 | Done |
| REQ-073 | A one-off command imports v14's photos and videos (dishes, gallery, team, event videos, hero, kitchen video) with v14's descriptions, published, filling each part only while it is empty. | ADR-0055 Q110, Q121 | Done |
| REQ-074 | The admin home page shows how many enquiries are New, in words, linking to the enquiries list filtered to New; highlighted in the brand colour while any are waiting. | ADR-0056 Q124 | Done |
| REQ-075 | The hero can have a separate image or video for phones (optional; phones fall back to the main hero); a phone video needs its own still image; a file it uses cannot be deleted. | ADR-0057 Q123.1, Q123.2 | Done |
| REQ-076 | Every photo gets 560 and 1000 pixel wide WebP copies on upload (never wider than the original; none for SVGs or videos); a one-off command makes them for photos uploaded earlier. | ADR-0057 Q123.3 | Done |
| REQ-077 | Tests save their uploads to their own folder (`media-test`), emptied at the start of each run; the site's `media` folder holds only real files. | ADR-0058 Q126 | Done |
| REQ-078 | GraphQL is off and its routes are removed; content is read through the regular API only. | ADR-0058 Q127 | Done |
| REQ-079 | The public home page at `/` follows v15's design in v15's order: header, hero, signature dishes, the restaurant, catering and banquets with the enquiry form, team, careers, footer, and the quick-action bar on phones. Reviews and the Google rating are left out until reviews are unparked. | ADR-0060 Q134, Q135, Q137, Q144 | Done |
| REQ-080 | Everything the page shows comes from the CMS: section words, built-in words, photos, videos, links, phone, address, hours and logos; nothing is typed into the page's code. | ADR-0060 Q143 | Done |
| REQ-081 | The page's built-in words are edited in Home page settings next to their section, with words used everywhere in a Shared words tab; each is required and has a length limit; each starts as v15's wording, and a message must keep its `{field}` or `{count}`. | ADR-0060 Q143, Q146 | Done |
| REQ-082 | Site details has three optional uploads, SVG or PNG like the logos: an emblem, a compact logo for dark backgrounds and one for light; a file they use cannot be deleted; a one-off command uploads Jafer's files (and, Q148a, his two full logos) when they're empty. | ADR-0060 Q145, Q147 | Done |
| REQ-083 | With an emblem the page opens with v15's emblem animation and the site's and admin's tab icons use it; without one there is no animation and the tab icon uses the logo. Without compact logos the header keeps the full logo when scrolled. | ADR-0060 Q147 | Done |
| REQ-084 | The page is built ahead of time and rebuilt as soon as anything it shows is published or changed. | ADR-0060 Q139 | Done |
| REQ-085 | Photos use the 560 and 1000 pixel copies, the browser choosing the size; phones show the phone hero when there is one. | ADR-0060 Q140 | Done |
| REQ-086 | The fonts (Albert Sans, Marcellus) are served by the site itself; the page makes no requests to Google. | ADR-0060 Q141 | Done |
| REQ-087 | The enquiry form sends to `/api/enquiries`, with its choices from the CMS lists, the hidden trap field, v15's checks and messages, and the server's errors shown next to their field. | ADR-0060 Q138 | Done |
| REQ-088 | The page behaves like v15: carousels with arrows, swipe, keys and a counter; the phone menu; the header changing on scroll; the kitchen video playing muted when in view; event videos playing with sound when pressed; the date picker; less motion when the visitor asks for it. | ADR-0060 Q134 | Done |
| REQ-089 | Home page settings has a Search & sharing tab: page title (required, up to 70 characters) and description (required, up to 200), and optional link-preview title, description and image (images only; a file it uses cannot be deleted). The page uses them, falling back to the title, description and hero image; a one-off command fills v15's wording. | ADR-0060 Q149 | Done |
| REQ-090 | Home page settings' Restaurant and Catering & Banquets tabs each pick a gallery category; the section's carousel shows that category's published photos ticked "Show on home page", in the editors' order. A category the home page uses cannot be deleted. The v14 import ticks its photos and sets the two pickers. | ADR-0060 Q151, Q152 | Done |
| REQ-091 | The enquiry checks' messages are editable enquiry words in Home page settings: the form's missing-answer message, and the server's messages for a mobile that isn't Indian, a missing or past event date and a missing occasion; the form shows the server's message next to its field. | ADR-0060 Q156, Q159 | Done |
| REQ-092 | In the CMS, every list row and every group in Home page settings and Site details starts closed; groups open with a click. No field changes. | ADR-0061 Q164 | Done |
| REQ-093 | The hero and each section block have a "Show on page" switch, on by default. A switched-off one is left out of the page with every link to it (menu, footer, header and hero buttons), and its content is kept; with no enquiry form on the page, visitors' enquiries are refused with an editable message. | ADR-0061 Q174–Q177 | Done |
| REQ-094 | Every button spot is a list of buttons, each with words (at most 30 characters), a link (same rules as REQ-046) and a style: filled, outline or text link. New buttons are filled. At most 2 in the hero, 2 in careers and 1 in the header; the page shows them in order. | ADR-0061 Q165, Q178 | Planned |
| REQ-095 | The enquiry form's core fields (type, event date, guests, occasion, venue, name, mobile) can each be required or optional, with editable words and errors; editors can add extra questions (short text, long text, number, dropdown, date), each optionally required, whose answers are saved with the enquiry and shown in the admin. | ADR-0061 Q166 | Planned |
| REQ-096 | The page gets the design changes the owner picks from a review on phone and laptop, plus their own; phone and laptop can differ. | ADR-0061 Q167, Q168 | Planned |
| REQ-097 | Everything below the hero is a list of section blocks (v15's six kinds) that editors can add, remove and reorder; a kind can appear more than once. Each block has a link name that links jump to; link names are unique, and the page has at most one enquiry form. | ADR-0061 Q170–Q173 | Planned |
| REQ-098 | Later (S2): editors can preview unpublished changes on the page. Details decided when it starts. | ADR-0061 S2 | Planned |
| REQ-099 | Later (S3): well-built SEO: on-page, technical and off-page, with proper CMS fields. Its own plan when it starts. | ADR-0061 S3 | Planned |
| REQ-100 | Later (S4): branded 404 and error pages. Details decided when it starts. | ADR-0061 S4 | Planned |
| REQ-101 | Later (S5): browser, accessibility and speed checks run in CI. Details decided when it starts. | ADR-0061 S5 | Planned |
| REQ-102 | Later (S6): a privacy page, editable in the CMS. Details decided when it starts. | ADR-0061 S6 | Planned |
| REQ-103 | Later (S7): the CMS warns when a link points to a hidden or missing section. Details decided when it starts. | ADR-0061 S7 | Planned |

Content: partly unparked by ADR-0031 (Team, Careers, Catering, Banquet packages, Enquiries, Gallery) and ADR-0034 (Site details, Blog / News). Dishes, reviews (ADR-0030) and the home layout stay parked.
