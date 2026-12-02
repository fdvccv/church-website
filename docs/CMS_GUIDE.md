# Content Management Guide

Content is edited at **`/admin`** (there's also a "Staff Login" link in the footer). Every change is saved as a version in Git, so nothing is ever lost and any change can be undone.

## For church staff

### Logging in
Go to `https://yourchurch.org/admin` and log in with the account you were invited with.

### What you can edit

| Menu item | What it controls |
|---|---|
| **Site Settings → Church Details & Integrations** | Name, address, phone, email, office hours, social links, **giving link**, **YouTube channel**, app and podcast links, the demo banner |
| **Site Settings → Service Times** | Every service: day, time, room, language, kids, ASL, livestreamed |
| **Site Settings → Homepage** | Hero headline, photo and buttons; welcome text; featured ministries; serving, missions and giving text |
| **Site Settings → Beliefs / FAQs / Page Headings** | Statement of faith, giving and visitor FAQs, title and intro of every page |
| **Ministries** | Add or edit ministries: description, schedule, groups, contact, buttons |
| **Teachings / Teaching Series / Speakers** | Publish a message: title, date, speaker, series, passage, topics, YouTube ID, audio link, notes |
| **Events / Recurring Events** | One-off events (with optional registration) and weekly or monthly gatherings |
| **Serving Opportunities** | Volunteer teams, requirements, schedule, contact |
| **Missions, Outreach & Community** | Outreach, compassion, missionaries, support groups, baptism, and so on |
| **Staff & Leadership** | People, roles, photos |

### Publishing a teaching (most common task)
1. Choose **Teachings → New Teaching**.
2. Fill in the title, date, speaker, series and Scripture.
3. Paste the **YouTube video ID**: the 11 characters after `v=` in the video's address (for `youtube.com/watch?v=dQw4w9WgXcQ` it's `dQw4w9WgXcQ`).
4. Set **Status → published**, then click **Publish → Publish now**.

A teaching dated in the future stays hidden until that date, so you can schedule ahead.

### Teachings come from YouTube automatically
New videos on the church's YouTube channel appear in the Teaching Library within about an hour. The site reads the title format **"Título | Pasaje | Predicador"**, so keep using it. Uploads of the same message (the live service plus a re-upload) are merged into one teaching.

To save new videos as editable entries (to fix a typo, a passage or a speaker), a web administrator runs `npm run sync:youtube` and commits the result. Existing entries are never overwritten, so your edits are safe. Add new playlists to `content/settings/youtube.json` (without an API key) so their videos get the right series.

### Drafts, review and preview
- **Status: draft** hides an item from the live site.
- With the editorial workflow on, saving creates a **Draft**. Move it to **In review** and then **Ready**, then publish. Only people with publish rights can publish.
- The right-hand pane previews your changes as you type.
- To preview a draft on the real site, open `https://yourchurch.org/api/preview?secret=YOUR_PREVIEW_SECRET&path=/events/your-event`. A banner shows you're in preview mode, with a link to exit.

### Images
Upload with any **Image** field. Use landscape photos at least 1600px wide, ideally under 2 MB. Always fill in **Image description (alt text)**: a short sentence describing the photo for people who use screen readers. The site resizes and compresses images automatically.

### Events end automatically
Events disappear from "Upcoming" the day after their end date. You don't need to delete them. Past events stay in the calendar and in search results as "This event has ended".

### If something goes wrong
Every save is validated. If a required field is missing or a date is in the wrong format, the CMS warns you. A second check runs before the site rebuilds, and if that fails, the live site keeps the last good version. Ask your web administrator to look at the failed deploy log, which names the exact file and field.

## For the web administrator

- **Config:** `public/admin/config.yml`. Field rules mirror `src/lib/schemas.ts`, so **keep them in sync** when adding fields.
- **Self-hosted bundle:** `scripts/vendor-cms.mjs` copies the pinned Decap CMS version (3.17.3) into `public/admin/` before every dev and build, so the editor doesn't depend on a CDN.
- **Roles:**
  - *Netlify Identity:* invite-only registration. Use Identity roles plus a branch protection rule if only some people should publish.
  - *GitHub backend:* repository **Write** access lets someone edit. Protect `main` with required reviews to make the editorial workflow the gatekeeper.
- **Audit trail:** every edit is a Git commit with the editor's name, for example `Update events "womens-christmas-tea" (CMS)`. View it in the repository history or run `git log -- content/`.
- **Local editing:** run `npm run dev` and `npm run cms:local`, then open `/admin`. Changes are written straight to `content/` (no login needed; the editorial workflow is bypassed locally).
- **GitHub OAuth for Vercel:** Decap needs a small OAuth helper. Use a maintained "Decap CMS OAuth provider" (for example a Cloudflare Worker), set `base_url` in `config.yml`, and register a GitHub OAuth App whose callback points to it.
