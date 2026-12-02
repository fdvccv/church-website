import { getServices, getSite } from "@/lib/content";
import { dayName, formatTimeRange } from "@/lib/dates";
import { mapsDirectionsUrl } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

/** Service schedule list, used on the homepage, I'm New, Contact and Live pages. */
export function ServiceTimesList({ compact = false }: { compact?: boolean }) {
  const services = getServices();
  return (
    <ul className="divide-y divide-line border-y border-line">
      {services.map((s) => (
        <li key={s.id} className={compact ? "py-4" : "grid gap-3 py-6 sm:grid-cols-[9rem_1fr] md:grid-cols-[11rem_1fr_auto] md:items-center"}>
          <div>
            <p className="eyebrow text-[0.72rem]!">{dayName(s.day)}</p>
            <p className="tabular mt-1 font-display text-2xl text-ink">{formatTimeRange(s.time, s.endTime).split(" – ")[0]}</p>
          </div>
          <div className={compact ? "mt-1" : ""}>
            <p className="font-semibold text-ink">{s.name}</p>
            <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.95rem] text-stone">
              <span className="inline-flex items-center gap-1.5"><Icon name="pin" size={16} />{s.location}</span>
              <span className="inline-flex items-center gap-1.5"><Icon name="globe" size={16} />{s.language}</span>
              <span className="inline-flex items-center gap-1.5"><Icon name="clock" size={16} />{formatTimeRange(s.time, s.endTime)}</span>
            </p>
            {s.notes ? <p className="mt-1.5 text-[0.95rem] text-stone">{s.notes}</p> : null}
          </div>
          {!compact ? (
            <ul className="flex flex-wrap gap-2 md:justify-end" aria-label="Disponible en este servicio">
              {s.kids ? <li className="rounded-sm border border-line bg-white px-2.5 py-1 text-xs font-semibold text-ink">Ministerio de niños</li> : null}
              {s.asl ? <li className="rounded-sm border border-line bg-white px-2.5 py-1 text-xs font-semibold text-ink">ASL</li> : null}
              {s.streamed ? <li className="rounded-sm border border-line bg-white px-2.5 py-1 text-xs font-semibold text-ink">Transmisión en vivo</li> : null}
            </ul>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

export function DirectionsButton({ variant = "secondary" as const }: { variant?: "secondary" | "primary" | "inverse-outline" }) {
  const site = getSite();
  return <ButtonLink href={mapsDirectionsUrl(site.mapsQuery)} variant={variant} icon="arrow-up-right">Cómo llegar</ButtonLink>;
}
