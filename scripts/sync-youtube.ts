/**
 * Imports the church's YouTube channel into the teaching library.
 *
 *   npm run sync:youtube            → add new videos (existing teachings are never overwritten)
 *   npm run sync:youtube -- --dry   → show what would change
 *
 * Source:
 *   - YOUTUBE_API_KEY set → official YouTube Data API v3: the complete channel history,
 *     every playlist, and video durations.
 *   - otherwise → the channel's and each playlist's official RSS feeds (no key needed,
 *     but each feed only lists its 15 most recent videos).
 *
 * Writes content/teachings, content/series and content/speakers as JSON, so staff can
 * correct titles, passages or speakers afterwards in the CMS.
 */
import fs from "node:fs";
import path from "node:path";
import { DEFAULT_SPEAKER, SERIES, SPEAKERS, parseFeed, videosToTeachings, type RawVideo } from "../src/lib/youtube-parse";

const ROOT = path.resolve("content");
const dry = process.argv.includes("--dry");
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, "settings/youtube.json"), "utf8")) as {
  channelId: string;
  playlists: { id: string; title: string }[];
};
const KEY = process.env.YOUTUBE_API_KEY;

async function get(url: string, init?: RequestInit): Promise<Response> {
  const res = await fetch(url, { ...init, signal: AbortSignal.timeout(20_000) });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${url.replace(/key=[^&]+/, "key=…")}`);
  return res;
}

/* ---------- Official YouTube Data API v3 ---------- */
async function api<T>(endpoint: string, params: Record<string, string>): Promise<T> {
  const qs = new URLSearchParams(params).toString();
  return (await get(`https://www.googleapis.com/youtube/v3/${endpoint}?${qs}`, { headers: { "X-Goog-Api-Key": KEY! } })).json() as Promise<T>;
}
type PlaylistItems = { nextPageToken?: string; items: { snippet: { title: string; description: string; publishedAt: string; resourceId: { videoId: string } }; contentDetails?: { videoPublishedAt?: string } }[] };

async function allItems(playlistId: string) {
  const out: PlaylistItems["items"] = [];
  let pageToken = "";
  do {
    const r = await api<PlaylistItems>("playlistItems", { part: "snippet,contentDetails", playlistId, maxResults: "50", ...(pageToken ? { pageToken } : {}) });
    out.push(...r.items);
    pageToken = r.nextPageToken ?? "";
  } while (pageToken);
  return out;
}

function isoMinutes(d: string): number | undefined {
  const m = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(d);
  if (!m) return undefined;
  const mins = Number(m[1] ?? 0) * 60 + Number(m[2] ?? 0) + Math.round(Number(m[3] ?? 0) / 60);
  return mins || undefined;
}

async function fromApi(): Promise<RawVideo[]> {
  const ch = await api<{ items: { contentDetails: { relatedPlaylists: { uploads: string } } }[] }>("channels", { part: "contentDetails", id: cfg.channelId });
  const uploads = ch.items[0]?.contentDetails.relatedPlaylists.uploads;
  if (!uploads) throw new Error("Channel not found");
  const videos = new Map<string, RawVideo>();
  for (const it of await allItems(uploads)) {
    const id = it.snippet.resourceId.videoId;
    if (it.snippet.title === "Private video" || it.snippet.title === "Deleted video") continue;
    videos.set(id, { id, title: it.snippet.title, description: it.snippet.description, published: it.contentDetails?.videoPublishedAt ?? it.snippet.publishedAt, playlists: [] });
  }
  // Every playlist on the channel (not just those listed in youtube.json)
  let pageToken = "";
  const playlists: { id: string; title: string }[] = [];
  do {
    const r = await api<{ nextPageToken?: string; items: { id: string; snippet: { title: string } }[] }>("playlists", { part: "snippet", channelId: cfg.channelId, maxResults: "50", ...(pageToken ? { pageToken } : {}) });
    playlists.push(...r.items.map((p) => ({ id: p.id, title: p.snippet.title })));
    pageToken = r.nextPageToken ?? "";
  } while (pageToken);
  for (const pl of playlists) for (const it of await allItems(pl.id)) videos.get(it.snippet.resourceId.videoId)?.playlists.push(pl.title);
  // Durations, 50 ids per request; also drops upcoming/live-now placeholders
  const ids = [...videos.keys()];
  for (let i = 0; i < ids.length; i += 50) {
    const r = await api<{ items: { id: string; contentDetails: { duration: string }; snippet: { liveBroadcastContent: string } }[] }>("videos", { part: "contentDetails,snippet", id: ids.slice(i, i + 50).join(",") });
    for (const v of r.items) {
      if (v.snippet.liveBroadcastContent !== "none") videos.delete(v.id);
      else videos.get(v.id)!.durationMinutes = isoMinutes(v.contentDetails.duration);
    }
  }
  return [...videos.values()];
}

/* ---------- Official RSS feeds (no key) ---------- */
async function fromFeeds(): Promise<RawVideo[]> {
  const videos = new Map<string, RawVideo>();
  const feeds = [`channel_id=${cfg.channelId}`, ...cfg.playlists.map((p) => `playlist_id=${p.id}`)];
  for (const q of feeds) {
    const { videos: list } = parseFeed(await (await get(`https://www.youtube.com/feeds/videos.xml?${q}`)).text());
    for (const v of list) {
      const existing = videos.get(v.id);
      if (existing) existing.playlists.push(...v.playlists);
      else videos.set(v.id, v);
    }
  }
  return [...videos.values()];
}

/* ---------- Write content ---------- */
const readDir = (dir: string) =>
  fs.existsSync(path.join(ROOT, dir))
    ? fs.readdirSync(path.join(ROOT, dir)).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(fs.readFileSync(path.join(ROOT, dir, f), "utf8")))
    : [];
const write = (rel: string, data: unknown) => {
  if (dry) return;
  fs.mkdirSync(path.dirname(path.join(ROOT, rel)), { recursive: true });
  fs.writeFileSync(path.join(ROOT, rel), JSON.stringify(data, null, 2) + "\n");
};

async function main() {
  const source = KEY ? "YouTube Data API" : "RSS feeds (latest 15 per feed)";
  console.log(`Reading channel ${cfg.channelId} via ${source}…`);
  const videos = KEY ? await fromApi() : await fromFeeds();
  const teachings = videosToTeachings(videos);

  const existing = readDir("teachings") as { slug: string; youtubeId?: string }[];
  const knownIds = new Set(existing.map((t) => t.youtubeId).filter(Boolean));
  const knownSlugs = new Set(existing.map((t) => t.slug));
  const added = teachings.filter((t) => !knownIds.has(t.youtubeId) && !knownSlugs.has(t.slug));
  for (const t of added) write(`teachings/${t.slug}.json`, { status: "published", ...t });

  const seriesFiles = new Set(readDir("series").map((s: { slug: string }) => s.slug));
  const all = [...existing, ...added] as { series?: string; youtubeId?: string; date?: string }[];
  for (const s of SERIES) {
    if (seriesFiles.has(s.slug)) continue;
    const newest = all.filter((t) => t.series === s.slug && t.youtubeId).sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""))[0];
    if (!newest) continue;
    write(`series/${s.slug}.json`, {
      status: "published",
      slug: s.slug,
      title: s.title,
      book: s.book ?? "",
      image: `https://i.ytimg.com/vi/${newest.youtubeId}/hqdefault.jpg`,
      description: s.book ? `Estudio versículo por versículo del libro de ${s.book}.` : `Enseñanzas de la serie «${s.title}».`,
    });
    console.log(`  + serie ${s.slug}`);
  }
  const speakerFiles = new Set(readDir("speakers").map((s: { slug: string }) => s.slug));
  for (const sp of [...SPEAKERS, DEFAULT_SPEAKER]) {
    if (speakerFiles.has(sp.slug) || !all.some((t) => (t as { speaker?: string }).speaker === sp.slug)) continue;
    write(`speakers/${sp.slug}.json`, { status: "published", slug: sp.slug, name: sp.name, role: sp.role, bio: "" });
    console.log(`  + predicador ${sp.slug}`);
  }

  console.log(`${videos.length} videos → ${teachings.length} enseñanzas; ${added.length} nuevas${dry ? " (simulación, no se escribió nada)" : ""}.`);
  for (const t of added.slice(0, 10)) console.log(`  + ${t.date} ${t.title}`);
  if (added.length > 10) console.log(`  … y ${added.length - 10} más`);
}

main().catch((err) => {
  console.error(`Sync failed: ${err.message}`);
  process.exit(1);
});
