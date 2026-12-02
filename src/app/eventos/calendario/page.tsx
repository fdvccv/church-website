import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { getAllEvents, getPage, getRecurringEvents, getSite } from "@/lib/content";
import { WEEKDAYS, dayName, formatDateLong, formatMonth, formatTime, monthGrid, occursOn, shiftMonth, todayInZone } from "@/lib/dates";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";

const validMonth = (m?: string) => (m && /^\d{4}-(0[1-9]|1[0-2])$/.test(m) ? m : undefined);

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ month?: string }> }): Promise<Metadata> {
  const month = validMonth((await searchParams).month);
  // Month variants share one canonical URL; the title names the month so it stays unique.
  return pageMetadata({ title: month ? `Calendario de eventos: ${formatMonth(month)}` : "Calendario de eventos", description: "Calendario mes por mes de los eventos y reuniones recurrentes de la iglesia.", path: "/eventos/calendario" });
}

type Entry = { title: string; href: string; time?: string; recurring: boolean };

export default async function CalendarPage({ searchParams }: { searchParams: Promise<{ month?: string }> }) {
  const p = getPage("calendar");
  const today = todayInZone(getSite().timezone);
  const requested = (await searchParams).month;
  const month = validMonth(requested) ?? today.slice(0, 7);
  const [events, recurring] = await Promise.all([getAllEvents(), getRecurringEvents()]);
  const weeks = monthGrid(month);

  const entriesFor = (iso: string): Entry[] => {
    const out: Entry[] = [];
    for (const e of events) if (iso >= e.startDate && iso <= (e.endDate ?? e.startDate)) out.push({ title: e.title, href: `/eventos/${e.slug}`, time: e.startTime, recurring: false });
    for (const r of recurring) if (occursOn(r.recurrence, iso)) out.push({ title: r.title, href: `/eventos/recurrentes#${r.slug}`, time: r.startTime, recurring: true });
    return out.sort((a, b) => (a.time ?? "").localeCompare(b.time ?? ""));
  };

  const days = weeks.flat().filter((d) => d.inMonth).map((d) => ({ ...d, entries: entriesFor(d.iso) }));

  return (
    <>
      <PageHeader title={p.title} intro={p.intro} crumbs={[{ label: "Eventos", href: "/eventos" }, { label: "Calendario" }]} />
      <section className="section-pad pt-10!">
        <div className="container-page">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-h2" aria-live="polite">{formatMonth(month)}</h2>
            <nav aria-label="Cambiar de mes" className="flex items-center gap-2">
              <Link href={`/eventos/calendario?month=${shiftMonth(month, -1)}`} className="grid h-11 w-11 place-items-center rounded-sm border border-line bg-white hover:border-ink" rel="nofollow"><Icon name="chevron-left" /><span className="sr-only">Mes anterior</span></Link>
              <Link href="/eventos/calendario" className="inline-flex h-11 items-center rounded-sm border border-line bg-white px-4 text-sm font-semibold hover:border-ink">Hoy</Link>
              <Link href={`/eventos/calendario?month=${shiftMonth(month, 1)}`} className="grid h-11 w-11 place-items-center rounded-sm border border-line bg-white hover:border-ink" rel="nofollow"><Icon name="chevron-right" /><span className="sr-only">Mes siguiente</span></Link>
            </nav>
          </div>
          <div className="mb-4 flex gap-5 text-sm text-stone">
            <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-sm bg-accent" aria-hidden="true" />Evento especial</span>
            <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-sm bg-mist" aria-hidden="true" />Recurrente</span>
          </div>

          {/* Grid view (tablet and up) */}
          <table className="hidden w-full table-fixed border-collapse md:table">
            <caption className="sr-only">Eventos de {formatMonth(month)}</caption>
            <thead>
              <tr>{WEEKDAYS.map((d) => <th key={d} scope="col" className="pb-2 text-left text-xs font-semibold tracking-[0.1em] text-stone uppercase"><abbr title={dayName(d)} className="no-underline">{dayName(d).slice(0, 3)}</abbr></th>)}</tr>
            </thead>
            <tbody>
              {weeks.map((w, i) => (
                <tr key={i}>
                  {w.map((d) => {
                    const entries = entriesFor(d.iso);
                    return (
                      <td key={d.iso} className={cn("h-32 border border-line p-1.5 align-top", d.inMonth ? "bg-white" : "bg-sand/60 text-stone", d.iso === today && "outline-2 -outline-offset-2 outline-accent")}>
                        <span className={cn("tabular mb-1 inline-block px-1 text-sm", d.iso === today && "rounded-sm bg-ink font-semibold text-paper")}>{Number(d.iso.slice(8))}</span>
                        <ul className="space-y-1">
                          {entries.slice(0, 3).map((e) => (
                            <li key={e.href + e.title}>
                              <Link href={e.href} className={cn("block truncate rounded-sm px-1.5 py-0.5 text-xs font-medium", e.recurring ? "bg-mist/50 text-ink hover:bg-mist" : "bg-accent-soft text-ink hover:bg-accent/40")} title={e.title}>
                                {e.time ? <span className="tabular">{formatTime(e.time).replace(":00", "")} </span> : null}{e.title}
                              </Link>
                            </li>
                          ))}
                          {entries.length > 3 ? <li className="px-1.5 text-xs text-stone">+{entries.length - 3} más</li> : null}
                        </ul>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>

          {/* Agenda view (mobile) */}
          <ol className="divide-y divide-line border-y border-line md:hidden">
            {days.filter((d) => d.entries.length).map((d) => (
              <li key={d.iso} className="py-4">
                <h3 className={cn("font-sans text-sm font-semibold", d.iso === today ? "text-accent-ink" : "text-ink")}>{formatDateLong(d.iso).replace(/^./, (c) => c.toUpperCase())}{d.iso === today ? " (hoy)" : ""}</h3>
                <ul className="mt-2 space-y-2">
                  {d.entries.map((e) => (
                    <li key={e.href + e.title}>
                      <Link href={e.href} className="flex gap-3 rounded-sm py-1">
                        <span className={cn("mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full", e.recurring ? "bg-mist" : "bg-accent")} aria-hidden="true" />
                        <span><span className="tabular text-sm text-stone">{e.time ? formatTime(e.time) : "Todo el día"}</span> <span className="font-medium text-ink underline-offset-4 hover:underline">{e.title}</span></span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
