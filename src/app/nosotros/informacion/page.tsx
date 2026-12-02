import { MapEmbed } from "@/components/sections/MapEmbed";
import { ServiceTimesList } from "@/components/sections/ServiceTimes";
import { Faq } from "@/components/ui/Faq";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { getPage, getSite, getVisitFaq } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { formatAddress, telHref } from "@/lib/utils";

export const metadata = pageMetadata({ title: "Información de la iglesia", description: "Dirección del campus, horario de oficina, accesibilidad, estacionamiento y datos de contacto.", path: "/nosotros/informacion" });

export default function ChurchInfoPage() {
  const p = getPage("church-information");
  const site = getSite();
  const facts = [
    { icon: "pin" as const, label: "Dirección", value: formatAddress(site.address) },
    { icon: "phone" as const, label: "Teléfono de la oficina", value: site.phone, href: telHref(site.phone) },
    { icon: "heart" as const, label: "Línea de oración nocturna", value: site.prayerLine, href: telHref(site.prayerLine) },
    { icon: "mail" as const, label: "Correo electrónico", value: site.email, href: `mailto:${site.email}` },
  ].filter((f) => f.value);
  return (
    <>
      <PageHeader title={p.title} intro={p.intro} crumbs={[{ label: "Nosotros", href: "/nosotros" }, { label: "Información de la iglesia" }]} />
      <section className="section-pad">
        <div className="container-page grid gap-12 lg:grid-cols-2">
          <div>
            <h2 className="text-h2">Campus y oficina</h2>
            <dl className="mt-8 space-y-5">
              {facts.map((f) => (
                <div key={f.label}>
                  <dt className="flex items-center gap-3 text-sm font-semibold text-stone"><Icon name={f.icon} size={20} className="shrink-0 text-accent-ink" />{f.label}</dt>
                  <dd className="pl-8 text-lg text-ink">{f.href ? <a href={f.href} className="hover:text-accent-ink">{f.value}</a> : f.value}</dd>
                </div>
              ))}
              <div>
                <dt className="flex items-center gap-3 text-sm font-semibold text-stone"><Icon name="clock" size={20} className="shrink-0 text-accent-ink" />Horario de oficina</dt>
                <dd className="pl-8 text-lg text-ink">{site.officeHours.map((h) => <span key={h.days} className="block">{h.days}: {h.hours}</span>)}</dd>
              </div>
            </dl>
          </div>
          <MapEmbed />
        </div>
      </section>
      <section className="bg-sand section-pad">
        <div className="container-page grid gap-12 lg:grid-cols-2">
          <div><h2 className="mb-6 text-h2">Horarios de servicio</h2><ServiceTimesList compact /></div>
          <div><h2 className="mb-6 text-h2">Accesibilidad y preguntas frecuentes</h2><Faq items={getVisitFaq()} /></div>
        </div>
      </section>
    </>
  );
}
