import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { toCardData } from "@/components/cards/TeachingCard";
import { TeachingLibrary } from "@/components/media/TeachingLibrary";
import { PageHeader } from "@/components/ui/PageHeader";
import { LoadingState } from "@/components/ui/States";
import { getAllSeries, getPage, getSpeakers, getTeachings } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 3600;
export const metadata = pageMetadata({ title: "Biblioteca de enseñanzas", description: "Busca cada enseñanza bíblica por libro, serie, predicador y tema.", path: "/medios/ensenanzas" });

export default async function TeachingsPage() {
  const p = getPage("teachings");
  const [teachings, speakers, series] = await Promise.all([getTeachings(), getSpeakers(), getAllSeries()]);
  const cards = teachings.map((t) => toCardData(t, speakers, series));
  const books = [...new Set(teachings.map((t) => t.scripture.book))].sort();
  const topics = [...new Set(teachings.flatMap((t) => t.topics))].sort();
  const usedSeries = series.filter((s) => teachings.some((t) => t.series === s.slug));
  return (
    <>
      <PageHeader title={p.title} intro={p.intro} crumbs={[{ label: "Medios", href: "/medios" }, { label: "Biblioteca de enseñanzas" }]} />
      <section aria-labelledby="series-title" className="border-b border-line pt-14 pb-4">
        <div className="container-page">
          <h2 id="series-title" className="text-h3">Explora por serie</h2>
          <ul className="-mx-5 mt-5 flex snap-x gap-4 overflow-x-auto px-5 pb-6 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 lg:grid-cols-5">
            {usedSeries.map((s) => (
              <li key={s.slug} className="w-56 shrink-0 snap-start md:w-auto">
                <Link href={`/medios/series/${s.slug}`} className="group block">
                  <span className="relative block aspect-[4/3] overflow-hidden rounded-md bg-ink">
                    <Image src={s.image} alt="" fill sizes="(min-width:1024px) 20vw, 224px" className="object-cover opacity-60 transition group-hover:scale-105 group-hover:opacity-50" />
                    <span className="absolute inset-0 flex items-end p-4 font-display text-xl leading-tight text-paper">{s.title}</span>
                  </span>
                  <span className="mt-2 block text-sm text-stone">{teachings.filter((t) => t.series === s.slug).length} enseñanzas</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section aria-label="Todas las enseñanzas" className="section-pad">
        <div className="container-page">
          <Suspense fallback={<LoadingState label="Cargando enseñanzas" />}>
            <TeachingLibrary teachings={cards} speakers={speakers.map((s) => ({ value: s.slug, label: s.name }))} series={usedSeries.map((s) => ({ value: s.slug, label: s.title }))} books={books} topics={topics} />
          </Suspense>
        </div>
      </section>
    </>
  );
}
