import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TeachingCard, toCardData } from "@/components/cards/TeachingCard";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/States";
import { getAllSeries, getSeries, getSpeakers, getTeachings } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 3600;

export async function generateStaticParams() {
  return (await getAllSeries()).map((s) => ({ slug: s.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const s = await getSeries((await params).slug);
  return s ? pageMetadata({ title: `${s.title}: serie de enseñanzas`, description: s.description, path: `/medios/series/${s.slug}`, image: s.image }) : {};
}

export default async function SeriesPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = await getSeries(slug);
  if (!s) notFound();
  const [teachings, speakers, series] = await Promise.all([getTeachings(), getSpeakers(), getAllSeries()]);
  // Series read in order: oldest first
  const items = teachings.filter((t) => t.series === s.slug).reverse().map((t) => toCardData(t, speakers, series));
  return (
    <>
      <PageHeader eyebrow="Serie de enseñanzas" title={s.title} intro={s.description} image={s.image} crumbs={[{ label: "Medios", href: "/medios" }, { label: "Biblioteca de enseñanzas", href: "/medios/ensenanzas" }, { label: s.title }]} />
      <section className="section-pad">
        <div className="container-page">
          {items.length ? (
            <ol className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{items.map((t) => <li key={t.slug}><TeachingCard teaching={t} headingLevel="h2" /></li>)}</ol>
          ) : (
            <EmptyState title="Esta serie comenzará pronto">Las enseñanzas aparecerán aquí cuando inicie la serie.</EmptyState>
          )}
        </div>
      </section>
    </>
  );
}
