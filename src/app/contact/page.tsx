import Link from "next/link";
import { Form } from "@/components/forms/Form";
import { MapEmbed } from "@/components/sections/MapEmbed";
import { ServiceTimesList } from "@/components/sections/ServiceTimes";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { getPage, getSite } from "@/lib/content";
import { forms } from "@/lib/forms/definitions";
import { pageMetadata } from "@/lib/seo";
import { formatAddress, telHref } from "@/lib/utils";

export const metadata = pageMetadata({ title: "Contact Us", description: "Contact the church office: address, phone, email, office hours and a contact form.", path: "/contact" });

export default function ContactPage() {
  const p = getPage("contact");
  const site = getSite();
  return (
    <>
      <PageHeader title={p.title} intro={p.intro} crumbs={[{ label: "Contact" }]} />
      <section className="section-pad">
        <div className="container-page grid gap-14 lg:grid-cols-[1fr_1.5fr]">
          <aside className="space-y-8">
            <address className="space-y-5 not-italic">
              <p className="flex gap-3"><Icon name="pin" size={20} className="mt-1 shrink-0 text-accent-ink" /><span>{formatAddress(site.address)}</span></p>
              <p className="flex gap-3"><Icon name="phone" size={20} className="mt-1 shrink-0 text-accent-ink" /><a href={telHref(site.phone)} className="hover:text-accent-ink">{site.phone}</a></p>
              <p className="flex gap-3"><Icon name="mail" size={20} className="mt-1 shrink-0 text-accent-ink" /><a href={`mailto:${site.email}`} className="hover:text-accent-ink">{site.email}</a></p>
              <div className="flex gap-3"><Icon name="clock" size={20} className="mt-1 shrink-0 text-accent-ink" /><ul>{site.officeHours.map((h) => <li key={h.days}>{h.days}: {h.hours}</li>)}</ul></div>
            </address>
            <div className="rounded-md bg-sand p-5">
              <p className="font-semibold text-ink">Need prayer?</p>
              <p className="mt-1 text-stone">Submit a confidential request to our prayer team{site.prayerLine ? <>, or call our evening prayer line at <a href={telHref(site.prayerLine)} className="font-semibold text-ink">{site.prayerLine}</a></> : null}.</p>
              <Link href="/prayer" className="mt-3 inline-flex items-center gap-1.5 font-semibold text-accent-ink hover:text-ink">Prayer requests <Icon name="arrow-right" size={16} /></Link>
            </div>
            <MapEmbed />
          </aside>
          <div>
            <div className="rounded-lg border border-line bg-white p-6 sm:p-10">
              <h2 className="mb-6 text-h3">{forms.contact.title}</h2>
              <Form def={forms.contact} privacyNote="We use your details only to respond to you." />
            </div>
            <div className="mt-12"><h2 className="mb-6 text-h2">Service times</h2><ServiceTimesList compact /></div>
          </div>
        </div>
      </section>
    </>
  );
}
