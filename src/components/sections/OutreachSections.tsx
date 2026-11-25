import Image from "next/image";
import type { Outreach } from "@/lib/schemas";
import { formatDateShort } from "@/lib/dates";
import { Icon } from "@/components/ui/Icon";
import { Prose } from "@/components/ui/Prose";
import { EmptyState } from "@/components/ui/States";
import { ContactBlock } from "./ContactBlock";

/** Alternating image/text sections for outreach, missions and community items. */
export function OutreachSections({ items, today }: { items: Outreach[]; today: string }) {
  if (!items.length) return <EmptyState title="Nothing listed yet">Check back soon, or contact the church office to learn more.</EmptyState>;
  return (
    <div className="space-y-20 md:space-y-28">
      {items.map((o, i) => {
        const upcoming = o.dates.filter((d) => d >= today);
        return (
          <section key={o.slug} id={o.slug} aria-labelledby={`${o.slug}-title`} className="grid scroll-mt-28 items-start gap-10 lg:grid-cols-2 lg:gap-16">
            <div className={`relative aspect-[4/3] overflow-hidden rounded-md bg-sand-deep ${i % 2 ? "lg:order-2" : ""}`}>
              <Image src={o.image} alt={o.imageAlt} fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
            </div>
            <div>
              {o.region ? <p className="eyebrow mb-2 flex items-center gap-1.5"><Icon name="globe" size={14} />{o.region}</p> : null}
              <h2 id={`${o.slug}-title`} className="text-h2">{o.title}</h2>
              <p className="mt-4 text-lead text-stone">{o.summary}</p>
              <Prose markdown={o.body} className="mt-5" />
              {o.meetingPlace ? <p className="mt-5 flex items-start gap-2 text-ink"><Icon name="pin" size={18} className="mt-1 shrink-0 text-accent-ink" /><span><span className="font-semibold">When &amp; where: </span>{o.meetingPlace}</span></p> : null}
              {upcoming.length ? (
                <div className="mt-5">
                  <h3 className="font-sans text-sm font-semibold tracking-[0.12em] text-stone uppercase">Upcoming dates</h3>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {upcoming.map((d) => <li key={d}><time dateTime={d} className="tabular inline-block rounded-sm border border-line bg-white px-3 py-1.5 text-sm font-medium">{formatDateShort(d)}</time></li>)}
                  </ul>
                </div>
              ) : null}
              {o.howToHelp.length ? (
                <div className="mt-6">
                  <h3 className="font-sans text-sm font-semibold tracking-[0.12em] text-stone uppercase">How you can help</h3>
                  <ul className="mt-2 space-y-1.5">
                    {o.howToHelp.map((h) => <li key={h} className="flex items-start gap-2"><Icon name="check" size={18} className="mt-1 shrink-0 text-olive" />{h}</li>)}
                  </ul>
                </div>
              ) : null}
              {o.contact ? <div className="mt-6 max-w-sm"><ContactBlock contact={o.contact} /></div> : null}
            </div>
          </section>
        );
      })}
    </div>
  );
}
