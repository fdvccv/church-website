import "server-only";
import fs from "node:fs";
import path from "node:path";
import { cache } from "react";
import { draftMode } from "next/headers";
import type { z } from "zod";
import {
  beliefsSchema,
  eventSchema,
  faqSchema,
  homeSchema,
  ministrySchema,
  outreachSchema,
  pagesSchema,
  recurringSchema,
  seriesSchema,
  servicesSchema,
  servingSchema,
  siteSchema,
  speakerSchema,
  staffSchema,
  teachingSchema,
} from "./schemas";
import { isUpcoming, parseDate, todayInZone } from "./dates";
import { parseFeed, videosToTeachings } from "./youtube-parse";

/**
 * Content loader. Reads the JSON files that church staff edit through the CMS
 * (/admin → commits to /content), validates them, and filters drafts.
 * Drafts are only returned while Next.js Draft Mode is on (see /api/preview).
 */

const CONTENT_DIR = path.join(process.cwd(), "content");

class ContentError extends Error {}

function readJson(file: string): unknown {
  const full = path.join(CONTENT_DIR, file);
  try {
    return JSON.parse(fs.readFileSync(full, "utf8"));
  } catch (err) {
    throw new ContentError(`Could not read content/${file}: ${(err as Error).message}`);
  }
}

function parse<S extends z.ZodTypeAny>(schema: S, data: unknown, file: string): z.infer<S> {
  const result = schema.safeParse(data);
  if (!result.success) {
    const issues = result.error.issues.map((i) => `  • ${i.path.join(".") || "(root)"}: ${i.message}`).join("\n");
    throw new ContentError(`Invalid content in content/${file}:\n${issues}`);
  }
  return result.data;
}

function readSingleton<S extends z.ZodTypeAny>(schema: S, file: string): z.infer<S> {
  return parse(schema, readJson(file), file);
}

function readCollection<S extends z.ZodTypeAny>(schema: S, dir: string): z.infer<S>[] {
  const full = path.join(CONTENT_DIR, dir);
  if (!fs.existsSync(full)) return [];
  const items = fs
    .readdirSync(full)
    .filter((f) => f.endsWith(".json"))
    .map((f) => {
      const item = parse(schema, readJson(`${dir}/${f}`), `${dir}/${f}`) as { slug: string };
      if (`${item.slug}.json` !== f) throw new ContentError(`content/${dir}/${f}: slug "${item.slug}" must match the file name`);
      return item;
    });
  return items as z.infer<S>[];
}

async function previewEnabled(): Promise<boolean> {
  try {
    return (await draftMode()).isEnabled;
  } catch {
    return false; // outside a request (build scripts, sitemap generation)
  }
}

const visible = async <T extends { status: "draft" | "published" }>(items: T[]): Promise<T[]> =>
  (await previewEnabled()) ? items : items.filter((i) => i.status === "published");

/* ---------- Singletons ---------- */

export const getSite = cache(() => readSingleton(siteSchema, "settings/site.json"));
export const getServices = cache(() => readSingleton(servicesSchema, "settings/services.json").services);
export const getHome = cache(() => readSingleton(homeSchema, "settings/home.json"));
export const getBeliefs = cache(() => readSingleton(beliefsSchema, "settings/beliefs.json"));
export const getPages = cache(() => readSingleton(pagesSchema, "settings/pages.json"));
export const getGivingFaq = cache(() => readSingleton(faqSchema, "settings/giving-faq.json").items);
export const getVisitFaq = cache(() => readSingleton(faqSchema, "settings/visit-faq.json").items);

export function getPage(key: string) {
  const page = getPages()[key];
  if (!page) throw new ContentError(`content/settings/pages.json is missing the "${key}" entry`);
  return page;
}

/* ---------- Collections ---------- */

const allMinistries = cache(() => readCollection(ministrySchema, "ministries"));
const allSpeakers = cache(() => readCollection(speakerSchema, "speakers"));
const allSeries = cache(() => readCollection(seriesSchema, "series"));
const allTeachings = cache(() => readCollection(teachingSchema, "teachings"));
const allEvents = cache(() => readCollection(eventSchema, "events"));
const allRecurring = cache(() => readCollection(recurringSchema, "recurring"));
const allServing = cache(() => readCollection(servingSchema, "serving"));
const allOutreach = cache(() => readCollection(outreachSchema, "outreach"));
const allStaff = cache(() => readCollection(staffSchema, "staff"));

export async function getMinistries() {
  return (await visible(allMinistries())).sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
}
export async function getMinistry(slug: string) {
  return (await getMinistries()).find((m) => m.slug === slug);
}

export async function getSpeakers() {
  return visible(allSpeakers());
}
export async function getSpeaker(slug: string) {
  return allSpeakers().find((s) => s.slug === slug);
}

export async function getAllSeries() {
  return (await visible(allSeries())).sort((a, b) => a.title.localeCompare(b.title));
}
export async function getSeries(slug: string) {
  return (await getAllSeries()).find((s) => s.slug === slug);
}

/**
 * Videos published on the church's YouTube channel since the last import. The channel's
 * official RSS feed is checked at most once an hour, so new Sunday messages appear in the
 * library automatically; `npm run sync:youtube` later saves them as editable CMS entries.
 * Any network problem simply yields no extra items.
 */
const youtubeFeedTeachings = cache(async () => {
  const channelId = getSite().live.youtubeChannelId;
  if (!channelId) return [];
  try {
    const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(channelId)}`, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return [];
    const parsed = videosToTeachings(parseFeed(await res.text()).videos);
    return parsed.flatMap((t) => {
      const r = teachingSchema.safeParse({ status: "published", ...t });
      return r.success ? [r.data] : [];
    });
  } catch {
    return [];
  }
});

const DAY_MS = 86_400_000;
function isSameMessage(a: { youtubeId: string; date: string; scripture: { reference: string }; slug: string }, b: typeof a) {
  if (a.youtubeId && a.youtubeId === b.youtubeId) return true;
  if (a.slug === b.slug) return true;
  const near = Math.abs(parseDate(a.date).getTime() - parseDate(b.date).getTime()) <= 8 * DAY_MS;
  return near && a.scripture.reference === b.scripture.reference && /:/.test(a.scripture.reference);
}

/** Teachings, newest first. Future-dated teachings are scheduled and stay hidden until their date. */
export async function getTeachings() {
  const today = todayInZone(getSite().timezone);
  const preview = await previewEnabled();
  const saved = await visible(allTeachings());
  const fromFeed = (await youtubeFeedTeachings()).filter((f) => !saved.some((s) => isSameMessage(s, f)));
  return [...saved, ...fromFeed]
    .filter((t) => preview || t.date <= today)
    .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
}
export async function getTeaching(slug: string) {
  return (await getTeachings()).find((t) => t.slug === slug);
}

/** All events (including past), soonest first. */
export async function getAllEvents() {
  return (await visible(allEvents())).sort(
    (a, b) => a.startDate.localeCompare(b.startDate) || (a.startTime ?? "").localeCompare(b.startTime ?? ""),
  );
}
/** Events whose last day is today or later, in the church's timezone. */
export async function getUpcomingEvents() {
  const today = todayInZone(getSite().timezone);
  return (await getAllEvents()).filter((e) => isUpcoming(e, today));
}
export async function getEvent(slug: string) {
  return (await getAllEvents()).find((e) => e.slug === slug);
}

export async function getRecurringEvents() {
  return (await visible(allRecurring())).sort((a, b) => a.title.localeCompare(b.title));
}
export async function getRecurringEvent(slug: string) {
  return (await getRecurringEvents()).find((e) => e.slug === slug);
}

export async function getServingOpportunities() {
  return (await visible(allServing())).sort((a, b) => a.name.localeCompare(b.name));
}
export async function getServingOpportunity(slug: string) {
  return (await getServingOpportunities()).find((s) => s.slug === slug);
}

export async function getOutreach(kind?: string) {
  const items = await visible(allOutreach());
  return (kind ? items.filter((o) => o.kind === kind) : items).sort((a, b) => a.title.localeCompare(b.title));
}

export async function getStaff() {
  return (await visible(allStaff())).sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
}

export { ContentError };
