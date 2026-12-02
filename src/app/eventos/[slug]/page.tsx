import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Form } from "@/components/forms/Form";
import { ContactBlock } from "@/components/sections/ContactBlock";
import { MapEmbed } from "@/components/sections/MapEmbed";
import { JsonLd } from "@/components/seo/JsonLd";
import { ButtonLink } from "@/components/ui/Button";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Icon } from "@/components/ui/Icon";
import { Prose } from "@/components/ui/Prose";
import { getAllEvents, getEvent, getSite } from "@/lib/content";
import { formatDateRange, formatTimeRange, isUpcoming, toZonedIso, todayInZone } from "@/lib/dates";
import { eventRegistrationForm } from "@/lib/forms/definitions";
import { pageMetadata } from "@/lib/seo";
import { formatAddress, mapsDirectionsUrl } from "@/lib/utils";

export const revalidate = 3600;

export async function generateStaticParams() {
  return (await getAllEvents()).map((e) => ({ slug: e.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const e = await getEvent((await params).slug);
  if (!e) return {};
  return pageMetadata({ title: e.title, description: `${formatDateRange(e.startDate, e.endDate)}: ${e.summary}`, path: `/eventos/${e.slug}`, image: e.image });
}

export default async function EventPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const e = await getEvent(slug);
  if (!e) notFound();
  const site = getSite();
  const past = !isUpcoming(e, todayInZone(site.timezone));
  const address = e.address || formatAddress(site.address);
  return (
    <>
      <section className="bg-sand">
        <div className="container-page grid gap-10 pt-10 pb-14 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:pb-20">
          <div>
            <Breadcrumbs items={[{ label: "Eventos", href: "/eventos" }, { label: e.title }]} />
            <p className="eyebrow mb-3">{e.category}</p>
            <h1 className="text-h1">{e.title}</h1>
            <p className="mt-5 text-lead text-stone">{e.summary}</p>
            {past ? (
              <p role="note" className="mt-6 inline-flex items-center gap-2 rounded-sm border border-line bg-white px-4 py-2.5 font-semibold text-ink"><Icon name="info" size={18} />Este evento ya terminó.</p>
            ) : (
              <div className="mt-8 flex flex-wrap gap-3">
                {e.registration.type === "external" ? <ButtonLink href={e.registration.url} variant="primary" size="lg" icon="arrow-up-right">{e.registration.label}</ButtonLink> : null}
                {e.registration.type === "form" ? <ButtonLink href="#register" variant="primary" size="lg" icon="arrow-right">{e.registration.label}</ButtonLink> : null}
                {e.serveUrl ? <ButtonLink href={e.serveUrl} variant="secondary" size="lg">Servir en este evento</ButtonLink> : null}
              </div>
            )}
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-md"><Image src={e.image} alt={e.imageAlt} fill priority sizes="(min-width:1024px) 45vw, 100vw" className="object-cover" /></div>
        </div>
      </section>
      <section className="section-pad">
        <div className="container-page grid gap-14 lg:grid-cols-[1.6fr_1fr]">
          <div>
            <Prose markdown={e.body} className="text-[1.1rem]" />
            {e.registration.type === "form" && !past ? (
              <div id="register" className="mt-14 scroll-mt-28 rounded-lg border border-line bg-white p-6 sm:p-10">
                <h2 className="mb-6 text-h3">{e.registration.label}</h2>
                <Form def={eventRegistrationForm()} extra={{ event: e.slug }} privacyNote={e.cost && e.cost !== "Gratis" ? `Costo: ${e.cost}. Los detalles de pago se incluyen en tu confirmación.` : "Evento gratuito."} />
              </div>
            ) : null}
          </div>
          <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
            <dl className="divide-y divide-line rounded-md border border-line bg-white">
              {[
                { icon: "calendar" as const, label: "Fecha", value: formatDateRange(e.startDate, e.endDate) },
                { icon: "clock" as const, label: "Hora", value: formatTimeRange(e.startTime, e.endTime) },
                { icon: "pin" as const, label: "Lugar", value: e.location },
                { icon: "heart" as const, label: "Costo", value: e.cost },
              ].filter((x) => x.value).map((x) => (
                <div key={x.label} className="p-4">
                  <dt className="flex items-center gap-2.5 text-sm text-stone"><Icon name={x.icon} size={18} className="shrink-0 text-accent-ink" />{x.label}</dt>
                  <dd className="mt-0.5 pl-7 font-semibold text-ink">{x.value}</dd>
                </div>
              ))}
            </dl>
            <a href={mapsDirectionsUrl(address)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-semibold text-accent-ink hover:text-ink">Cómo llegar <Icon name="arrow-up-right" size={16} /><span className="sr-only"> (abre Google Maps en una pestaña nueva)</span></a>
            {e.contact ? <ContactBlock contact={e.contact} title="¿Preguntas?" /> : null}
          </aside>
        </div>
      </section>
      {!e.address ? <section className="bg-sand section-pad"><div className="container-page max-w-4xl"><h2 className="mb-6 text-h2">Cómo llegar</h2><MapEmbed /></div></section> : null}
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "Event",
        name: e.title,
        description: e.summary,
        image: [new URL(e.image, site.url).toString()],
        startDate: toZonedIso(e.startDate, e.startTime, site.timezone),
        ...(e.endDate || e.endTime ? { endDate: toZonedIso(e.endDate ?? e.startDate, e.endTime, site.timezone) } : {}),
        eventStatus: "https://schema.org/EventScheduled",
        eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
        location: { "@type": "Place", name: `${site.name}: ${e.location}`, address },
        organizer: { "@id": `${site.url}/#church` },
        ...(e.registration.type === "external" ? { offers: { "@type": "Offer", url: e.registration.url, availability: "https://schema.org/InStock", price: /\$(\d+)/.exec(e.cost)?.[1] ?? "0", priceCurrency: "USD" } } : {}),
      }} />
    </>
  );
}
