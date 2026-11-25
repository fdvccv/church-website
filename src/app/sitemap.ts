import type { MetadataRoute } from "next";
import { getAllEvents, getAllSeries, getMinistries, getServingOpportunities, getSite, getTeachings } from "@/lib/content";

export const revalidate = 3600;

const staticPaths = [
  "/", "/im-new", "/about", "/about/beliefs", "/about/leadership", "/about/staff", "/about/church-information", "/contact", "/prayer",
  "/ministries", "/media", "/media/latest", "/media/teachings", "/media/live", "/media/worship", "/media/resources",
  "/events", "/events/recurring", "/events/calendar", "/community", "/community/support", "/community/resources",
  "/serve", "/serve/apply", "/missions", "/missions/local-outreach", "/missions/compassion", "/missions/international",
  "/give", "/privacy", "/terms", "/accessibility",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSite().url;
  const [ministries, teachings, series, events, serving] = await Promise.all([getMinistries(), getTeachings(), getAllSeries(), getAllEvents(), getServingOpportunities()]);
  const u = (p: string) => new URL(p, base).toString();
  return [
    ...staticPaths.map((p) => ({ url: u(p), changeFrequency: "weekly" as const, priority: p === "/" ? 1 : 0.7 })),
    ...ministries.map((m) => ({ url: u(`/ministries/${m.slug}`), priority: 0.7 })),
    ...teachings.map((t) => ({ url: u(`/media/teachings/${t.slug}`), lastModified: t.date, priority: 0.6 })),
    ...series.map((s) => ({ url: u(`/media/series/${s.slug}`), priority: 0.5 })),
    ...events.map((e) => ({ url: u(`/events/${e.slug}`), priority: 0.6 })),
    ...serving.map((s) => ({ url: u(`/serve/${s.slug}`), priority: 0.5 })),
  ];
}
