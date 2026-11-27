# Integrations and Credentials

Nothing on the site pretends to work when it isn't configured. Each integration has an honest fallback state.

| Integration | Status out of the box | What the church provides | Where it goes |
|---|---|---|---|
| **Form delivery: email** (visit, contact, prayer, ministry application, event registration) | Built and tested. In production, forms show "not connected yet" until configured. | [Resend](https://resend.com) account, verified sending domain, API key, recipient addresses | `RESEND_API_KEY`, `FORM_FROM_EMAIL`, `FORM_TO_EMAIL`, optional `FORM_TO_EMAIL_<FORM>` |
| **Form delivery: webhook / ChMS** | Built and tested (signed JSON POST) | A webhook URL from Zapier, Make, n8n, or the church management system (Planning Center, Breeze, Rock RMS…) | `FORM_WEBHOOK_URL`, `FORM_WEBHOOK_SECRET` |
| **Form delivery: Netlify Blobs** (test deployments) | Built. Each submission is stored privately as JSON in the site's "form-submissions" store. | Nothing extra on Netlify; set `FORM_DELIVERY=netlify-blobs` | Netlify dashboard → your site → **Blobs** |
| **Spam protection** | Honeypot, timing check, same-origin check and rate limiting are active. Turnstile is optional. | Free Cloudflare Turnstile site key and secret | `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` |
| **Teaching video** (YouTube) | Built. Each teaching shows "Video not yet connected" until a video ID is added. | YouTube video IDs per teaching | CMS → Teachings → YouTube video ID |
| **Teaching audio** | Built (HTML5 player, shown only when set) | MP3 URLs (podcast host or storage) | CMS → Teachings → Audio URL |
| **Live streaming** | Built. Shows "Live streaming isn't connected yet" until configured. | YouTube channel ID (`UC…`). Optional YouTube Data API key to verify live status. | CMS → Site Settings → Live streaming; `YOUTUBE_API_KEY` |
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
