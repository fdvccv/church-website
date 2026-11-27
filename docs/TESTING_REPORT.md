# Testing Report

**Date:** 24 Nov 2026 · **Build:** production (`next build` + `next start`), forms delivering with `FORM_DELIVERY=file`.
Raw output is written locally to `test-results/` (git-ignored) when the suites are rerun.

## Summary

| Suite | Result |
|---|---|
| TypeScript (`strict`, `noUncheckedIndexedAccess`) | ✅ 0 errors |
| Content validation (schemas + cross-references + image paths) | ✅ 84 files valid |
| Unit tests (Vitest) | ✅ 28 / 28 passed |
| End-to-end (Playwright + axe-core) | ✅ 43 / 43 checks passed: 76 pages, 106 unique internal links, 5 viewport widths |
| Lighthouse 13.6 (7 key pages) | ✅ Performance 93–100 · Accessibility 100 · Best Practices 100 · SEO 100 |
| CMS round trip (Decap local backend) | ✅ UI edit → JSON file updated → content validation passed |

## Unit tests (`tests/unit`)
- **Dates and time zones:** "today" is computed in the church's time zone, not the server's. Correct UTC offsets across DST for Event JSON-LD. An event stays upcoming through its end date and is hidden afterwards. Date-range formatting covers same-month, cross-month and cross-year ranges.
- **Recurrence:** weekly; 1st and 3rd weekday of the month; plain-English descriptions; month grids; month shifting across years.
- **Service schedule:** next-service calculation (including a service in progress) and livestream windows.
- **Forms:** valid submissions pass and unknown keys are stripped. Invalid email, missing fields, bad select values and overlong text are rejected. Background-check consent is required. Numbers are bounded. Anonymous prayer requests are allowed. Client validation mirrors the server.
- **Spam and delivery:** honeypot and too-fast submissions are rejected; rate limiting works per key; **production with no provider configured never reports success**; per-form recipient routing.
- **Security:** markdown escapes `<script>`/`<iframe>` and neutralises `javascript:` links. Schemas reject bad dates, bad YouTube IDs and inverted date ranges.

## End-to-end checks (`scripts/e2e.mjs`)
Every page from the sitemap, plus search and calendar variants, returned 200 and was checked for:
- exactly one `<h1>`, a meta description, a canonical URL, unique titles, no broken images, no images missing alt text, no unnamed links or buttons
- **axe-core WCAG 2.0/2.1/2.2 A and AA: 0 violations**
- **no horizontal overflow at 320, 390, 768, 1024 and 1440px**
- no console errors

Functional checks (all passing):
- Desktop dropdown opens with the keyboard; Escape closes it and returns focus; links navigate. The skip link is the first Tab stop.
- The mobile drawer opens, expands a section and navigates. The calendar switches to an agenda view on mobile.
- Teaching library: series filter narrows results, filters sync to the URL and restore from it, and the empty state appears when nothing matches.
- Ministry directory search; event category filter; site search.
- Expired events are excluded from Upcoming; a past event page says it has ended and hides registration; a future-dated teaching returns 404.
- Live page shows the honest not-configured state (no stream embed). Give page has no payment fields.
- **Forms:** an empty submit focuses the error summary and marks fields `aria-invalid`; invalid email is caught client-side; a valid contact submission shows a confirmation with a reference, and the **same reference was found in the delivered submission**. Event registration is delivered with event context.
- **API hardening:** honeypot → 422, bot-speed → 422, cross-origin → 403, server-side field validation → 400, registration for a past event → 409, unknown form → 404, GET → 405, rate limit → 429.
- Security headers (CSP, nosniff, Referrer-Policy, HSTS, Permissions-Policy) are present, and no server secret names appear in client bundles.

## Lighthouse (desktop-class run, local production server)

| Page | Perf | A11y | Best Practices | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| `/` | 93 | 100 | 100 | 100 | 2.9 s | 0 | 180 ms |
| `/im-new` | 95 | 100 | 100 | 100 | 2.9 s | 0 | 50 ms |
| `/media/teachings` | 95 | 100 | 100 | 100 | 3.0 s | 0 | 60 ms |
| `/events` | 95 | 100 | 100 | 100 | 3.0 s | 0 | 40 ms |
| `/ministries/kids` | 95 | 100 | 100 | 100 | 2.9 s | 0 | 40 ms |
| `/contact` | 100 | 100 | 100 | 100 | 0.9 s | 0 | 70 ms |
| `/media/teachings/romans-8-1-17` | 96 | 100 | 100 | 100 | 2.8 s | 0 | 40 ms |

Lighthouse used its default simulated mobile throttling. LCP is dominated by the hero photograph. On a CDN host with warm image caches it will be lower.

## Bugs found by testing and fixed
1. Same-month date ranges rendered as "Jan 22 – 2027 (day: 24)" (unit test). Rewrote range formatting.
2. Header buttons overrode `hidden` on mobile and pushed the menu button off-screen at 390px (visual review). Moved them into responsive wrappers.
3. A `notFound()` page returned HTTP 200 because the global loading boundary started streaming first (route crawl). Removed the global loading boundary.
4. Correcting a field removed the error summary, so the layout shifted and the Send click missed (E2E). The summary now changes only on submit.
5. axe: gold text on navy-soft below 4.5:1; invalid `<dl>` structure on two pages; faded out-of-month calendar numbers. All fixed.
6. 320px overflow from non-wrapping long buttons and the calendar header. Fixed.
7. Calendar month variants shared a title. Titles now include the month.

## Dependency security
- Next.js 15.5.29 and React 19.1.10 include the fix for CVE-2025-55182 (critical RSC remote code execution). The site was first built on 15.5.4, and Netlify blocked that deploy, which is how the issue surfaced.
- PostCSS 8.5.32 and sharp 0.35.5 are pinned via `overrides`; Zod upgraded to 4.6.7.
- `npm audit --omit=dev`: **0 vulnerabilities** in production dependencies.
- Remaining advisories are development-only (`decap-server` for local CMS editing, and the Vitest test runner). Neither ships to or runs on the live site. Fixing them needs breaking major upgrades, tracked for later.

## Not tested / limitations
- **Real email, webhook, Turnstile, YouTube API and giving provider** need credentials, so delivery was verified with the file provider only. The Resend and webhook code paths are unit-tested for selection and routing but not against live services.
- **Production CMS login** (Netlify Identity / GitHub OAuth) needs a hosted deployment. The editor was verified with the local backend.
- Google Maps and external social links can't be reached from the test sandbox. Links were checked for correct construction, not fetched.
- Screen-reader testing was automated (axe plus semantic checks). A manual pass with VoiceOver and NVDA before launch is recommended.
- Browsers tested: Chromium. A manual check in Safari (iOS) and Firefox is recommended.

## How to rerun

```bash
npm run typecheck && npm test && npm run validate:content
```

```bash
npm run build && FORM_DELIVERY=file npm start
```

Then, in a second terminal (needs Playwright available, e.g. `npm i -D playwright @axe-core/playwright` and `npx playwright install chromium`):

```bash
npm run test:e2e
```
