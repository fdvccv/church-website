# Fuente de Vida: sitio web de la iglesia (Next.js + Decap CMS)

> **Language:** the public site, its URLs (`/ministerios`, `/medios/ensenanzas`, `/eventos`…), forms, dates and the `/admin` editor are in **Spanish**. Old English URLs redirect permanently to their Spanish equivalents (`next.config.ts`). These developer docs remain in English.

A complete, production-ready church website. It welcomes visitors, publishes Bible teaching, promotes events, organises ministries, recruits volunteers, showcases missions and connects people to giving. Church staff edit the content in a browser at `/admin`, with no code required.

> **Demo content.** The site ships branded as **Fuente de Vida** with placeholder details. Names, addresses, phone numbers (555‑01xx) and emails (example.org) are fictional. A banner says so on every page until `isPlaceholder` is switched off. See [docs/LAUNCH_CHECKLIST.md](docs/LAUNCH_CHECKLIST.md).

**Live test site:** https://church-website-fdvccv.netlify.app (Netlify, public). Form submissions on the test site are stored privately in Netlify Blobs (Netlify dashboard → site → Blobs → `form-submissions`).

## What's included

| Area | Pages / features |
|---|---|
| Visitors | Homepage (hero, welcome + visit form, service times, latest teaching, ministries, events, serving, missions, giving), I'm New, Church Information, Contact, Prayer |
| About | Overview, Beliefs, Leadership, Staff |
| Ministries | Searchable and filterable directory; 9 detail pages with schedules, groups, contacts, related events and teaching |
| Media | Teaching library (search, series, book, speaker and topic filters, sorting, load more, URL-shareable filters), teaching detail (privacy-friendly YouTube player, audio, share, related), series pages, Latest, Live (honest status and fallback), Worship, Media Resources |
| Events | Upcoming list (search, category and date filters, spotlight), recurring events (weekly and nth-weekday rules), month calendar with mobile agenda view, event detail (external or built-in registration, map, JSON-LD) |
| Serve | Directory by area, opportunity detail, ministry application form |
| Missions & Community | Local outreach, compassion, international, support ministries, church resources |
| Give | External secure-provider button, ways to give, FAQ. No fake payment form. |
| Platform | Global search, breadcrumbs, 404 and error pages, sitemap, robots, Open Graph image, JSON-LD (Church, Event, VideoObject, BreadcrumbList), security headers and CSP, draft preview mode |

## Tech stack, and why

- **Next.js 15 (App Router) + React 19 + TypeScript.** Pages are statically generated with hourly revalidation, so they're fast and SEO-friendly. Expired events still drop off without a redeploy. Server Components keep client JavaScript to about 102–118 kB per page.
- **Tailwind CSS v4.** Design tokens live in one `@theme` block (`src/app/globals.css`).
- **Zod.** Validates every content file at build time and every form submission on the server.
- **Decap CMS (Git-based).** A web editor at `/admin` with drafts, a review workflow, image uploads, live preview and full history through Git. There's no database to secure or back up. See [docs/CMS_GUIDE.md](docs/CMS_GUIDE.md).
- **Forms:** Next.js Route Handlers deliver to email (Resend), a webhook (Zapier, Make or a church management system), or a private file in development. Spam protection uses a honeypot, a timing check, rate limiting, same-origin checks and optional Cloudflare Turnstile.

## Run it locally

Requires Node.js 20+ (tested on 22).

```bash
npm install
```

```bash
cp .env.example .env.local
```

```bash
npm run dev
```

Open http://localhost:3000. In development, form submissions are written to `.data/submissions/*.jsonl`, outside the web root.

To edit content locally through the CMS (no login needed), run this in a second terminal and then open http://localhost:3000/admin:

```bash
npm run cms:local
```

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server (copies the pinned CMS bundle first) |
| `npm run build` | Validates all content, then makes a production build |
| `npm start` | Serves the production build |
| `npm run typecheck` | TypeScript, strict mode |
| `npm test` | Unit tests (dates and time zones, recurrence, form validation, spam, delivery, markdown safety, schemas) |
| `npm run sync:youtube` | Imports new videos from the church's YouTube channel into the teaching library (`-- --dry` to preview; set `YOUTUBE_API_KEY` for the full archive) |
| `npm run validate:content` | Checks every content file plus cross-references (speakers, series, ministries, images) |
| `npm run test:e2e` | Browser suite against a running server (see [docs/TESTING_REPORT.md](docs/TESTING_REPORT.md)) |
| `npm run cms:local` | Local Decap backend for editing content without Git login |

## Project structure

```
content/            ← all editable content (JSON), managed by the CMS
  settings/         site details, service times, homepage, beliefs, page intros, FAQs
  ministries/ teachings/ series/ speakers/ events/ recurring/ serving/ outreach/ staff/
public/
  admin/            Decap CMS (index.html, config.yml, preview.js)
  images/           licensed demo photography (see images/CREDITS.md)
  uploads/          images uploaded through the CMS
src/
  app/              routes (one folder per URL) + API routes (forms, preview)
  components/
    layout/         Header, DesktopNav, MobileNav, Footer, banners
    ui/             Button, Icon, SectionHeading, PageHeader, Breadcrumbs, Faq, Prose, States
    cards/          MinistryCard, TeachingCard, EventCard, ImageCard
    media/          VideoPlayer, TeachingLibrary, TeachingDetail, ShareButtons
    forms/          Form (accessible renderer)
    sections/       homepage sections, directories, calendar, outreach, people, maps
  config/           navigation structure
  lib/              content loader, schemas, dates, schedule, live status, search, SEO, forms
scripts/            content validation, CMS vendoring, E2E suite
docs/               analysis, planning, design system, CMS, deployment, testing, launch
```

## Documentation

| Document | Contents |
|---|---|
| [docs/REFERENCE_SITE_ANALYSIS.md](docs/REFERENCE_SITE_ANALYSIS.md) | Research on the reference site: IA, templates, integrations, limitations |
| [docs/PLANNING.md](docs/PLANNING.md) | Sitemap, page inventory, user journeys, architecture, content model |
| [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) | Tokens, type, components, accessibility rules |
| [docs/CMS_GUIDE.md](docs/CMS_GUIDE.md) | Staff editing guide and CMS setup |
| [docs/INTEGRATIONS.md](docs/INTEGRATIONS.md) | Every integration and the credentials it needs |
| [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) | Hosting, environment variables, domain and DNS |
| [docs/TESTING_REPORT.md](docs/TESTING_REPORT.md) | What was tested and the results |
| [docs/LAUNCH_CHECKLIST.md](docs/LAUNCH_CHECKLIST.md) | Content and decisions the church must provide |
| [docs/PROGRESS.md](docs/PROGRESS.md) | Build checklist |
