# Launch Checklist: What the Church Must Provide

Everything below is currently a placeholder. Most items are edited in the CMS (`/admin`). Items marked ⚙️ need the web administrator.

## Identity and branding
- [ ] Church name, tagline, and a 1–2 sentence description (Site Settings)
- [x] Logo: official Ministerio Fuente de Vida emblem in `public/brand/` (cleaned from a screenshot; an original vector/high-res file from the designer would be sharper for print)
- [ ] Brand colours, if different (⚙️ `src/app/globals.css` tokens)
- [ ] Our story / About text (Page Headings → About)
- [ ] **Statement of faith**, reviewed by leadership (Beliefs). The demo text is a generic summary.
- [ ] Denomination or association, if any

## Contact and logistics
- [ ] Street address, city, ZIP and map search text
- [ ] Office phone, after-hours prayer line (or remove it), office email, office hours
- [ ] **Service times**: day, time, end time, room, language, kids, ASL, livestreamed
- [ ] Parking, accessibility and campus FAQ answers (Visitor FAQ)
- [ ] "Where to go" building and room names (⚙️ `src/app/im-new/page.tsx`)

## People
- [ ] Names, roles, photos and short bios for pastors, elders and staff (Staff & Leadership). Remove any roles that don't exist.
- [ ] Speaker names for teachings (Speakers)
- [ ] Ministry contacts and emails (each Ministry and Serving Opportunity)
- [ ] Description of church governance (Leadership page note)

## Content
- [ ] Real ministries, schedules, rooms and groups. Delete any the church doesn't run.
- [ ] Teaching archive: titles, dates, passages, **YouTube video IDs**, audio links
- [ ] Upcoming events and recurring gatherings. Delete the demo events.
- [ ] Serving teams and requirements
- [ ] Missions partners and outreach details (consider security for sensitive regions)
- [ ] Giving FAQ answers reviewed by the finance team
- [ ] Photography: replace Unsplash demo photos with the church's own where possible (see `public/images/CREDITS.md`). Get photo releases for identifiable people, especially children.

## Integrations and credentials (see INTEGRATIONS.md)
- [ ] ⚙️ Form delivery (Resend API key and verified domain, or a webhook URL) and recipient addresses. **Prayer requests should go to a restricted address.**
- [ ] Online giving provider URL
- [ ] YouTube channel ID (and optional API key) for Live
- [ ] Event registration links (Church Center / Eventbrite)
- [ ] Social media, podcast and app URLs
- [ ] ⚙️ Cloudflare Turnstile keys (recommended)
- [ ] ⚙️ CMS login accounts for staff, plus a `PREVIEW_SECRET`

## Legal and policy (requires approval)
- [ ] **Privacy policy** reviewed by leadership and, ideally, counsel (`/privacy`). Note the retention period for prayer requests and applications.
- [ ] Terms of use (`/terms`) and accessibility statement (`/accessibility`)
- [ ] Child-safety and background-check wording on the Kids and Serve pages matches actual policy

## Go-live
- [ ] Domain and DNS, with `url` updated in Site Settings and `site_url` in `public/admin/config.yml`
- [ ] Turn **off** "Show demonstration site banner" in Site Settings
- [ ] Test every form end to end and confirm the emails arrive
- [ ] Submit the sitemap to Google Search Console and update the Google Business Profile
