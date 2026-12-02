import { toCardData } from "@/components/cards/TeachingCard";
import { TeachingDetail } from "@/components/media/TeachingDetail";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/States";
import { getAllSeries, getSite, getSpeaker, getSpeakers, getTeachings } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 3600;
export const metadata = pageMetadata({ title: "Última enseñanza", description: "Mira o escucha la enseñanza bíblica más reciente.", path: "/medios/ultima-ensenanza" });

export default async function LatestPage() {
  const [teachings, speakers, series] = await Promise.all([getTeachings(), getSpeakers(), getAllSeries()]);
  const t = teachings[0];
  if (!t) {
    return (<><PageHeader title="Última enseñanza" crumbs={[{ label: "Medios", href: "/medios" }, { label: "Última enseñanza" }]} /><div className="container-page section-pad"><EmptyState title="Aún no hay enseñanzas" /></div></>);
  }
  const s = series.find((x) => x.slug === t.series);
  const related = teachings.filter((x) => x.series === t.series && x.slug !== t.slug).slice(0, 3).map((x) => toCardData(x, speakers, series));
  return (
    <>
      <div className="bg-ink pt-10 text-paper"><div className="container-page"><p className="eyebrow text-accent!">Última enseñanza</p></div></div>
      <TeachingDetail t={t} speaker={await getSpeaker(t.speaker)} series={s} related={related} site={getSite()} poster={s?.image ?? "/images/bible-open.jpg"} />
    </>
  );
}
