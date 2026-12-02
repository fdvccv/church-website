import "server-only";
import { getAllSeries, getMinistries, getOutreach, getPages, getServingOpportunities, getSpeakers, getTeachings, getUpcomingEvents } from "./content";
import { formatDateRange, formatDateShort } from "./dates";

export type SearchResult = { type: string; title: string; href: string; excerpt: string; meta?: string; score: number };

const outreachHref: Record<string, string> = {
  local: "/misiones/alcance-local", compassion: "/misiones/compasion", international: "/misiones/internacional", support: "/comunidad/apoyo", resource: "/comunidad/recursos",
};
const pageHref: Record<string, string> = {
  about: "/nosotros", "im-new": "/soy-nuevo", leadership: "/nosotros/liderazgo", staff: "/nosotros/equipo", "church-information": "/nosotros/informacion", contact: "/contacto",
  ministries: "/ministerios", media: "/medios", latest: "/medios/ultima-ensenanza", teachings: "/medios/ensenanzas", live: "/medios/en-vivo", worship: "/medios/alabanza", "media-resources": "/medios/recursos",
  events: "/eventos", recurring: "/eventos/recurrentes", calendar: "/eventos/calendario", community: "/comunidad", support: "/comunidad/apoyo", resources: "/comunidad/recursos",
  serve: "/servir", apply: "/servir/solicitud", missions: "/misiones", "local-outreach": "/misiones/alcance-local", compassion: "/misiones/compasion", international: "/misiones/internacional",
  give: "/ofrendar", prayer: "/oracion",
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
    add({ type: "Enseñanza", title: t.title, href: `/medios/ensenanzas/${t.slug}`, excerpt: t.summary, meta: `${t.scripture.reference} · ${sp} · ${formatDateShort(t.date)}` }, [t.summary, t.body, t.scripture.reference, t.scripture.book, sp, se, ...t.topics].join(" "));
  }
  for (const s of series) add({ type: "Serie", title: s.title, href: `/medios/series/${s.slug}`, excerpt: s.description }, `${s.description} ${s.book}`);
  for (const e of events) add({ type: "Evento", title: e.title, href: `/eventos/${e.slug}`, excerpt: e.summary, meta: formatDateRange(e.startDate, e.endDate) }, [e.summary, e.body, e.location, e.category].join(" "));
  for (const m of ministries) add({ type: "Ministerio", title: m.name, href: `/ministerios/${m.slug}`, excerpt: m.summary, meta: m.audience }, [m.summary, m.body, m.audience, ...m.groups.map((g) => `${g.name} ${g.text}`)].join(" "));
  for (const s of serving) add({ type: "Servir", title: s.name, href: `/servir/${s.slug}`, excerpt: s.summary, meta: s.area }, [s.summary, s.body, s.area].join(" "));
  for (const o of outreach) add({ type: "Alcance y cuidado", title: o.title, href: `${outreachHref[o.kind]}#${o.slug}`, excerpt: o.summary }, [o.summary, o.body, o.region].join(" "));
  for (const [key, p] of Object.entries(getPages())) if (pageHref[key]) add({ type: "Página", title: p.title, href: pageHref[key]!, excerpt: p.intro }, `${p.intro} ${p.body}`);
  return out.sort((a, b) => b.score - a.score).slice(0, 40);
}
