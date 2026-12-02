import Image from "next/image";
import Link from "next/link";
import type { Series, Speaker, Teaching } from "@/lib/schemas";
import { formatDateShort } from "@/lib/dates";
import { Icon } from "@/components/ui/Icon";

export type TeachingCardData = Teaching & { speakerName: string; seriesTitle: string; thumbnail: string };

export function toCardData(t: Teaching, speakers: Speaker[], series: Series[]): TeachingCardData {
  const s = series.find((x) => x.slug === t.series);
  return {
    ...t,
    speakerName: speakers.find((x) => x.slug === t.speaker)?.name ?? "Invitado",
    seriesTitle: s?.title ?? "",
    thumbnail: t.youtubeId ? `https://i.ytimg.com/vi/${t.youtubeId}/hqdefault.jpg` : (s?.image ?? "/images/bible-open.jpg"),
  };
}

export function TeachingCard({ teaching, headingLevel = "h3", priority = false }: { teaching: TeachingCardData; headingLevel?: "h2" | "h3"; priority?: boolean }) {
  const H = headingLevel;
  return (
    <article className="group relative flex flex-col">
      <div className="relative aspect-video overflow-hidden rounded-md bg-ink">
        <Image src={teaching.thumbnail} alt="" fill priority={priority} sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="object-cover opacity-80 transition duration-500 group-hover:scale-[1.03] group-hover:opacity-70" />
        <span className="absolute inset-0 grid place-items-center" aria-hidden="true">
          <span className="grid h-14 w-14 place-items-center rounded-full bg-paper/95 text-ink shadow-sm transition-transform duration-300 group-hover:scale-110">
            <Icon name="play" size={20} className="translate-x-px" />
          </span>
        </span>
        {teaching.durationMinutes ? (
          <span className="tabular absolute right-3 bottom-3 rounded-sm bg-ink/85 px-2 py-0.5 text-xs font-semibold text-paper">{teaching.durationMinutes} min</span>
        ) : null}
        {teaching.seriesTitle ? <span className="absolute top-3 left-3 rounded-sm bg-paper/95 px-2 py-0.5 text-xs font-semibold text-ink">{teaching.seriesTitle}</span> : null}
      </div>
      <p className="mt-4 text-sm font-semibold text-accent-ink">{teaching.scripture.reference}</p>
      <H className="mt-1 font-display text-[1.35rem] leading-snug text-ink">
        <Link href={`/medios/ensenanzas/${teaching.slug}`} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none group-focus-within:underline underline-offset-4">
          {teaching.title}
        </Link>
      </H>
      <p className="mt-1.5 text-[0.95rem] text-stone">
        {teaching.speakerName} · <time dateTime={teaching.date}>{formatDateShort(teaching.date)}</time>
      </p>
      <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-ink" aria-hidden="true">
        <Icon name="play" size={13} /> Ver
      </span>
    </article>
  );
}
