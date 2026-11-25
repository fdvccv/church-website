import "server-only";
import { getAllSeries, getMinistries, getOutreach, getPages, getServingOpportunities, getSpeakers, getTeachings, getUpcomingEvents } from "./content";
import { formatDateRange, formatDateShort } from "./dates";

export type SearchResult = { type: string; title: string; href: string; excerpt: string; meta?: string; score: number };

const outreachHref: Record<string, string> = {
  local: "/missions/local-outreach", compassion: "/missions/compassion", international: "/missions/international", support: "/community/support", resource: "/community/resources",
};
const pageHref: Record<string, string> = {
  about: "/about", "im-new": "/im-new", leadership: "/about/leadership", staff: "/about/staff", "church-information": "/about/church-information", contact: "/contact",
  ministries: "/ministries", media: "/media", latest: "/media/latest", teachings: "/media/teachings", live: "/media/live", worship: "/media/worship", "media-resources": "/media/resources",
  events: "/events", recurring: "/events/recurring", calendar: "/events/calendar", community: "/community", support: "/community/support", resources: "/community/resources",
  serve: "/serve", apply: "/serve/apply", missions: "/missions", "local-outreach": "/missions/local-outreach", compassion: "/missions/compassion", international: "/missions/international",
  give: "/give", prayer: "/prayer",
};

function score(terms: string[], title: string, body: string): number {
  const t = title.toLowerCase();
  const b = body.toLowerCase();
  let s = 0;
  for (const term of terms) {
    if (!t.includes(term) && !b.includes(term)) return 0; // every term must match somewhere
    if (t.includes(term)) s += 5;
    s += Math.min(b.split(term).length - 1, 5);
  }
  return s;
}

/** Site-wide search across published content. Small data set, so a simple scored scan is fast and dependency-free. */
export async function search(query: string): Promise<SearchResult[]> {
  const terms = query.toLowerCase().split(/\s+/).filter((t) => t.length > 1).slice(0, 8);
  if (!terms.length) return [];
  const [teachings, speakers, series, events, ministries, serving, outreach] = await Promise.all([
    getTeachings(), getSpeakers(), getAllSeries(), getUpcomingEvents(), getMinistries(), getServingOpportunities(), getOutreach(),
  ]);
  const out: SearchResult[] = [];
  const add = (r: Omit<SearchResult, "score">, body: string) => {
    const s = score(terms, r.title, body);
    if (s) out.push({ ...r, score: s });
  };
  for (const t of teachings) {
    const sp = speakers.find((x) => x.slug === t.speaker)?.name ?? "";
    const se = series.find((x) => x.slug === t.series)?.title ?? "";
    add({ type: "Teaching", title: t.title, href: `/media/teachings/${t.slug}`, excerpt: t.summary, meta: `${t.scripture.reference} · ${sp} · ${formatDateShort(t.date)}` }, [t.summary, t.body, t.scripture.reference, t.scripture.book, sp, se, ...t.topics].join(" "));
  }
  for (const s of series) add({ type: "Series", title: s.title, href: `/media/series/${s.slug}`, excerpt: s.description }, `${s.description} ${s.book}`);
  for (const e of events) add({ type: "Event", title: e.title, href: `/events/${e.slug}`, excerpt: e.summary, meta: formatDateRange(e.startDate, e.endDate) }, [e.summary, e.body, e.location, e.category].join(" "));
  for (const m of ministries) add({ type: "Ministry", title: m.name, href: `/ministries/${m.slug}`, excerpt: m.summary, meta: m.audience }, [m.summary, m.body, m.audience, ...m.groups.map((g) => `${g.name} ${g.text}`)].join(" "));
  for (const s of serving) add({ type: "Serving", title: s.name, href: `/serve/${s.slug}`, excerpt: s.summary, meta: s.area }, [s.summary, s.body, s.area].join(" "));
  for (const o of outreach) add({ type: "Outreach & Care", title: o.title, href: `${outreachHref[o.kind]}#${o.slug}`, excerpt: o.summary }, [o.summary, o.body, o.region].join(" "));
  for (const [key, p] of Object.entries(getPages())) if (pageHref[key]) add({ type: "Page", title: p.title, href: pageHref[key]!, excerpt: p.intro }, `${p.intro} ${p.body}`);
  return out.sort((a, b) => b.score - a.score).slice(0, 40);
}
