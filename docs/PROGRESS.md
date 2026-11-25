# Progress Checklist

## Phase 1: Research
- [x] Inspected 24 reference URLs (HTML), documented limitations → `REFERENCE_SITE_ANALYSIS.md`
- [x] Navigation map, homepage composition, page inventory, content types, integrations, functional requirements

## Phase 2: Planning
- [x] Sitemap, user journeys, architecture, content model, design system, implementation plan → `PLANNING.md`

## Phase 3: Design
- [x] Design tokens (colour, type, spacing, radii, shadows, breakpoints, motion) → `DESIGN_SYSTEM.md`
- [x] Header with mega-menu dropdowns, mobile drawer, footer
- [x] Homepage and all page templates, responsive from 320px up

## Phase 4: Development
- [x] Content schemas, loader, draft filtering, build-time validation
- [x] Homepage: hero, welcome + visit form, service times, latest teaching, ministries, events, serving, missions, giving, footer
- [x] About: overview, I'm New, beliefs, leadership, staff, church info, contact, prayer
- [x] Ministries: searchable directory + 9 detail pages (related events and teaching)
- [x] Media: overview, latest, teaching library (search, filters, sort, load more), detail, series, live, worship, resources
- [x] Events: upcoming (search, category, date filters), recurring, calendar, detail + registration
- [x] Serving: directory, detail, ministry application
- [x] Missions: overview, local, compassion, international · Community: overview, support, resources
- [x] Give: external provider + FAQ, no fake payments
- [x] Search, 404, error, privacy/terms/accessibility drafts
- [x] Forms API: validation, honeypot, timing, origin check, rate limit, Turnstile, Resend/webhook/file delivery
- [x] SEO: metadata, canonical, OG image, sitemap, robots, JSON-LD (Church, Event, VideoObject, Breadcrumbs)
- [x] Security headers and CSP, secrets server-only, safe markdown
- [x] CMS: Decap config for all content, live previews, self-hosted bundle, draft preview mode

## Phase 5: Content
- [x] Realistic demo content (9 ministries, 13 teachings, 5 series, 8 events, 6 recurring, 8 serving, 14 outreach, 11 staff roles)
- [x] All placeholders labelled (site banner, badges, 555/example.org contacts) → `LAUNCH_CHECKLIST.md`

## Phase 6: Testing
- [x] Typecheck, unit (28), content validation, E2E (43 checks), axe, Lighthouse, CMS round trip → `TESTING_REPORT.md`

## Phase 7: Deployment
- [x] `.env.example`, hosting, DNS and CMS-login instructions → `DEPLOYMENT.md`, `INTEGRATIONS.md`
- [ ] Church supplies content, credentials and approvals (`LAUNCH_CHECKLIST.md`)
- [ ] Push to the church's Git repository and connect a host
