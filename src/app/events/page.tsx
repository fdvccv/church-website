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
export const metadata = pageMetadata({ title: "Upcoming Events", description: "Special services, classes, retreats and gatherings coming up at church.", path: "/events" });

export default async function EventsPage() {
  const p = getPage("events");
  const events = await getUpcomingEvents();
  const featured = events.filter((e) => e.featured).slice(0, 3);
  const today = todayInZone(getSite().timezone);
  return (
    <>
      <PageHeader title={p.title} intro={p.intro} crumbs={[{ label: "Events" }]} image="/images/fellowship-meal.jpg">
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/events/calendar" variant="inverse" icon="calendar">Calendar view</ButtonLink>
          <ButtonLink href="/events/recurring" variant="inverse-outline">Recurring events</ButtonLink>
        </div>
      </PageHeader>
      {featured.length ? (
        <section aria-labelledby="spotlight" className="bg-sand section-pad">
          <div className="container-page">
            <h2 id="spotlight" className="mb-10 text-h2">Event spotlight</h2>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{featured.map((e) => <EventCard key={e.slug} event={e} />)}</div>
          </div>
        </section>
      ) : null}
      <section aria-labelledby="all-events" className="section-pad">
        <div className="container-page">
          <h2 id="all-events" className="mb-8 text-h2">All upcoming events</h2>
          {events.length ? <EventBrowser events={events} today={today} /> : (
            <EmptyState title="No upcoming events" action={<Link href="/events/recurring" className="font-semibold text-accent-ink underline">See recurring events</Link>}>New events are added regularly. Check back soon.</EmptyState>
          )}
        </div>
      </section>
    </>
  );
}
