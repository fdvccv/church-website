import Image from "next/image";
import Link from "next/link";
import type { ChurchEvent } from "@/lib/schemas";
import { dateBadge, formatDateRange, formatTimeRange } from "@/lib/dates";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/utils";

export function EventCard({ event, layout = "vertical", headingLevel = "h3" }: { event: ChurchEvent; layout?: "vertical" | "horizontal"; headingLevel?: "h2" | "h3" }) {
  const H = headingLevel;
  const badge = dateBadge(event.startDate);
  const horizontal = layout === "horizontal";
  return (
    <article className={cn("group relative flex overflow-hidden rounded-md border border-line bg-white transition-shadow duration-300 hover:shadow-sm", horizontal ? "flex-col sm:flex-row" : "flex-col")}>
      <div className={cn("relative shrink-0 overflow-hidden bg-sand-deep", horizontal ? "aspect-[16/10] sm:aspect-auto sm:w-64" : "aspect-[16/10]")}>
        <Image src={event.image} alt={event.imageAlt} fill sizes={horizontal ? "(min-width:640px) 256px, 100vw" : "(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"} className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
        <div className="absolute top-3 left-3 flex flex-col items-center rounded-sm bg-paper px-3 py-1.5 text-center leading-none shadow-sm" aria-hidden="true">
          <span className="text-[0.68rem] font-bold tracking-[0.12em] text-accent-ink">{badge.month}</span>
          <span className="tabular mt-0.5 font-display text-2xl text-ink">{badge.day}</span>
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5 md:p-6">
        <p className="eyebrow text-[0.7rem]!">{event.category}</p>
        <H className="mt-1.5 font-display text-[1.4rem] leading-snug text-ink">
          <Link href={`/events/${event.slug}`} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none group-focus-within:underline underline-offset-4">
            {event.title}
          </Link>
        </H>
        <dl className="mt-3 space-y-1.5 text-[0.95rem] text-stone">
          <div className="flex items-start gap-2"><dt><Icon name="calendar" size={16} className="mt-1" /><span className="sr-only">Date</span></dt><dd>{formatDateRange(event.startDate, event.endDate)}</dd></div>
          {event.startTime ? <div className="flex items-start gap-2"><dt><Icon name="clock" size={16} className="mt-1" /><span className="sr-only">Time</span></dt><dd>{formatTimeRange(event.startTime, event.endTime)}</dd></div> : null}
          <div className="flex items-start gap-2"><dt><Icon name="pin" size={16} className="mt-1" /><span className="sr-only">Location</span></dt><dd>{event.location}</dd></div>
        </dl>
        <p className="mt-3 text-[0.95rem] text-stone">{event.summary}</p>
        <span className="mt-auto inline-flex items-center gap-1.5 pt-4 font-semibold text-accent-ink group-hover:text-ink" aria-hidden="true">
          {event.registration.type !== "none" ? event.registration.label : "Event details"} <Icon name="arrow-right" size={17} />
        </span>
      </div>
    </article>
  );
}
