import Link from "next/link";
import { footerNav } from "@/config/navigation";
import { getServices, getSite } from "@/lib/content";
import { dayName, formatTime } from "@/lib/dates";
import { formatAddress, mapsDirectionsUrl, telHref } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/Button";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Logo } from "./Logo";

const socialLabel: Record<string, string> = { facebook: "Facebook", instagram: "Instagram", youtube: "YouTube", spotify: "Spotify", podcast: "Podcast", x: "X", tiktok: "TikTok" };

export function Footer() {
  const site = getSite();
  const services = getServices();
  const year = new Date().getFullYear();
  return (
    <footer className="bg-ink text-paper/80">
      {/* Serve CTA band */}
      <div className="border-b border-paper/10">
        <div className="container-page flex flex-col items-start justify-between gap-6 py-10 md:flex-row md:items-center">
          <div>
            <p className="font-display text-h3 text-paper">¿Listo para empezar a servir?</p>
            <p className="mt-1 text-paper/70">Hay un lugar para tus dones en uno de nuestros equipos.</p>
          </div>
          <ButtonLink href="/servir" variant="accent" icon="arrow-right">Involúcrate</ButtonLink>
        </div>
      </div>

      <div className="container-page grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Logo name={site.name} invert size="lg" />
          <p className="mt-5 max-w-sm leading-relaxed">{site.description}</p>
          <ul className="mt-6 flex gap-2" aria-label="Redes sociales">
            {site.social.map((s) => (
              <li key={s.network}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="grid h-11 w-11 place-items-center rounded-sm border border-paper/20 text-paper/85 transition-colors hover:border-accent hover:text-accent">
                  <Icon name={s.network as IconName} size={19} />
                  <span className="sr-only">{`${socialLabel[s.network]} (se abre en una pestaña nueva)`}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-4">
          <h2 className="font-sans text-sm font-semibold tracking-[0.14em] text-paper uppercase">Horarios</h2>
          <ul className="mt-4 space-y-3">
            {services.map((s) => (
              <li key={s.id} className="flex justify-between gap-4 border-b border-paper/10 pb-3">
                <span>
                  <span className="block text-paper">{s.name}</span>
                  <span className="text-sm">{s.location}{s.language !== "Español" ? ` · ${s.language}` : ""}{s.asl ? " · ASL" : ""}</span>
                </span>
                <span className="tabular shrink-0 text-paper">{dayName(s.day).slice(0, 3)} {formatTime(s.time)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm">Ministerio de niños disponible en todos los servicios.</p>
        </div>

        <div className="lg:col-span-4">
          <h2 className="font-sans text-sm font-semibold tracking-[0.14em] text-paper uppercase">Visítanos y contacto</h2>
          <address className="mt-4 space-y-3 not-italic">
            <p className="flex gap-3"><Icon name="pin" size={19} className="mt-1 shrink-0 text-accent" />
              <span>{formatAddress(site.address)}<br />
                <a href={mapsDirectionsUrl(site.mapsQuery)} target="_blank" rel="noopener noreferrer" className="text-accent underline-offset-4 hover:underline">Cómo llegar<span className="sr-only"> (abre Google Maps en una pestaña nueva)</span></a>
              </span>
            </p>
            <p className="flex gap-3"><Icon name="phone" size={19} className="mt-1 shrink-0 text-accent" /><a href={telHref(site.phone)} className="hover:text-paper">{site.phone}</a></p>
            {site.prayerLine ? <p className="flex gap-3"><Icon name="heart" size={19} className="mt-1 shrink-0 text-accent" /><span>Línea de oración nocturna: <a href={telHref(site.prayerLine)} className="hover:text-paper">{site.prayerLine}</a></span></p> : null}
            <p className="flex gap-3"><Icon name="mail" size={19} className="mt-1 shrink-0 text-accent" /><a href={`mailto:${site.email}`} className="hover:text-paper">{site.email}</a></p>
            <div className="flex gap-3"><Icon name="clock" size={19} className="mt-1 shrink-0 text-accent" />
              <ul>{site.officeHours.map((h) => <li key={h.days}>{h.days}: {h.hours}</li>)}</ul>
            </div>
          </address>
        </div>
      </div>

      <div className="border-t border-paper/10">
        <nav aria-label="Pie de página" className="container-page grid grid-cols-2 gap-8 py-12 sm:grid-cols-3">
          {footerNav.map((col) => (
            <div key={col.heading}>
              <h2 className="font-sans text-sm font-semibold tracking-[0.14em] text-paper uppercase">{col.heading}</h2>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.href}><Link href={l.href} className="hover:text-paper hover:underline underline-offset-4">{l.label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <div className="border-t border-paper/10">
        <div className="container-page flex flex-col gap-3 py-6 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} {site.name}. Todos los derechos reservados.</p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            <li><Link href="/privacidad" className="hover:text-paper">Política de privacidad</Link></li>
            <li><Link href="/terminos" className="hover:text-paper">Términos de uso</Link></li>
            <li><Link href="/accesibilidad" className="hover:text-paper">Accesibilidad</Link></li>
            <li><Link href="/admin" prefetch={false} className="hover:text-paper">Acceso para el equipo</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
