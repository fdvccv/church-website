# Reference Site Analysis — calvaryccv.org

**Inspected:** 24 Nov 2026, by fetching the server-rendered HTML of 24 URLs and extracting structure (headings, links, embeds, forms, footer).
**Purpose:** Understand the information architecture, page templates, content types and integrations of a mature church site. **No copy, imagery, logo or branding from the reference is reused in this project.**

## 0. Method and limitations

| What | Status |
|---|---|
| Homepage, I'm New, Our Beliefs, Staff, Kids, Women, Teaching Library, Teachings, Watch Live, New Events, Recurring Events, one event detail, Find Ways to Serve, one serving detail (Greeters), Local Outreach, International Ministry, Give, Media Sources, one series page (Genesis), one teaching detail (Genesis 1) | **Observed** (HTML) |
| `/about`, `/ministry`, `/community` | Return a short platform error page. They are **dropdown parents with no landing page**. |
| Visual rendering (screenshots), mobile layout, hover/dropdown behaviour | **Not observed.** The HTML was inspected; the page was not rendered in a browser. Responsive notes below are limited to the viewport meta and markup. |
| Theme CSS (colours, spacing) | **Not observed.** The stylesheet is on a separate asset host that this environment could not reach. Font names were read from inline styles. Only `#c0392b` and `#ffffff` appear inline. |
| Content inside the Subsplash embeds (player UI, audio toggle, series filters inside the iframe) | **Not observed.** It's a third-party iframe. |
| Couples, Men, Jr. High, High School, Spanish, Deaf, Family, Compassion, Pastor bio, Contact pages | **Not fetched.** Their structure is inferred only from nav labels. |

## 1. Platform and integrations (observed)

- **CMS/host:** SnapPages, a hosted site builder ("powered by SnapPages" in the footer).
- **Media:** Subsplash embeds for the latest teaching, teaching library, live stream (`…/embed/d/*next-live`) and giving (`…/give?embed=true`). There are also YouTube embeds on Media Sources.
- **Forms:** JotForm (prayer requests, ministry application, giving statement request) and a SnapPages form ("Plan a visit").
- **Event registration:** Planning Center Church Center (`*.churchcenter.com/registrations/events/...`), with separate **Register** and **Serve** links per event.
- **Kids check-in:** KidCheck (mentioned in text).
- **Social:** Facebook, Instagram, YouTube (playlists), Spotify (podcast). The icons sit in a top utility bar on every page.
- **Store:** an external shop link in the Community menu.
- **Icons:** Font Awesome.

## 2. Global navigation (observed, in order)

| Top level | Children |
|---|---|
| Home | — |
| About *(no page)* | I'm New · Our Beliefs · Pastor (bio) · Staff · Prayer Requests *(external form)* |
| Ministries *(no page)* | Couples · Deaf Ministry · Family Ministry · High School · Home School · Jr. High · Kids · Men · Spanish · Women *(alphabetical)* |
| Media | ASF Radio · CCCV Worship · Media Sources · Teachings |
| Events | New Events · Recurring Events |
| Community *(no page)* | Athletics · Addiction Support · Chapel Store *(external)* · Child Dedication · First Responders · Holy Grounds Cafe |
| Serving | Find Ways to Serve |
| Missions | Compassion Ministry · International Ministry · Local Outreach |
| Give | — (styled as a CTA) |

Observations:
- Parent items with no landing page create dead ends if the dropdown isn't open. **We will give every parent a real overview page.**
- Ministries are sorted alphabetically rather than by audience. **We will group by audience** (Adults, Families & Kids, Students, Language & Access).
- There is no global search. **We will add one.**
- Social icons in a top utility strip.

## 3. Homepage composition (observed, in order)

1. **Utility bar:** social icons.
2. **Header:** logo + nav + Give.
3. **Hero:** full-bleed **background video** (Subsplash-hosted file). No headline was found in the HTML.
4. **"Stay Connected" tile grid:** six image tiles, each with a label and "Click To Learn More". The tiles are Our Beliefs, Teachings, New Here?, Social Media, Events and Watch Live. This is the main wayfinding device.
5. **"Latest Teaching":** a Subsplash embed plus an **All Teachings** button.
6. **Footer CTA band:** "Ready to Start Serving?" → **Get Involved**.
7. **Footer:** service times (Sunday ×2 in the Sanctuary, a kids note for infants–6th grade, an ASL-interpreted service, a Spanish service in the Chapel, a Wednesday evening service), contact info (address, office hours Mon–Fri, phone, **emergency evening prayer line**, email), a denominational association logo link and the platform credit.

Notes: the homepage is short and navigational. It has no event, ministry or giving sections on the page itself; those are reached through the tiles. **Our build keeps the tile-style wayfinding idea but adds the richer sections the brief requires** (service times, events, ministries, serving, missions, giving).

## 4. Page inventory and templates

| Page (path) | Purpose | Observed sections / components | Template |
|---|---|---|---|
| `/i-m-new` | First-time visitors | H1 → Welcome Center (where it is, what they help with, coffee) → "Plan a visit" form CTA → What to Expect (worship → announcements → Bible message) → **Where To Go** as 4 audience blocks (Adults, Youth, Children, Spanish), each with a Learn More link | Visitor guide |
| `/our-beliefs` | Doctrine | 4 pillar statements (**Word, Worship, Withness, Witness**), each with a supporting verse → "What We Believe" list of doctrines (God, Jesus, Holy Spirit, Bible, Church, Salvation, Worship, Humanity…), each with scripture references | Statement of faith |
| `/staff` | People | Grouped lists: Ministers (name + role) → Office Staff (name + role). Photos are present as images. | People grid |
| `/kids` | Ministry detail | Welcome copy → video embed → 4 pillars applied to kids → What to Expect (classroom times, **background-checked servants**, **secure check-in**) → "Prepare for your visit" CTA → special events → **age-group cards** (Nursery, Pre-K, Primary, and more) | Ministry detail (rich) |
| `/women` | Ministry detail | Branded ministry name and meaning → **in-page index of sub-ministries** (anchor links) → video → one section per sub-ministry: description, schedule, room, contact methods, or a "check back" season note | Ministry detail (with sub-groups) |
| `/teaching-library` | Teaching archive | **Most Recent** (title, date • speaker, embed) → **Media Library** tabs: **Series · Topics · Speakers · Scripture** → series grid (organised by **book of the Bible**, e.g. Genesis…Proverbs, with year-suffixed reruns) | Library index |
| `/media/series/{id}/{slug}` | Series | H1 series title → list of teachings (title = chapter range, speaker) | Series detail |
| `/media/{id}/{slug}` | Teaching detail | Player embed → H1 title → speaker → **More From {Series}** list | Teaching detail |
| `/teachings` | Alternate library | Full Subsplash library embed + recent teaching | Embed page |
| `/watch-live` | Live | A single Subsplash "next live" embed. **No schedule or fallback text in the HTML.** | Live |
| `/new-events` | Events | H1 → **Upcoming Event Spotlight** (3 featured: image, title, date) → **Current Events** (image cards: title, date or date range). Each links to a detail page with a year-prefixed slug (`/26-…`). | Event list |
| `/26-{event}` | Event detail | Description → schedule and check-in details → ticket tiers and prices → **fact block** (date, location, cost, contact name, phone + ext, email) → **Register** and **Serve** buttons (Church Center) → guest speaker bio | Event detail |
| `/recurring-events` | Ongoing groups | Image cards: name + (owning ministry) in parentheses, each linking to a detail page | Recurring list |
| `/find-ways-to-serve` | Volunteer | Intro → **Ministry Application** (external form) → grid of image cards per serving area (Chapel Store, Cleaning, Compassion, Dinner, Greeters, Grounds, Café, Kids…) | Serve directory |
| `/greeters` | Serve detail | Servant description → contact (name, email, phone) → Ministry Application button | Serve detail |
| `/local-outreach` | Missions | One section per outreach (College, Door-to-Door…): what it is, requirement (an application on file), **dated schedule**, meeting place, contact block | Outreach list |
| `/international-ministry` | Missions | Cards for daughter churches and supported missionaries (region + missionary name) → detail pages | Missions grid |
| `/give` | Giving | H1 → Matthew 6:21 → embedded giving form (Subsplash) → giving-statement request (external form) → **FAQ** (where to give: in person / online / app; statements; why give; tithe vs offering; how gifts are used; designated gifts) | Giving |
| `/media-sources` | Other media | Video series blocks (title + YouTube embed + description) → social links | Media resources |

## 5. Content types identified

| Type | Fields seen |
|---|---|
| Teaching | title, date, speaker, series, (scripture via the series/book), media embed |
| Series | title (usually a book of the Bible), teachings |
| Speaker | name (e.g. senior pastor, guest speakers) |
| Event | title, image, date or date range, time, location, cost / ticket tiers, contact (name, phone, ext, email), register URL, serve URL, description, guest bio, featured flag |
| Recurring event | name, owning ministry, image, detail |
| Ministry | name, branded sub-name, description, pillars, sub-groups (schedule, room, contact), age groups, video, contacts |
| Serving opportunity | name, image, description, contact, application link |
| Outreach | name, description, requirements, dates, meeting place, contact |
| Missionary / partner | region, name, detail |
| Staff member | name, role, group (Ministers / Office), photo |
| Service time | day, time, location (building), language, notes (kids, ASL) |
| Belief | title, statement, scripture references |

## 6. Calls to action (observed)

Plan a visit · Learn More (everywhere) · All Teachings · Watch live · Register / Serve (events) · Ministry Application · Get Involved (footer band) · Give · Request Giving Statement · Prayer Requests.

## 7. Design observations

- **Typography:** condensed, all-caps display faces (**Bebas Neue**, **Big Noodle Titling**) for headings, and a geometric sans (**Outfit**) for body text. This gives a bold, poster-like voice.
- **Colour:** the theme stylesheet couldn't be fetched. The only inline colours are a red (`#c0392b`) and white. *Not enough evidence to describe the palette. We are not matching it.*
- **Imagery:** heavy use of photography. Image tiles serve as navigation, events are image-led, and the hero is a video.
- **Patterns:** image tile grids with a label, alternating text sections, embedded video, a repeated footer with service times and contact.
- **Responsive:** the standard viewport meta is present. Mobile navigation behaviour was **not observed**.

## 8. Functional requirements derived

1. Every nav parent needs a landing page (fixes the dead ends seen on the reference).
2. A teaching library browsable by **series, topic, speaker and scripture (book)**, with a series page, a detail page and "More from series".
3. Events with **featured/spotlight**, **date ranges**, **recurring** events, a **fact block**, separate **Register/Serve** links, and automatic hiding of expired events.
4. Ministries with **sub-groups**, **age groups**, schedules, rooms and contacts.
5. Serving areas each with a detail page and one shared **ministry application** form.
6. Outreach entries with **dated schedules** and meeting places.
7. Giving through an **external secure provider**, plus a giving FAQ and a statement request.
8. Footer service times including **language and accessibility (ASL)** notes and an **after-hours prayer line**.
9. A live page with a real embed plus **schedule and fallback** (the reference shows only the embed).
10. Visitor "plan a visit" form, prayer request form, contact form.

## 9. Where this build intentionally differs

- Original brand ("Grace Valley Chapel" placeholder), palette, type, copy and photography (Unsplash-licensed).
- Audience-grouped ministries, global search, parent overview pages, live-page fallback.
- First-party forms with server-side validation instead of third-party form links. Providers remain configurable.
- The homepage carries more information directly, per the project brief.
