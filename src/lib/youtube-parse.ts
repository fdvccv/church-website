/**
 * Turns YouTube video metadata into teaching records.
 *
 * The channel titles its videos like:
 *   "Consumado Es | Juan 19:17 - 30 | David Wise"
 *   "El Poder del Evangelio | Romanos 1:16-17 | 3.5.23"
 * so we split on "|" and recognise the Bible passage, the speaker and a trailing date.
 * Pure functions only: shared by the import script, the runtime feed merge and the unit tests.
 */

export type RawVideo = {
  id: string;
  title: string;
  /** ISO timestamp from YouTube */
  published: string;
  description: string;
  /** Playlist titles this video belongs to */
  playlists: string[];
  durationMinutes?: number;
};

export type ParsedTeaching = {
  slug: string;
  title: string;
  date: string;
  speaker: string;
  series: string;
  scripture: { book: string; reference: string };
  topics: string[];
  youtubeId: string;
  audioUrl: string;
  durationMinutes?: number;
  summary: string;
  body: string;
};

/* ---------- Bible books (Spanish), with spellings seen in titles ---------- */
const BOOKS: [string, RegExp][] = [
  ["Génesis", /g[eé]nesis/i], ["Éxodo", /[eé]xodo/i], ["Josué", /josu[eé]/i], ["Rut", /\brut\b/i], ["Nehemías", /nehem[ií]as/i],
  ["Salmos", /salmos?/i], ["Proverbios", /proverbios/i], ["Isaías", /isa[ií]as/i], ["Jeremías", /jerem[ií]as/i],
  ["Mateo", /mateo/i], ["Marcos", /marcos/i], ["Lucas", /lu[ck]as/i], ["Juan", /\b(juan|john)(?=\b|\d)/i], ["Hechos", /hechos/i],
  ["Romanos", /\brom(anos)?(?=\b|\d)/i], ["Gálatas", /g[aá]latas/i], ["Efesios", /efes(ios)?/i], ["Filipenses", /filipenses/i],
  ["Colosenses", /colosenses/i], ["Tito", /\btito\b/i], ["Hebreos", /hebreos/i], ["Santiago", /santiago/i], ["Apocalipsis", /apocalipsis/i],
];
const NUMBERED = /\b([123])\s*(corintios|tesalonicenses|timoteo|pedro|juan|samuel|reyes|cr[oó]nicas)\b/i;
const NUMBERED_NAMES: Record<string, string> = { corintios: "Corintios", tesalonicenses: "Tesalonicenses", timoteo: "Timoteo", pedro: "Pedro", juan: "Juan", samuel: "Samuel", reyes: "Reyes", cronicas: "Crónicas", "crónicas": "Crónicas" };

/* ---------- Speakers ---------- */
export const SPEAKERS: { slug: string; name: string; role: string; match: RegExp }[] = [
  { slug: "david-wise", name: "David Wise", role: "Pastor", match: /\b(ps\.?\s*)?david(\s+wise)?\b/i },
  { slug: "eli-dubon", name: "Eli Dubón", role: "Maestro bíblico", match: /\beli\s*dub[oó]n\b/i },
  { slug: "victor-alvarez", name: "Víctor Álvarez", role: "Maestro bíblico", match: /\bv[ií]ctor\s*al(v[ae]rez)?\b/i },
  { slug: "rafa", name: "Rafa", role: "Maestro bíblico", match: /\brafa\b/i },
];
export const DEFAULT_SPEAKER = { slug: "fuente-de-vida", name: "Ministerio Fuente de Vida", role: "Equipo de enseñanza" };

/* ---------- Series (YouTube playlists) ---------- */
export const SERIES: { slug: string; playlist: RegExp; title: string; book?: string; topics?: string[] }[] = [
  { slug: "evangelio-de-juan", playlist: /evangelio de juan/i, title: "El Evangelio de Juan", book: "Juan" },
  { slug: "romanos", playlist: /^romanos$/i, title: "Romanos", book: "Romanos" },
  { slug: "nehemias", playlist: /nehem[ií]as/i, title: "Nehemías", book: "Nehemías" },
  { slug: "estudio-con-rafa", playlist: /estudio con rafa/i, title: "Estudio con Rafa" },
  { slug: "estudio-tematico", playlist: /estudio tem[aá]tico/i, title: "Estudio temático" },
  { slug: "pascua-2026", playlist: /pascua 2026/i, title: "Estudio de Pascua 2026", topics: ["Pascua"] },
  { slug: "pascua-2025", playlist: /pascua 2025/i, title: "Estudios de Pascua 2025", topics: ["Pascua"] },
  { slug: "pascua-2023", playlist: /pascua 2023/i, title: "Estudios de Pascua 2023", topics: ["Pascua"] },
  { slug: "pascua-2022", playlist: /pascua,? 2022/i, title: "Celebración de Pascua 2022", topics: ["Pascua"] },
  { slug: "viernes-santo", playlist: /viernes santo/i, title: "Viernes Santo", topics: ["Pascua"] },
  { slug: "navidad-2022", playlist: /navidad 2022/i, title: "Navidad 2022", topics: ["Navidad"] },
  { slug: "dia-de-las-madres", playlist: /madres/i, title: "Día de las Madres", topics: ["Familia"] },
  { slug: "dia-del-padre", playlist: /padre/i, title: "Día del Padre", topics: ["Familia"] },
  { slug: "noche-de-alabanza", playlist: /alabanza/i, title: "Noche de Alabanza", topics: ["Alabanza"] },
];

/** Descriptions the channel reuses on every upload; not useful as a summary. */
const BOILERPLATE = /^(¡?buen[oa]s (d[ií]as|tardes|tares)|ministerio de español|¿quien es verdaderamente tu rey)/i;
const DATE_PART = /^\(?\d{1,2}[./ -]\d{1,2}([./ -]\d{2,4})?\)?$|^domingo,? \d+/i;

export function slugify(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70)
    .replace(/-+$/g, "");
}

const clean = (s: string) => s.replace(/^[\s"“”'!¡]+|[\s"“”'.]+$/g, "").replace(/\s+/g, " ").trim();

/** "Juan 20 19 23" → "Juan 20:19-23"; "Rom: 13:2-7" → "Romanos 13:2-7"; returns null when no book is found. */
export function parsePassage(text: string): { book: string; reference: string } | null {
  const t = text.replace(/\(?\bNBLA\b\)?/gi, "").replace(/\s+/g, " ").trim();
  let book: string | null = null;
  let rest = "";
  const num = NUMBERED.exec(t);
  if (num) {
    book = `${num[1]} ${NUMBERED_NAMES[num[2]!.toLowerCase()] ?? num[2]}`;
    rest = t.slice(num.index + num[0].length);
  } else {
    for (const [name, re] of BOOKS) {
      const m = re.exec(t);
      if (m) {
        book = name;
        rest = t.slice(m.index + m[0].length);
        break;
      }
    }
  }
  if (!book) return null;
  // Normalise the chapter/verse part: "19 : 38-42", "20 19 23", "31L: 25 - 31", "2;6-8"
  const tidy = rest.replace(/^[\s:.]+/, "").replace(/^(\d+)[a-z]\s*:/i, "$1:");
  const nums = tidy.match(/^(\d+)(?:\s*[:;. ]\s*(\d+)(?:\s*(?:[-–]|\s)\s*(\d+(?::\d+)?))?)?(?:\s*[-–]\s*(\d+:\d+))?/);
  if (!nums) return { book, reference: book };
  const [, ch, v1, v2, chapterEnd] = nums;
  let ref = `${book} ${ch}`;
  if (v1) ref += `:${v1}${v2 ? `-${v2}` : ""}`;
  if (chapterEnd) ref += `-${chapterEnd}`;
  return { book, reference: ref };
}

export function parseSpeaker(text: string, playlists: string[]): (typeof SPEAKERS)[number] | typeof DEFAULT_SPEAKER {
  for (const s of SPEAKERS) if (s.match.test(text)) return s;
  if (playlists.some((p) => /rafa/i.test(p))) return SPEAKERS.find((s) => s.slug === "rafa")!;
  return DEFAULT_SPEAKER;
}

export function pickSeries(v: RawVideo, passage: { book: string } | null) {
  for (const p of v.playlists) {
    const s = SERIES.find((x) => x.playlist.test(p));
    if (s) return s;
  }
  // Recent Sunday studies through John are published without a playlist.
  if (passage?.book === "Juan" && v.published >= "2025-01-01") return SERIES[0]!;
  return SERIES.find((s) => s.slug === "estudio-tematico")!;
}

/** Splits "Title | Passage | Speaker | date" into its parts. */
export function parseTitle(raw: string) {
  const parts = raw.split("|").map(clean).filter(Boolean);
  let title = "";
  let passage: { book: string; reference: string } | null = null;
  const leftovers: string[] = [];
  for (const p of parts) {
    if (DATE_PART.test(p)) continue;
    const found: { book: string; reference: string } | null = !passage ? parsePassage(p) : null;
    const looksLikePassage = found && /\d/.test(p) && p.length < 40;
    if (looksLikePassage) {
      passage = found;
      continue;
    }
    if (!title) title = p;
    else leftovers.push(p);
  }
  // A passage embedded in the title part, e.g. "… Juan 7:1-13 David Wise"
  if (!passage && title) {
    const inline = /([123]\s*)?[A-ZÁÉÍÓÚ][a-záéíóú]+\s*\d+\s*[:;]\s*\d+(\s*[-–]\s*\d+)?/.exec(title);
    if (inline) {
      const p = parsePassage(inline[0]);
      if (p) {
        passage = p;
        title = clean(title.slice(0, inline.index));
      }
    }
  }
  if (!title && passage) title = passage.reference;
  // Strip a leading player-time artefact like "0:04 / 1:44:12"
  title = title.replace(/^\d+:\d+\s*\/\s*[\d:]+\s*/, "");
  return { title: title || clean(raw), passage, rest: leftovers.join(" ") };
}

const isLiveServiceUpload = (v: RawVideo) => /únase a nosotros para nuestro servicio/i.test(v.description);

function summaryFor(v: RawVideo, title: string, speaker: string, passage: string | null): string {
  const first = v.description.split("\n").map((l) => l.trim()).find((l) => l.length > 25);
  if (first && !BOILERPLATE.test(first) && !first.includes("|")) return first.slice(0, 250);
  return passage ? `Mensaje de ${speaker} sobre ${passage}.` : `Mensaje de ${speaker}.`;
}

/** Group key: duplicates of the same message (live service + re-uploads) share it. */
export function messageKey(raw: string): string {
  const { title, passage } = parseTitle(raw);
  return `${slugify(title).split("-").slice(0, 6).join("-")}|${passage?.reference.replace(/\s/g, "") ?? ""}`;
}

/**
 * Converts a list of videos into teachings. Duplicate uploads of one message are merged:
 * the date is the earliest upload (the Sunday it was preached) and the video kept is the
 * standalone message upload rather than the full live-service recording, when both exist.
 */
export function videosToTeachings(videos: RawVideo[]): ParsedTeaching[] {
  // Same passage uploaded within a week = one message (live service + re-uploads, even with retitled copies).
  const byKey = new Map<string, RawVideo[]>();
  for (const v of videos) {
    const passage = parseTitle(v.title).passage;
    const k = passage && /:/.test(passage.reference) ? `p|${passage.reference}` : messageKey(v.title);
    byKey.set(k, [...(byKey.get(k) ?? []), v]);
  }
  const groups: RawVideo[][] = [];
  const DAY = 86_400_000;
  for (const list of byKey.values()) {
    const sorted = [...list].sort((a, b) => a.published.localeCompare(b.published));
    let current: RawVideo[] = [];
    for (const v of sorted) {
      const last = current.at(-1);
      if (last && Date.parse(v.published) - Date.parse(last.published) > 8 * DAY) {
        groups.push(current);
        current = [];
      }
      current.push(v);
    }
    if (current.length) groups.push(current);
  }
  const out: ParsedTeaching[] = [];
  const usedSlugs = new Set<string>();
  for (const group of groups) {
    const sorted = [...group].sort((a, b) => a.published.localeCompare(b.published));
    const earliest = sorted[0]!;
    const chosen = sorted.filter((v) => !isLiveServiceUpload(v)).at(-1) ?? sorted.at(-1)!;
    const playlists = [...new Set(group.flatMap((v) => v.playlists))];
    const merged: RawVideo = { ...chosen, playlists };
    const { title, passage, rest } = parseTitle(chosen.title);
    const speaker = parseSpeaker(`${chosen.title} ${rest}`, playlists);
    const series = pickSeries(merged, passage);
    const topics = [...new Set([...(series.topics ?? []), ...(/baut[ií]s/i.test(title) ? ["Bautismo"] : []), ...(/alabanza|adoraci[oó]n/i.test(chosen.title) ? ["Alabanza"] : [])])];
    let slug = slugify(passage ? `${title} ${passage.reference}` : title) || chosen.id.toLowerCase();
    if (usedSlugs.has(slug)) slug = `${slug}-${earliest.published.slice(0, 10)}`;
    usedSlugs.add(slug);
    out.push({
      slug,
      title,
      date: earliest.published.slice(0, 10),
      speaker: speaker.slug,
      series: series.slug,
      scripture: passage ?? { book: series.book ?? "", reference: series.title },
      topics,
      youtubeId: chosen.id,
      audioUrl: "",
      ...(chosen.durationMinutes ? { durationMinutes: chosen.durationMinutes } : {}),
      summary: summaryFor(chosen, title, speaker.name, passage?.reference ?? null),
      body: "",
    });
  }
  return out.sort((a, b) => b.date.localeCompare(a.date));
}

/* ---------- RSS (official public feed, no key needed; latest 15 videos per feed) ---------- */

const decode = (s: string) =>
  s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");

export function parseFeed(xml: string): { playlistTitle: string | null; videos: RawVideo[] } {
  const isPlaylist = /<yt:playlistId>/.test(xml);
  const feedTitle = decode(/<title>([^<]*)<\/title>/.exec(xml)?.[1] ?? "");
  const videos: RawVideo[] = [];
  for (const entry of xml.split("<entry>").slice(1)) {
    const get = (re: RegExp) => decode(re.exec(entry)?.[1] ?? "");
    videos.push({
      id: get(/<yt:videoId>([^<]+)<\/yt:videoId>/),
      title: get(/<title>([^<]*)<\/title>/),
      published: get(/<published>([^<]+)<\/published>/),
      description: get(/<media:description>([\s\S]*?)<\/media:description>/),
      playlists: isPlaylist ? [feedTitle] : [],
    });
  }
  return { playlistTitle: isPlaylist ? feedTitle : null, videos: videos.filter((v) => v.id) };
}
