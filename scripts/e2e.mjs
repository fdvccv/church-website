// End-to-end verification against a running server (default http://localhost:3000).
//   npm run build && FORM_DELIVERY=file npm start   (in one terminal)
//   npm run test:e2e                                 (in another)
// Uses the system Playwright install. Writes test-results/e2e-report.json.
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";

const require = createRequire(import.meta.url);
let chromium, AxeBuilder;
try {
  ({ chromium } = require("playwright"));
  ({ AxeBuilder } = require("@axe-core/playwright"));
} catch {
  console.error("Playwright is required: npm i -D playwright @axe-core/playwright && npx playwright install chromium");
  process.exit(1);
}

const BASE = process.env.E2E_BASE_URL ?? "http://localhost:3000";
const STORAGE = path.resolve(process.env.FORM_STORAGE_DIR ?? ".data/submissions");
const WIDTHS = [320, 390, 768, 1024, 1440];
const results = { pages: [], links: [], checks: [], axe: [], overflow: [], titles: {} };
const fails = [];
const check = (name, ok, detail = "") => {
  results.checks.push({ name, ok, detail });
  if (!ok) fails.push(`${name} ${detail}`);
  console.log(`${ok ? "✔" : "✖"} ${name}${detail ? `: ${detail}` : ""}`);
};

const sitemap = await (await fetch(`${BASE}/sitemap.xml`)).text();
const site = /<loc>(https?:\/\/[^/]+)/.exec(sitemap)?.[1] ?? "";
const pages = [...new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(site, "")))];
pages.push("/search?q=prayer", "/events/calendar?month=2027-01");

// Behind an HTTPS proxy (e.g. CI or a sandbox), route the browser through it for remote targets.
const remote = !/localhost|127\.0\.0\.1/.test(BASE);
const proxyServer = remote ? process.env.HTTPS_PROXY || process.env.https_proxy : undefined;
const browser = await chromium.launch(proxyServer ? { proxy: { server: proxyServer } } : {});
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ignoreHTTPSErrors: !!proxyServer });
const page = await ctx.newPage();
const consoleErrors = [];
page.on("console", (m) => { if (m.type() === "error") consoleErrors.push(`${page.url()}: ${m.text()}`); });
page.on("pageerror", (e) => consoleErrors.push(`${page.url()}: ${e.message}`));

const internalLinks = new Set();

// 1) Crawl every page at desktop width
for (const p of pages) {
  const res = await page.goto(BASE + p, { waitUntil: "load", timeout: 60000 });
  const status = res?.status() ?? 0;
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 700) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); }
  });
  await page.waitForLoadState("networkidle", { timeout: 45000 }).catch(() => {});
  const info = await page.evaluate(() => ({
    title: document.title,
    h1: document.querySelectorAll("h1").length,
    description: document.querySelector('meta[name="description"]')?.getAttribute("content") ?? "",
    canonical: document.querySelector('link[rel="canonical"]')?.getAttribute("href") ?? "",
    brokenImages: [...document.images].filter((i) => i.complete && i.naturalWidth === 0 && !i.src.startsWith("data:")).map((i) => i.src),
    missingAlt: [...document.images].filter((i) => !i.hasAttribute("alt")).length,
    links: [...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")),
    emptyButtons: [...document.querySelectorAll("button, a[href]")].filter((b) => !(b.textContent ?? "").trim() && !b.getAttribute("aria-label") && !b.querySelector("img[alt]:not([alt=''])")).length,
  }));
  info.links.filter((h) => h.startsWith("/") && !h.startsWith("//")).forEach((h) => internalLinks.add(h.split("#")[0]));
  (results.titles[info.title] ??= []).push(p);
  results.pages.push({ path: p, status, ...info, links: undefined });
  if (status !== 200) fails.push(`${p} returned ${status}`);
  if (info.h1 !== 1) fails.push(`${p} has ${info.h1} <h1> elements`);
  if (info.brokenImages.length) fails.push(`${p} broken images ${info.brokenImages.join(", ")}`);
  if (info.missingAlt) fails.push(`${p} has ${info.missingAlt} images without alt`);
  if (info.emptyButtons) fails.push(`${p} has ${info.emptyButtons} controls without an accessible name`);
  if (!info.description || !info.canonical) fails.push(`${p} missing description/canonical`);

  const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  for (const v of axe.violations) results.axe.push({ path: p, id: v.id, impact: v.impact, nodes: v.nodes.length, sample: v.nodes[0]?.target?.join(" ") });
}
check(`Crawled ${pages.length} pages`, results.pages.every((x) => x.status === 200));
check("Every page has exactly one <h1>", results.pages.every((x) => x.h1 === 1));
check("No broken images", results.pages.every((x) => !x.brokenImages.length));
check("Every page has a description and canonical URL", results.pages.every((x) => x.description && x.canonical));
const dupes = Object.entries(results.titles).filter(([, v]) => v.length > 1);
check("No duplicate page titles", dupes.length === 0, dupes.map(([t, v]) => `"${t}" on ${v.join(", ")}`).join("; "));
const axeById = {};
for (const a of results.axe) (axeById[`${a.id} (${a.impact})`] ??= []).push(`${a.path} → ${a.sample}`);
check("No axe WCAG 2.2 AA violations", results.axe.length === 0, Object.entries(axeById).map(([k, v]) => `\n   ${k} on ${v.length} page(s), e.g. ${v[0]}`).join(""));

try {
// 2) Internal link check
for (const l of internalLinks) {
  const r = await fetch(BASE + l, { redirect: "follow" });
  results.links.push({ href: l, status: r.status });
}
const broken = results.links.filter((l) => l.status >= 400);
check(`No broken internal links (${internalLinks.size} unique)`, broken.length === 0, broken.map((b) => `${b.href} → ${b.status}`).join(", "));

// 3) Horizontal overflow at every width
for (const w of WIDTHS) {
  const p2 = await browser.newPage({ viewport: { width: w, height: 800 }, ignoreHTTPSErrors: !!proxyServer });
  for (const p of pages) {
    await p2.goto(BASE + p, { waitUntil: "domcontentloaded" });
    const over = await p2.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (over > 0) results.overflow.push({ width: w, path: p, px: over });
  }
  await p2.close();
}
check(`No horizontal overflow at ${WIDTHS.join("/")}px`, results.overflow.length === 0, results.overflow.slice(0, 10).map((o) => `${o.path}@${o.width} (+${o.px}px)`).join(", "));

// 4) Desktop navigation keyboard behaviour
await page.goto(BASE + "/", { waitUntil: "load" });
const toggle = page.getByRole("button", { name: "Ministries submenu" });
await toggle.focus();
await page.keyboard.press("Enter");
check("Dropdown opens with keyboard", await toggle.getAttribute("aria-expanded") === "true" && await page.locator("#nav-panel-1").isVisible());
await page.keyboard.press("Escape");
check("Escape closes dropdown and returns focus", await toggle.getAttribute("aria-expanded") === "false" && await toggle.evaluate((el) => el === document.activeElement));
await page.getByRole("button", { name: "Media submenu" }).click();
await page.getByRole("link", { name: /Teaching Library Search every teaching/ }).click();
await page.waitForURL("**/media/teachings");
check("Dropdown link navigates", page.url().endsWith("/media/teachings"));

// 5) Skip link
await page.goto(BASE + "/about", { waitUntil: "load" });
await page.keyboard.press("Tab");
const skip = await page.evaluate(() => document.activeElement?.textContent);
check("First Tab focuses the skip link", skip?.includes("Skip to main content") ?? false);

// 6) Mobile navigation drawer
const m = await browser.newPage({ viewport: { width: 390, height: 844 }, ignoreHTTPSErrors: !!proxyServer });
await m.goto(BASE + "/", { waitUntil: "load" });
await m.getByRole("button", { name: "Open menu" }).click();
const dialogOpen = await m.evaluate(() => document.querySelector("dialog")?.open);
await m.getByRole("button", { name: "Events submenu" }).click();
await m.getByRole("link", { name: "Event Calendar" }).click();
await m.waitForURL("**/events/calendar");
check("Mobile drawer opens, expands and navigates", dialogOpen === true && m.url().endsWith("/events/calendar"));
check("Mobile calendar uses agenda view", await m.locator("table").isHidden() && (await m.locator("ol li h3").count()) > 0);
await m.close();

// 7) Teaching library filters + URL state
await page.goto(BASE + "/media/teachings", { waitUntil: "load" });
await page.selectOption("#f-series", "psalms");
await page.waitForTimeout(200);
const psalmCount = await page.locator("main ul li article").count();
check("Series filter narrows results", psalmCount === 3, `${psalmCount} cards`);
check("Filters are reflected in the URL", page.url().includes("series=psalms"));
await page.fill("#f-q", "zzzz-nothing");
check("Empty state shows when nothing matches", await page.getByText("No teachings match these filters").isVisible());
await page.goto(BASE + "/media/teachings?topic=Prayer", { waitUntil: "load" });
check("Library restores filters from URL", (await page.inputValue("#f-topic")) === "Prayer");

// 8) Ministry directory search
await page.goto(BASE + "/ministries", { waitUntil: "load" });
await page.fill("#ministry-search", "ASL");
check("Ministry search finds Deaf Ministry", (await page.locator("main article").count()) === 1 && await page.getByRole("link", { name: "Deaf Ministry" }).isVisible());

// 9) Events: expiry, filters, detail
const eventsHtml = await (await fetch(BASE + "/events")).text();
check("Expired events are not listed as upcoming", !eventsHtml.includes("Fall Harvest Festival"));
const pastHtml = await (await fetch(BASE + "/events/fall-harvest-festival-2026")).text();
check("Past event page says it has ended and hides registration", pastHtml.includes("This event has ended"));
await page.goto(BASE + "/events", { waitUntil: "load" });
await page.selectOption("#ev-cat", "Kids");
check("Event category filter works", (await page.locator("main ul.grid li").count()) === 1);
const scheduledTeaching = await fetch(BASE + "/media/teachings/advent-isaiah-9");
check("Future-dated teaching is hidden until its date", scheduledTeaching.status === 404);

// 10) Site search
await page.goto(BASE + "/search?q=romans", { waitUntil: "load" });
check("Site search returns results", (await page.locator("main ol li").count()) >= 4);

// 11) Honest integration states
const live = await (await fetch(BASE + "/media/live")).text();
check("Live page shows not-configured state (no fake stream)", live.includes("Live streaming isn") && !live.includes("youtube-nocookie.com/embed/live_stream"));
const give = await (await fetch(BASE + "/give")).text();
check("Give page has no fake payment form", !/name="(card|cvc|cvv|cardNumber)"/i.test(give) && give.includes("Online giving is being set up"));

// 12) Forms through the UI
await page.goto(BASE + "/contact", { waitUntil: "load" });
const form = page.locator("main form").filter({ has: page.getByRole("button", { name: "Send message" }) });
await form.getByRole("button", { name: "Send message" }).click();
const summary = page.getByRole("alert").filter({ hasText: "problems with your submission" });
check("Empty submit shows an error summary that receives focus", await summary.isVisible() && await summary.evaluate((el) => el === document.activeElement));
check("Invalid fields are marked aria-invalid", (await form.locator('[aria-invalid="true"]').count()) >= 4);
await form.getByLabel("First name").fill("Test");
await form.getByLabel("Last name").fill("Visitor");
await form.getByLabel("Email").fill("not-an-email");
await form.getByLabel("What's this about?").selectOption("general");
await form.getByLabel("Message").fill("Automated end-to-end test message.");
await form.getByRole("button", { name: "Send message" }).click();
check("Client rejects an invalid email", await page.getByText("Enter a valid email address").first().isVisible());
await form.getByLabel("Email").fill("visitor@example.com");
await page.waitForTimeout(2600); // the timing trap requires > 2.5 s on the form
await form.getByRole("button", { name: "Send message" }).click();
const ok = page.getByRole("heading", { name: "Message sent" });
await ok.waitFor({ timeout: 10000 }).catch(() => {});
const ref = ((await page.getByText(/^CON-[0-9A-F]{8}$/).textContent().catch(() => "")) ?? "").trim();
check("Contact form shows confirmation with a reference", (await ok.isVisible()) && ref.startsWith("CON-"), ref);
const stored = fs.existsSync(path.join(STORAGE, "contact.jsonl")) ? fs.readFileSync(path.join(STORAGE, "contact.jsonl"), "utf8") : "";
check("Submission actually reached the configured destination", ref !== "" && stored.includes(ref) && stored.includes("visitor@example.com"));

await page.goto(BASE + "/events/womens-christmas-tea", { waitUntil: "load" });
const reg = page.locator("#register form");
await reg.getByLabel("First name").fill("Eve");
await reg.getByLabel("Last name").fill("Tester");
await reg.getByLabel("Email").fill("eve@example.com");
await reg.getByLabel("Number attending").fill("2");
await page.waitForTimeout(2600);
await reg.getByRole("button", { name: "Complete registration" }).click();
await page.getByText("You're registered!").waitFor({ timeout: 10000 }).catch(() => {});
const regFile = fs.existsSync(path.join(STORAGE, "event-registration.jsonl")) ? fs.readFileSync(path.join(STORAGE, "event-registration.jsonl"), "utf8") : "";
check("Event registration form delivers with event context", (await page.getByText("You're registered!").isVisible()) && regFile.includes("Women's Christmas Tea"));

// 13) API abuse cases
const post = (form, body, headers = {}) => fetch(`${BASE}/api/forms/${form}`, { method: "POST", headers: { "Content-Type": "application/json", Origin: BASE, ...headers }, body: JSON.stringify(body) });
const good = { firstName: "A", lastName: "B", email: "a@example.com", topic: "general", message: "Hi", website: "", _started: Date.now() - 5000 };
check("Honeypot submissions are rejected", (await post("contact", { ...good, website: "spam" })).status === 422);
check("Instant (bot-speed) submissions are rejected", (await post("contact", { ...good, _started: Date.now() })).status === 422);
check("Cross-origin submissions are rejected", (await post("contact", good, { Origin: "https://evil.example" })).status === 403);
const bad = await post("contact", { ...good, email: "x" });
check("Server validates fields independently of the browser", bad.status === 400 && (await bad.json()).fieldErrors?.email);
check("Registration for a past event is refused", (await post("event-registration", { ...good, event: "fall-harvest-festival-2026", attendees: 1 })).status === 409);
check("Unknown forms 404", (await post("hack", good)).status === 404);
check("GET on form endpoint is not allowed", (await fetch(`${BASE}/api/forms/contact`)).status === 405);
let limited = false;
for (let i = 0; i < 8; i++) { const r = await post("prayer", { firstName: "R", request: "x", sharing: "pastors", website: "", _started: Date.now() - 5000 }, { "X-Forwarded-For": "203.0.113.9" }); if (r.status === 429) limited = true; }
check("Rate limiting kicks in", limited);

// 14) Security headers + no secrets in client bundles
const h = (await fetch(BASE + "/")).headers;
check("Security headers present", !!h.get("content-security-policy") && h.get("x-content-type-options") === "nosniff" && !!h.get("referrer-policy"));
const staticDir = path.resolve(".next/static");
let leaked = [];
if (fs.existsSync(staticDir)) {
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
  for (const f of walk(staticDir).filter((f) => f.endsWith(".js"))) {
    const s = fs.readFileSync(f, "utf8");
    for (const k of ["RESEND_API_KEY", "TURNSTILE_SECRET_KEY", "FORM_WEBHOOK_SECRET", "YOUTUBE_API_KEY", "PREVIEW_SECRET", "re_"]) if (k !== "re_" && s.includes(k)) leaked.push(`${k} in ${path.basename(f)}`);
  }
}
check("No server secret names in client bundles", leaked.length === 0, leaked.join(", "));
check("No console errors on any page", consoleErrors.length === 0, consoleErrors.slice(0, 5).join(" | "));

} catch (err) {
  fails.push(`Suite aborted: ${err.message.split("\n")[0]}`);
  console.log(`✖ Suite aborted: ${err.message.split("\n")[0]}`);
}
await browser.close();
fs.mkdirSync("test-results", { recursive: true });
fs.writeFileSync("test-results/e2e-report.json", JSON.stringify({ ...results, consoleErrors, fails }, null, 2));
console.log(`\n${results.checks.filter((c) => c.ok).length}/${results.checks.length} checks passed · ${pages.length} pages · ${internalLinks.size} links · ${WIDTHS.length} widths`);
if (fails.length) {
  console.log("\nFailures:\n" + fails.map((f) => ` - ${f}`).join("\n"));
  process.exit(1);
}
