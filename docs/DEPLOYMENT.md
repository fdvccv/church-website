# Deployment

The site is a standard Next.js 15 application. **Recommended host: Netlify or Vercel.** Both build from Git automatically and support the hourly revalidation the site uses to retire past events.

## 1. Put the code in a Git repository

The CMS saves content as Git commits, so the site must live in a GitHub (or GitLab) repository that church staff can be given access to.

```bash
git init && git add . && git commit -m "Initial church website"
```

Push it to a new private repository under the church's GitHub organisation.

## 2. Choose a host

### Option A: Netlify (simplest CMS login)

1. In Netlify, choose **Add new site → Import from Git** and pick the repository. The build command is `npm run build`. The Next.js runtime is detected automatically.
2. Under **Site configuration → Environment variables**, add the variables from `.env.example` (see [INTEGRATIONS.md](INTEGRATIONS.md)).
3. Under **Identity**, enable Identity and set **Registration → Invite only**. Then enable **Services → Git Gateway**.
4. Invite staff by email under **Identity → Invite users**. They set a password and log in at `https://your-domain/admin`.

`public/admin/config.yml` is already set to `backend: git-gateway`.

### Option B: Vercel + GitHub login

1. Import the repository in Vercel. Framework and build settings are detected automatically.
2. Add the environment variables.
3. Edit `public/admin/config.yml` to use the GitHub backend:
   ```yaml
   backend:
     name: github
     repo: your-org/church-website
     branch: main
     base_url: https://your-oauth-proxy.example.org   # an OAuth helper, see docs/CMS_GUIDE.md
   ```
4. Give each editor a GitHub account with **Write** access to the repository.

### Option C: Any Node host or a VPS

```bash
npm ci
```

```bash
npm run build
```

```bash
npm start
```

Run `npm start` behind a reverse proxy (Caddy or nginx) that provides HTTPS. The process must be able to write to `.next/cache` for revalidation.

## 3. Environment variables

Copy `.env.example`. In production, **forms stay disabled until a delivery provider is configured**. Visitors see "This form isn't connected yet" with the office email and phone. The minimum for working forms:

| Variable | Example |
|---|---|
| `RESEND_API_KEY` | `re_…` (server only) |
| `FORM_FROM_EMAIL` | `Church Website <forms@yourchurch.org>` |
| `FORM_TO_EMAIL` | `office@yourchurch.org` |
| `FORM_TO_EMAIL_PRAYER` | `pastors@yourchurch.org` (recommended, keeps prayer requests confidential) |
| `PREVIEW_SECRET` | a long random string |

Variables without the `NEXT_PUBLIC_` prefix never reach the browser. The E2E suite checks client bundles for leaks.

## 4. Domain and DNS

1. In the host dashboard, add `www.yourchurch.org` and `yourchurch.org`, with one redirecting to the other.
2. At the DNS provider, follow the host's instructions. Typically:
   - Vercel: `A @ 76.76.21.21` and `CNAME www cname.vercel-dns.com`
   - Netlify: `A @ 75.2.60.5` and `CNAME www <site>.netlify.app`
3. HTTPS certificates are issued automatically. The site sends HSTS headers, so make sure HTTPS works before going live.
4. Update `url` in **Site Settings** (`content/settings/site.json`) and `site_url` in `public/admin/config.yml` to the real domain. Canonical URLs, the sitemap and structured data are built from this value.
5. For Resend email delivery, add the DNS records Resend gives you (SPF/DKIM) so form emails aren't marked as spam.

## 5. After launch

- Submit `https://yourchurch.org/sitemap.xml` in Google Search Console.
- Create or claim the Google Business Profile with the same name, address and phone.
- Send a test of every form and confirm the emails arrive.

## Operations notes

- **Rate limiting** is in memory per server instance. That's effective on a single Node server and on warm serverless instances, but not shared across regions. If spam becomes a problem, enable Cloudflare Turnstile (two env vars) or move the limiter to Upstash Redis (`src/lib/forms/rate-limit.ts`).
- **Revalidation.** Content pages revalidate hourly, and the Live page every minute. A CMS publish triggers a new deploy, so edits appear within a couple of minutes.
- **Backups.** All content is in Git. Uploaded images are in `public/uploads` (also in Git). Form submissions live in email or the webhook destination, not on the web server.
- **Analytics.** None is installed. If the church wants analytics, use a cookieless, privacy-friendly tool (Plausible, Fathom, or Vercel Web Analytics), add its domain to the CSP in `next.config.ts`, and mention it in the privacy policy.

## Sharing a test deployment

To let other people try the site (including the forms) before launch:

1. Deploy to Netlify or Vercel as above. A free account is enough.
2. To see form submissions without setting up email, open https://webhook.site, copy your unique URL, and set it as `FORM_WEBHOOK_URL` in the host's environment variables. Every submission then appears live on that page. **Use test data only:** anyone with the webhook.site URL can read what's sent to it.
3. Share the site's `*.netlify.app` or `*.vercel.app` address with testers. The demo banner reminds them the content is placeholder.
4. Before launch, replace the webhook with real email delivery (Resend) and remove the test URL.
