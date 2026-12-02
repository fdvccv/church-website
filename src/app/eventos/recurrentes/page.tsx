import Image from "next/image";
import { ContactBlock } from "@/components/sections/ContactBlock";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/States";
import { getPage, getRecurringEvents, getSite } from "@/lib/content";
import { describeRecurrence, formatDateShort, formatTimeRange, nextOccurrences, todayInZone } from "@/lib/dates";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 3600;
export const metadata = pageMetadata({ title: "Eventos recurrentes", description: "Grupos semanales y mensuales, reuniones de oración y convivios.", path: "/eventos/recurrentes" });

export default async function RecurringPage() {
  const p = getPage("recurring");
  const items = await getRecurringEvents();
  const today = todayInZone(getSite().timezone);
  return (
    <>
      <PageHeader title={p.title} intro={p.intro} crumbs={[{ label: "Eventos", href: "/eventos" }, { label: "Eventos recurrentes" }]} />
      <section className="section-pad">
        <div className="container-page">
          {items.length ? (
            <ul className="grid gap-6 md:grid-cols-2">
              {items.map((r) => {
                const next = nextOccurrences(r.recurrence, today, 3);
                return (
                  <li key={r.slug} id={r.slug} className="flex scroll-mt-28 flex-col overflow-hidden rounded-md border border-line bg-white sm:flex-row">
                    <div className="relative aspect-[16/9] shrink-0 sm:aspect-auto sm:w-48"><Image src={r.image} alt={r.imageAlt} fill sizes="(min-width:640px) 192px, 100vw" className="object-cover" /></div>
                    <div className="flex-1 p-6">
                      <p className="eyebrow text-[0.7rem]!">{r.ministry}</p>
                      <h2 className="mt-1 font-display text-[1.4rem] leading-snug">{r.title}</h2>
                      <p className="mt-2 text-[0.95rem] text-stone">{r.summary}</p>
                      <dl className="mt-4 space-y-1.5 text-[0.95rem]">
                        <div className="flex gap-2"><dt><Icon name="calendar" size={16} className="mt-1 text-accent-ink" /><span className="sr-only">Frecuencia</span></dt><dd className="font-semibold">{describeRecurrence(r.recurrence)}</dd></div>
                        <div className="flex gap-2"><dt><Icon name="clock" size={16} className="mt-1 text-accent-ink" /><span className="sr-only">Hora</span></dt><dd>{formatTimeRange(r.startTime, r.endTime)}</dd></div>
                        <div className="flex gap-2"><dt><Icon name="pin" size={16} className="mt-1 text-accent-ink" /><span className="sr-only">Lugar</span></dt><dd>{r.location}</dd></div>
                      </dl>
                      {next.length ? <p className="mt-4 text-sm text-stone"><span className="font-semibold text-ink">Próximas fechas: </span>{next.map(formatDateShort).join(" · ")}</p> : null}
                      {r.seasonNote ? <p className="mt-2 text-sm text-stone italic">{r.seasonNote}</p> : null}
                      {r.contact ? <div className="mt-4"><ContactBlock contact={r.contact} /></div> : null}
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : <EmptyState title="No hay eventos recurrentes" />}
        </div>
      </section>
    </>
  );
}
