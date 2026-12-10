import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EventCard } from "@/components/cards/EventCard";
import { MinistryCard } from "@/components/cards/MinistryCard";
import { PhotoGallery } from "@/components/media/PhotoGallery";
import { TeachingCard, toCardData } from "@/components/cards/TeachingCard";
import { ContactBlock } from "@/components/sections/ContactBlock";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { Prose } from "@/components/ui/Prose";
import { getAllSeries, getMinistries, getMinistry, getSpeakers, getTeachings, getUpcomingEvents } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 3600;

export async function generateStaticParams() {
  return (await getMinistries()).map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const m = await getMinistry((await params).slug);
  if (!m) return {};
  return pageMetadata({ title: m.name, description: m.summary, path: `/ministerios/${m.slug}`, image: m.image });
}

/** Topics that relate teachings to ministries (used for "Related teaching"). */
const relatedTopics: Record<string, string[]> = {
  parejas: ["Familia"], hombres: ["Familia"], mujeres: ["Familia"], ninos: ["Familia", "Navidad"], familias: ["Familia", "Bautismo"],
  secundaria: ["Bautismo"], preparatoria: ["Bautismo"], ingles: ["Pascua"], sordos: ["Alabanza"],
};

export default async function MinistryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const m = await getMinistry(slug);
  if (!m) notFound();
  const [events, teachings, speakers, series, all] = await Promise.all([getUpcomingEvents(), getTeachings(), getSpeakers(), getAllSeries(), getMinistries()]);
  const related = events.filter((e) => e.ministry === m.slug).slice(0, 3);
  const topics = relatedTopics[m.slug] ?? [];
  const relatedTeaching = teachings.filter((t) => t.topics.some((x) => topics.includes(x))).slice(0, 3).map((t) => toCardData(t, speakers, series));
  const others = all.filter((x) => x.group === m.group && x.slug !== m.slug).slice(0, 3);

  return (
    <>
      <PageHeader eyebrow={m.audience} title={m.name} intro={m.summary} image={m.image} imageAlt={m.imageAlt} crumbs={[{ label: "Ministerios", href: "/ministerios" }, { label: m.name }]}>
        {m.ctas.length ? <div className="flex flex-wrap gap-3">{m.ctas.map((c, i) => <ButtonLink key={c.href} href={c.href} variant={i === 0 ? "accent" : "inverse-outline"}>{c.label}</ButtonLink>)}</div> : null}
      </PageHeader>

      <section className="section-pad">
        <div className="container-page grid gap-14 lg:grid-cols-[1.6fr_1fr]">
          <Prose markdown={m.body} className="text-[1.1rem]" />
          <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-md border border-line bg-white p-5">
              <h2 className="font-sans text-sm font-semibold tracking-[0.12em] text-stone uppercase">Cuándo y dónde</h2>
              <ul className="mt-3 space-y-4">
                {m.schedule.map((s) => (
                  <li key={s.label}>
                    <p className="font-semibold text-ink">{s.label}</p>
                    <p className="flex items-center gap-2 text-[0.95rem] text-stone"><Icon name="clock" size={15} />{s.when}</p>
                    {s.where ? <p className="flex items-center gap-2 text-[0.95rem] text-stone"><Icon name="pin" size={15} />{s.where}</p> : null}
                  </li>
                ))}
              </ul>
              <p className="mt-4 border-t border-line pt-4 text-[0.95rem] text-stone"><span className="font-semibold text-ink">Para quién es: </span>{m.audience}</p>
            </div>
            <ContactBlock contact={m.contact} title="Contacto del ministerio" />
            <ButtonLink href={`/servir/solicitud`} variant="secondary" className="w-full">Solicitar servir en este ministerio</ButtonLink>
          </aside>
        </div>
      </section>

      {m.groups.length ? (
        <section aria-labelledby="groups" className="bg-sand section-pad">
          <div className="container-page">
            <h2 id="groups" className="text-h2">Grupos y clases</h2>
            <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {m.groups.map((g) => (
                <li key={g.name} className="rounded-md bg-paper p-6">
                  {g.audience ? <p className="eyebrow text-[0.7rem]!">{g.audience}</p> : null}
                  <h3 className="mt-1 text-h3">{g.name}</h3>
                  <p className="mt-2 text-[0.95rem] text-stone">{g.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {m.gallery.length ? (
        <section aria-labelledby="gallery" className="section-pad">
          <div className="container-page">
            <h2 id="gallery" className="mb-10 text-h2">Galería</h2>
            <PhotoGallery photos={m.gallery} title={m.name} />
          </div>
        </section>
      ) : null}

      {related.length ? (
        <section aria-labelledby="related-events" className="section-pad">
          <div className="container-page">
            <h2 id="related-events" className="mb-10 text-h2">Próximos eventos: {m.name}</h2>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{related.map((e) => <EventCard key={e.slug} event={e} />)}</div>
          </div>
        </section>
      ) : null}

      {relatedTeaching.length ? (
        <section aria-labelledby="related-teaching" className="border-t border-line section-pad">
          <div className="container-page">
            <h2 id="related-teaching" className="mb-10 text-h2">Enseñanzas relacionadas</h2>
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">{relatedTeaching.map((t) => <TeachingCard key={t.slug} teaching={t} />)}</div>
          </div>
        </section>
      ) : null}

      {others.length ? (
        <section aria-labelledby="more" className="bg-sand section-pad">
          <div className="container-page">
            <h2 id="more" className="mb-10 text-h2">Más ministerios: {m.group}</h2>
            <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{others.map((o) => <MinistryCard key={o.slug} ministry={o} />)}</div>
          </div>
        </section>
      ) : null}
    </>
  );
}
