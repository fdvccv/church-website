# Planning: Sitemap, Journeys, Architecture, Content Model, Design System

## 1. Sitemap

```
/                                Home
/im-new                          I'm New (plan your visit)
/about                           About overview
  /about/beliefs                 Our Beliefs
  /about/leadership              Leadership
  /about/staff                   Staff
  /about/church-information      Church Information (campus, rooms, accessibility, FAQ)
/contact                         Contact (+ prayer request)
/ministries                      Ministry directory (searchable, grouped by audience)
  /ministries/[slug]             Ministry detail (couples, men, women, kids, junior-high, high-school, spanish, family, deaf)
/media                           Media overview
  /media/latest                  Latest teaching
  /media/teachings               Teaching library (search, filters, sort, load more)
  /media/teachings/[slug]        Teaching detail
  /media/series/[slug]           Series detail
  /media/live                    Live stream
  /media/worship                 Worship
  /media/resources               Media resources (podcast, video series, apps)
/events                          Upcoming events
  /events/recurring              Recurring events
  /events/calendar               Month calendar (?month=YYYY-MM)
  /events/[slug]                 Event detail (+ registration)
/community                       Community resources overview
  /community/support             Support ministries
  /community/resources           Church resources
/serve                           Find ways to serve (directory)
  /serve/[slug]                  Serving opportunity detail
  /serve/apply                   Ministry application form
/missions                        Missions overview
  /missions/local-outreach
  /missions/compassion
  /missions/international
/give                            Giving (external secure provider + FAQ)
/prayer                          Prayer request
/search                          Site search
/privacy, /terms                 Legal (drafts for church review)
/admin                           Decap CMS (content editing)
```

## 2. Primary user journeys

| Who | Goal | Path |
|---|---|---|
| First-time visitor | Know when and where to go and what to expect | Home hero **Plan Your Visit** → /im-new (times, kids, directions, form) → confirmation |
| Parent | Know that kids are safe and cared for | Home → Kids card → /ministries/kids (age groups, check-in, safety) |
| Member | Catch up on a missed teaching | Header **Media → Teaching Library** → filter by series or book → detail → play |
| Member | Join an event | Home Events → /events/[slug] → register (external platform or built-in form) |
| Volunteer | Start serving | Home Serving → /serve → opportunity → /serve/apply?area=… → confirmation |
| Giver | Give securely | Header **Give** → /give → external provider |
| Someone in need | Ask for prayer | Footer/About → /prayer → confidential submission |
| Remote viewer | Watch live | Media → Live → stream when live, otherwise schedule and recent teachings |

## 3. Technical architecture

**Stack:** Next.js 15 (App Router, React Server Components, TypeScript), Tailwind CSS v4, Zod, Decap CMS.

Why:
- **Static generation with ISR.** Pages are prebuilt for speed and SEO. Date-sensitive pages (events, calendar, live) revalidate hourly or render on request, so expired events disappear without a redeploy.
- **Server Components** keep client JavaScript small. Only interactive pieces (nav, filters, forms, video facade) ship JS.
- **Route Handlers** give a secure server for forms. Secrets never reach the browser.
- **Git-based CMS (Decap).** Staff edit through a web UI at `/admin`. Content is versioned in Git, which gives an audit trail, drafts and a review workflow, and requires no database to secure, back up or pay for. Content lives in `/content` as JSON validated by Zod at build time, so a bad edit fails the build instead of breaking the site.

```
content/*.json ──(Zod schemas: src/lib/schemas.ts)──> src/lib/content.ts ──> Server Components (pages)
                                                                          └─> sitemap.ts / search
Browser form ──POST──> /api/forms/[form] ──> validate (Zod) ─> spam checks (honeypot, timing, rate limit, optional Turnstile)
                                                         └─> deliver: Resend email | webhook (CHMS/Zapier) | local file (dev)
/admin (Decap) ──OAuth──> Git repo ──commit──> host rebuild (Vercel / Netlify)
```

## 4. Content model

| Collection | Key fields |
|---|---|
| `settings/site.json` | name, tagline, description, address, geo, phone, prayerLine, email, officeHours, timezone, social[], givingUrl, chmsUrl, live {youtubeChannelId}, placeholder flag |
| `settings/services.json` | services[]: name, day, time, endTime, location, language, notes, kids, asl |
| `settings/home.json` | hero (eyebrow, title, text, image, CTAs), welcome, featured ministries, serving and missions copy, giving copy |
| `settings/beliefs.json` | pillars[], beliefs[] (title, text, refs) |
| `ministries/*.json` | slug, name, audience group, image, summary, body, leader/contact, schedule[], location, ageGroup, groups[], ctas, status |
| `teachings/*.json` | slug, title, date, speaker, series, scripture {book, ref}, topics[], youtubeId, audioUrl, duration, summary, body, status |
| `series/*.json` | slug, title, book, image, description |
| `speakers/*.json` | slug, name, role, bio |
| `events/*.json` | slug, title, category, ministry, image, startDate, endDate, startTime, endTime, location, address, cost, summary, body, registration {type: none, external or form; url}, serveUrl, featured, status |
| `recurring/*.json` | slug, title, ministry, image, recurrence {freq: weekly or monthly, weekday, nth}, time, location, summary, status |
| `serving/*.json` | slug, name, area, image, summary, body, requirements[], schedule, contact, status |
| `outreach/*.json` | slug, type (local, compassion or international), title, image, summary, body, dates[], meetingPlace, contact, region, status |
| `staff/*.json` | slug, name, role, group (leadership or staff), photo, bio, order, status |

Every collection item has `status: draft | published`. Drafts are excluded from production builds and shown in Preview (Draft) Mode.

## 5. Design system

- **Voice:** editorial and warm. A serif display face (Fraunces) carries headlines and scripture, a humanist sans (Inter) carries body and UI, and small letter-spaced eyebrow labels mark sections.
- **Colour tokens:** ink `#16202C`, navy `#1E3048`, paper `#FAF7F2`, sand `#F2ECE2`, line `#E4DCCF`, stone `#59616B` (secondary text, 5.9:1 on paper), accent `#C2923A` (decorative and button fill with ink text), accent-ink `#875E14` (accent text, 5.4:1), olive `#55644A`, danger `#A3261E`, success `#2F6B3D`.
- **Type scale** (fluid, clamp): display 3.0→4.75rem, h1 2.4→3.5, h2 1.9→2.6, h3 1.3→1.5, body 1.0625rem with 1.65 line-height, small 0.875.
- **Spacing:** 4px base. Section padding 72→128px fluid. Container 1240px with 20→40px gutters.
- **Radius:** small 6px (inputs, buttons), medium 10px (cards and images). Corners are kept restrained.
- **Shadow:** two levels only: `sm` for raised cards on hover, `lg` for menus and the drawer.
- **Breakpoints:** sm 640, md 768, lg 1024, xl 1280.
- **Motion:** 150–250ms ease-out on hover and focus. Menus fade and slide 4px. Everything is disabled under `prefers-reduced-motion`.

## 6. Implementation plan

1. Scaffold, tokens, layout shell (header, mega menu, mobile drawer, footer).
2. Content schemas, loader and demo content.
3. Homepage sections.
4. Templates: about, ministries, media, events, serving, missions, community, give, contact, prayer, legal, search.
5. Forms API and form components; integrations (YouTube, giving, maps, Church Center).
6. CMS (Decap config, local backend, preview mode).
7. SEO: metadata, JSON-LD, sitemap, robots, OG image.
8. Testing: typecheck, unit tests (dates, schemas, forms), Playwright crawl (links, console, overflow at 5 widths, axe), Lighthouse.
9. Docs: README, deployment, testing report, integrations, launch content checklist.

## 7. Page inventory (as built)

| Route | Template / key components | Data source |
|---|---|---|
| `/` | Hero, Welcome + visit Form, ServiceTimesList, LatestTeaching, MinistryCard grid, EventCard grid, Serving, Missions, Giving | settings/home, services, teachings, ministries, events, serving, outreach |
| `/im-new` | PageHeader (photo), ServiceTimesList, expectations, where-to-go, Faq, MapEmbed, visit Form | home, services, visit-faq |
| `/about` · `/about/beliefs` · `/about/leadership` · `/about/staff` · `/about/church-information` | Overview tiles · pillars + definition list · PeopleGrid · grouped PeopleGrid · facts + MapEmbed + Faq | pages, beliefs, staff, site |
| `/contact` · `/prayer` | Contact details + contact Form · confidential prayer Form + crisis info | site, forms |
| `/ministries` · `/ministries/[slug]` | MinistryDirectory (search, audience filter) · detail with schedule, ContactBlock, groups, related events and teaching | ministries, events, teachings |
| `/media` · `/media/latest` · `/media/teachings` · `/media/teachings/[slug]` · `/media/series/[slug]` | Tiles · TeachingDetail · series strip + TeachingLibrary · TeachingDetail (VideoPlayer, audio, Share, related) · series grid | teachings, series, speakers |
| `/media/live` · `/media/worship` · `/media/resources` | Live status + embed or fallback, schedule, recent · prose + CTA · resource links | site.live, services |
| `/events` · `/events/recurring` · `/events/calendar` · `/events/[slug]` | Spotlight + EventBrowser · recurrence cards · month grid / agenda · detail with fact list, registration, map, JSON-LD | events, recurring |
| `/serve` · `/serve/[slug]` · `/serve/apply` | Steps + ImageCard by area · detail with requirements · application Form | serving |
| `/missions` (+3) · `/community` (+2) | SectionOverview · OutreachPage (alternating OutreachSections) | outreach |
| `/give` | Verse, ways to give, external provider panel, Faq | site, home.giving, giving-faq |
| `/search` · `/privacy` · `/terms` · `/accessibility` · 404 | Search results · LegalPage | all collections |
