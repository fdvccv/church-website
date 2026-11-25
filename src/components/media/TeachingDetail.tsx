import Link from "next/link";
import { TeachingCard, type TeachingCardData } from "@/components/cards/TeachingCard";
import { JsonLd } from "@/components/seo/JsonLd";
import { Icon } from "@/components/ui/Icon";
import { Prose } from "@/components/ui/Prose";
import { formatDateLong } from "@/lib/dates";
import type { Series, Site, Speaker, Teaching } from "@/lib/schemas";
import { ShareButtons } from "./ShareButtons";
import { VideoPlayer } from "./VideoPlayer";

export function TeachingDetail({ t, speaker, series, related, site, poster }: { t: Teaching; speaker?: Speaker; series?: Series; related: TeachingCardData[]; site: Site; poster: string }) {
  const url = new URL(`/media/teachings/${t.slug}`, site.url).toString();
  return (
    <>
      <section className="bg-ink pt-8 pb-14 text-paper md:pb-20">
        <div className="container-page grid gap-10 lg:grid-cols-[2fr_1fr]">
          <div>
            <VideoPlayer youtubeId={t.youtubeId} title={t.title} poster={poster} />
            {t.audioUrl ? (
              <div className="mt-5 rounded-md bg-navy p-4">
                <p className="mb-2 flex items-center gap-2 text-sm font-semibold"><Icon name="headphones" size={18} /> Listen to audio</p>
                <audio controls preload="none" src={t.audioUrl} className="w-full">Your browser does not support audio playback. <a href={t.audioUrl}>Download the audio</a>.</audio>
              </div>
            ) : null}
          </div>
          <div>
            {series ? <Link href={`/media/series/${series.slug}`} className="eyebrow text-accent! hover:underline">{series.title}</Link> : null}
            <h1 className="mt-3 text-h1">{t.title}</h1>
            <dl className="mt-6 space-y-3 text-paper/85">
              <div className="flex gap-3"><dt><Icon name="book" size={18} className="mt-1 text-accent" /><span className="sr-only">Scripture</span></dt><dd className="font-semibold text-paper">{t.scripture.reference}</dd></div>
              <div className="flex gap-3"><dt><Icon name="users" size={18} className="mt-1 text-accent" /><span className="sr-only">Speaker</span></dt><dd>{speaker?.name ?? "Guest"}</dd></div>
              <div className="flex gap-3"><dt><Icon name="calendar" size={18} className="mt-1 text-accent" /><span className="sr-only">Date</span></dt><dd><time dateTime={t.date}>{formatDateLong(t.date)}</time></dd></div>
              {t.durationMinutes ? <div className="flex gap-3"><dt><Icon name="clock" size={18} className="mt-1 text-accent" /><span className="sr-only">Length</span></dt><dd>{t.durationMinutes} minutes</dd></div> : null}
            </dl>
            {t.topics.length ? (
              <ul className="mt-6 flex flex-wrap gap-2" aria-label="Topics">
                {t.topics.map((x) => <li key={x}><Link href={`/media/teachings?topic=${encodeURIComponent(x)}`} className="inline-block rounded-sm border border-paper/25 px-2.5 py-1 text-xs font-semibold hover:border-accent hover:text-accent">{x}</Link></li>)}
              </ul>
            ) : null}
          </div>
        </div>
      </section>
      <section className="section-pad">
        <div className="container-page grid gap-12 lg:grid-cols-[2fr_1fr]">
          <div>
            <p className="text-lead text-ink">{t.summary}</p>
            <Prose markdown={t.body} className="mt-6" />
          </div>
          <aside className="space-y-6">
            <div>
              <h2 className="mb-3 font-sans text-sm font-semibold tracking-[0.12em] text-stone uppercase">Share this teaching</h2>
              <ShareButtons title={t.title} url={url} />
            </div>
            {speaker?.bio ? <div className="rounded-md bg-sand p-5"><h2 className="font-sans font-semibold">{speaker.name}</h2><p className="mt-1 text-sm text-stone">{speaker.bio}</p></div> : null}
          </aside>
        </div>
      </section>
      {related.length ? (
        <section aria-labelledby="related" className="border-t border-line bg-sand section-pad">
          <div className="container-page">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <h2 id="related" className="text-h2">{series ? `More from ${series.title}` : "Related teaching"}</h2>
              {series ? <Link href={`/media/series/${series.slug}`} className="inline-flex items-center gap-1.5 font-semibold text-accent-ink hover:text-ink">View series <Icon name="arrow-right" size={16} /></Link> : null}
            </div>
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">{related.map((r) => <TeachingCard key={r.slug} teaching={r} />)}</div>
          </div>
        </section>
      ) : null}
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": t.youtubeId ? "VideoObject" : "CreativeWork",
        name: t.title,
        description: t.summary,
        datePublished: t.date,
        ...(t.youtubeId ? { uploadDate: t.date, thumbnailUrl: `https://i.ytimg.com/vi/${t.youtubeId}/hqdefault.jpg`, embedUrl: `https://www.youtube-nocookie.com/embed/${t.youtubeId}`, ...(t.durationMinutes ? { duration: `PT${t.durationMinutes}M` } : {}) } : {}),
        author: { "@type": "Person", name: speaker?.name ?? "Guest" },
        publisher: { "@id": `${site.url}/#church` },
        url,
      }} />
    </>
  );
}
