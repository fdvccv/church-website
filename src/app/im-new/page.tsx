import Image from "next/image";
import Link from "next/link";
import { Form } from "@/components/forms/Form";
import { MapEmbed } from "@/components/sections/MapEmbed";
import { DirectionsButton, ServiceTimesList } from "@/components/sections/ServiceTimes";
import { ButtonLink } from "@/components/ui/Button";
import { Faq } from "@/components/ui/Faq";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { getHome, getPage, getVisitFaq } from "@/lib/content";
import { forms } from "@/lib/forms/definitions";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Plan Your Visit", description: "Service times, what to expect, kids ministry, parking and directions for your first visit.", path: "/im-new" });

const whereToGo = [
  { title: "Adults", text: "Sunday and Wednesday services meet in the Sanctuary, the largest building facing the main lot. Greeters at every door can point the way.", href: "/ministries", cta: "Adult ministries", image: "/images/sanctuary.jpg" },
  { title: "Kids", text: "Infants through 6th grade check in at the Kids Welcome desk in the Kids Building before the service. Allow ten extra minutes on your first visit.", href: "/ministries/kids", cta: "Kids Ministry", image: "/images/kids.jpg" },
  { title: "Students", text: "Junior High meets Wednesday nights and High School meets Sunday nights in the Student Center, Rooms 201–204.", href: "/ministries/high-school", cta: "Student ministries", image: "/images/high-school.jpg" },
  { title: "Español", text: "Our Spanish-language congregation gathers Sundays at 11:00 am in the Chapel with worship and Bible teaching.", href: "/ministries/spanish", cta: "Ministerio en Español", image: "/images/spanish.jpg" },
];

export default function ImNewPage() {
  const p = getPage("im-new");
  const home = getHome();
  return (
    <>
      <PageHeader eyebrow="I'm New" title={p.title} intro={p.intro} crumbs={[{ label: "About", href: "/about" }, { label: "I'm New" }]} image="/images/welcome.jpg">
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="#plan" variant="accent" icon="arrow-right">Let us know you&apos;re coming</ButtonLink>
          <DirectionsButton variant="inverse-outline" />
        </div>
      </PageHeader>

      <section id="service-times" aria-labelledby="times" className="section-pad scroll-mt-24">
        <div className="container-page grid gap-12 lg:grid-cols-[1fr_2fr]">
          <div>
            <h2 id="times" className="text-h2">When we meet</h2>
            <p className="mt-4 text-stone">Plan to arrive 15 minutes early to park, grab coffee, and check in your kids.</p>
          </div>
          <ServiceTimesList />
        </div>
      </section>

      <section aria-labelledby="expect" className="bg-sand section-pad">
        <div className="container-page">
          <h2 id="expect" className="text-h2">What to expect</h2>
          <ol className="mt-10 grid gap-8 md:grid-cols-3">
            {home.welcome.expectations.map((x, i) => (
              <li key={x.title} className="rounded-md bg-paper p-7">
                <span className="tabular font-display text-4xl text-accent-ink" aria-hidden="true">0{i + 1}</span>
                <h3 className="mt-3 text-h3">{x.title}</h3>
                <p className="mt-2 text-stone">{x.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="where" className="section-pad">
        <div className="container-page">
          <h2 id="where" className="text-h2">Where to go</h2>
          <div className="mt-10 grid gap-8 md:grid-cols-2">
            {whereToGo.map((w) => (
              <article key={w.title} className="grid gap-5 sm:grid-cols-[10rem_1fr]">
                <div className="relative aspect-square overflow-hidden rounded-md"><Image src={w.image} alt="" fill sizes="160px" className="object-cover" /></div>
                <div>
                  <h3 className="text-h3">{w.title}</h3>
                  <p className="mt-2 text-stone">{w.text}</p>
                  <Link href={w.href} className="mt-3 inline-flex items-center gap-1.5 font-semibold text-accent-ink hover:text-ink">{w.cta} <Icon name="arrow-right" size={16} /></Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="directions" className="bg-sand section-pad">
        <div className="container-page grid gap-12 lg:grid-cols-2">
          <div>
            <h2 id="directions" className="text-h2">Getting here</h2>
            <p className="mt-4 mb-8 text-stone">Free parking is available on site, with guest and accessible spaces near the Sanctuary.</p>
            <Faq items={getVisitFaq()} />
          </div>
          <MapEmbed />
        </div>
      </section>

      <section id="plan" aria-labelledby="plan-title" className="section-pad scroll-mt-24">
        <div className="container-page grid gap-12 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <h2 id="plan-title" className="text-h2">Plan your visit</h2>
            <p className="mt-4 text-lead text-stone">Tell us you&apos;re coming and we&apos;ll be ready to welcome you, with a reserved parking spot, help with kids&apos; check-in, and someone to answer questions.</p>
          </div>
          <div className="rounded-lg border border-line bg-white p-6 sm:p-10">
            <Form def={forms.visit} privacyNote="We'll only use this to welcome you. See our privacy policy." />
          </div>
        </div>
      </section>
    </>
  );
}
