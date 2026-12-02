import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { toCardData } from "@/components/cards/TeachingCard";
import { TeachingDetail } from "@/components/media/TeachingDetail";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { getAllSeries, getSite, getSpeaker, getSpeakers, getTeaching, getTeachings } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 3600;

export async function generateStaticParams() {
  return (await getTeachings()).map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const t = await getTeaching((await params).slug);
  if (!t) return {};
  return pageMetadata({ title: `${t.title} (${t.scripture.reference})`, description: t.summary, path: `/medios/ensenanzas/${t.slug}`, type: t.youtubeId ? "video.other" : "article" });
}

export default async function TeachingPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const t = await getTeaching(slug);
  if (!t) notFound();
  const [all, speakers, series] = await Promise.all([getTeachings(), getSpeakers(), getAllSeries()]);
  const s = series.find((x) => x.slug === t.series);
  const sameSeries = all.filter((x) => x.series === t.series && x.slug !== t.slug);
  const fallback = all.filter((x) => x.slug !== t.slug && x.topics.some((tp) => t.topics.includes(tp)));
  const related = (sameSeries.length ? sameSeries : fallback).slice(0, 3).map((x) => toCardData(x, speakers, series));
  return (
    <>
      <div className="flow-root bg-ink pt-8"><div className="container-page"><Breadcrumbs invert items={[{ label: "Medios", href: "/medios" }, { label: "Biblioteca de enseñanzas", href: "/medios/ensenanzas" }, { label: t.title }]} /></div></div>
      <TeachingDetail t={t} speaker={await getSpeaker(t.speaker)} series={s} related={related} site={getSite()} poster={s?.image ?? "/images/bible-open.jpg"} />
    </>
  );
}
