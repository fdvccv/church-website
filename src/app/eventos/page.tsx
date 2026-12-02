import Link from "next/link";
import { EventCard } from "@/components/cards/EventCard";
import { EventBrowser } from "@/components/sections/EventBrowser";
import { ButtonLink } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/States";
import { getPage, getSite, getUpcomingEvents } from "@/lib/content";
import { todayInZone } from "@/lib/dates";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 3600;
export const metadata = pageMetadata({ title: "Próximos eventos", description: "Servicios especiales, clases, retiros y reuniones que se acercan en la iglesia.", path: "/eventos" });

export default async function EventsPage() {
  const p = getPage("events");
  const events = await getUpcomingEvents();
  const featured = events.filter((e) => e.featured).slice(0, 3);
  const today = todayInZone(getSite().timezone);
  return (
    <>
      <PageHeader title={p.title} intro={p.intro} crumbs={[{ label: "Eventos" }]} image="/images/fellowship-meal.jpg">
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/eventos/calendario" variant="inverse" icon="calendar">Ver calendario</ButtonLink>
          <ButtonLink href="/eventos/recurrentes" variant="inverse-outline">Eventos recurrentes</ButtonLink>
        </div>
      </PageHeader>
      {featured.length ? (
        <section aria-labelledby="spotlight" className="bg-sand section-pad">
          <div className="container-page">
            <h2 id="spotlight" className="mb-10 text-h2">Eventos destacados</h2>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{featured.map((e) => <EventCard key={e.slug} event={e} />)}</div>
          </div>
        </section>
      ) : null}
      <section aria-labelledby="all-events" className="section-pad">
        <div className="container-page">
          <h2 id="all-events" className="mb-8 text-h2">Todos los próximos eventos</h2>
          {events.length ? <EventBrowser events={events} today={today} /> : (
            <EmptyState title="No hay eventos próximos" action={<Link href="/eventos/recurrentes" className="font-semibold text-accent-ink underline">Ver eventos recurrentes</Link>}>Agregamos eventos con frecuencia. Vuelve pronto.</EmptyState>
          )}
        </div>
      </section>
    </>
  );
}
