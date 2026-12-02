# Integrations and Credentials

Nothing on the site pretends to work when it isn't configured. Each integration has an honest fallback state.

| Integration | Status out of the box | What the church provides | Where it goes |
|---|---|---|---|
| **Form delivery: email** (visit, contact, prayer, ministry application, event registration) | Built and tested. In production, forms show "not connected yet" until configured. | [Resend](https://resend.com) account, verified sending domain, API key, recipient addresses | `RESEND_API_KEY`, `FORM_FROM_EMAIL`, `FORM_TO_EMAIL`, optional `FORM_TO_EMAIL_<FORM>` |
| **Form delivery: webhook / ChMS** | Built and tested (signed JSON POST) | A webhook URL from Zapier, Make, n8n, or the church management system (Planning Center, Breeze, Rock RMS…) | `FORM_WEBHOOK_URL`, `FORM_WEBHOOK_SECRET` |
| **Form delivery: Netlify Blobs** (test deployments) | Built. Each submission is stored privately as JSON in the site's "form-submissions" store. | Nothing extra on Netlify; set `FORM_DELIVERY=netlify-blobs` | Netlify dashboard → your site → **Blobs** |
| **Spam protection** | Honeypot, timing check, same-origin check and rate limiting are active. Turnstile is optional. | Free Cloudflare Turnstile site key and secret | `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` |
| **Teaching library from YouTube** | **Connected** to the channel *Ministerio Fuente de Vida de CCCV* (`UCG8oL8p82iB_lBnZRy94WFg`). 90 messages imported from 103 videos (duplicate uploads merged). New uploads appear automatically within an hour via the channel's official RSS feed. | Optional: a YouTube Data API key to import the complete archive (the RSS feeds only list the newest 15 videos per feed) and video durations | `npm run sync:youtube` with `YOUTUBE_API_KEY`; config in `content/settings/youtube.json` |
| **Teaching audio** | Built (HTML5 player, shown only when set) | MP3 URLs (podcast host or storage) | CMS → Teachings → Audio URL |
| **Live streaming** | **Connected** to the same channel. The player appears during scheduled livestreamed services; otherwise the page shows the next broadcast and recent teaching. | Real service times (currently placeholders). Optional `YOUTUBE_API_KEY` on the host to confirm live status instead of relying on the schedule. | CMS → Service Times; host env var |
| **Online giving** | Give page shows "Online giving is being set up" with in-person and mail options. No fake payment form. | Giving provider page URL (Tithe.ly, Pushpay, Subsplash, Planning Center Giving, Stripe Payment Link…) | CMS → Site Settings → Online giving URL and provider name |
| **Event registration** | Built: per-event *external* link (Church Center, Eventbrite) or *built-in* form | Registration URLs per event | CMS → Events → Registration |
| **Maps and directions** | Working (Google Maps embed and directions link, no API key needed) | Correct address and map search text | CMS → Site Settings → Address and Map search text |
| **Church management system** | Link field plus webhook delivery | ChMS URL / intake webhook | `chmsUrl`, `FORM_WEBHOOK_URL` |
| **Social media** | Footer icons link to placeholder network homepages | Real profile URLs | CMS → Site Settings → Social media |
| **Podcast / app** | Shown as "Link to be added" until set | URLs | CMS → Site Settings |
| **CMS login** | Local editing works now. Production login needs a host. | Netlify Identity *or* GitHub accounts plus an OAuth helper | See [CMS_GUIDE.md](CMS_GUIDE.md) |
| **Draft preview** | Built | A random secret | `PREVIEW_SECRET` |
| **Analytics** | Intentionally not installed | Optional privacy-friendly analytics account | Add the script and update the CSP and privacy policy |

## Webhook payload

```json
{
  "form": "prayer",
  "reference": "PRA-3F9A1C22",
  "receivedAt": "2026-11-24T23:10:00.000Z",
  "sensitive": true,
  "data": { "firstName": "…", "request": "…", "sharing": "pastors", "contactMe": false },
  "context": {}
}
```

When `FORM_WEBHOOK_SECRET` is set, the header `X-Signature` carries `hex(HMAC-SHA256(secret, rawBody))` so the receiver can verify the sender.
