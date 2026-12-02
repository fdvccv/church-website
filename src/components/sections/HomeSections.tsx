import Image from "next/image";
import Link from "next/link";
import { EventCard } from "@/components/cards/EventCard";
import { MinistryCard } from "@/components/cards/MinistryCard";
import { TeachingCard, type TeachingCardData } from "@/components/cards/TeachingCard";
import { Form } from "@/components/forms/Form";
import { ArrowLink, ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { EmptyState } from "@/components/ui/States";
import { forms } from "@/lib/forms/definitions";
import type { ChurchEvent, Home, Ministry, Outreach, ServingOpportunity, Site } from "@/lib/schemas";
import { formatDateShort } from "@/lib/dates";
import { mapsDirectionsUrl } from "@/lib/utils";
import { DirectionsButton, ServiceTimesList } from "./ServiceTimes";

export function Hero({ hero, nextService }: { hero: Home["hero"]; nextService: string }) {
  return (
    <section aria-labelledby="hero-title" className="relative isolate flex min-h-[min(88svh,52rem)] items-end overflow-hidden bg-ink text-paper">
      <Image src={hero.image} alt={hero.imageAlt} fill priority sizes="100vw" className="-z-20 object-cover object-[50%_35%]" />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgb(20_19_61/0.92)_0%,rgb(20_19_61/0.55)_45%,rgb(20_19_61/0.25)_100%)] md:bg-[linear-gradient(100deg,rgb(20_19_61/0.9)_0%,rgb(20_19_61/0.6)_45%,rgb(20_19_61/0.1)_80%)]" aria-hidden="true" />
      <div className="container-page pt-28 pb-14 md:pb-20">
        <p className="eyebrow mb-5 text-accent!">{hero.eyebrow}</p>
        <h1 id="hero-title" className="max-w-[15ch] text-display">{hero.title}</h1>
        <p className="mt-6 max-w-xl text-lead text-paper/85">{hero.text}</p>
        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href={hero.primaryCta.href} variant="accent" size="lg" icon="arrow-right">{hero.primaryCta.label}</ButtonLink>
          <ButtonLink href={hero.secondaryCta.href} variant="inverse-outline" size="lg" icon="play">{hero.secondaryCta.label}</ButtonLink>
        </div>
        <p className="mt-10 border-t border-paper/20 pt-5 text-sm text-paper/75">
          <Icon name="calendar" size={16} className="mr-2 inline-block align-[-3px] text-accent" />Próxima reunión: <span className="font-semibold text-paper">{nextService}</span>
        </p>
      </div>
    </section>
  );
}

export function Welcome({ welcome, site }: { welcome: Home["welcome"]; site: Site }) {
  return (
    <section aria-labelledby="welcome-title" className="section-pad">
      <div className="container-page grid gap-14 lg:grid-cols-[1.05fr_1fr] lg:gap-20">
        <div>
          <p className="eyebrow mb-3">Soy nuevo</p>
          <h2 id="welcome-title" className="text-h2">{welcome.title}</h2>
          <p className="mt-5 text-lead text-stone">{welcome.text}</p>
          <ol className="mt-10 space-y-7">
            {welcome.expectations.map((x, i) => (
              <li key={x.title} className="grid grid-cols-[2.75rem_1fr] gap-4">
                <span className="tabular grid h-11 w-11 place-items-center rounded-full border border-accent/60 font-display text-lg text-accent-ink" aria-hidden="true">{i + 1}</span>
                <div>
                  <h3 className="font-sans text-lg font-semibold text-ink">{x.title}</h3>
                  <p className="mt-1 text-stone">{x.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-10 flex gap-4 rounded-md bg-sand p-5">
            <Icon name="users" size={24} className="mt-0.5 shrink-0 text-accent-ink" />
            <p className="text-ink"><span className="font-semibold">Para los niños: </span>{welcome.kidsNote} <Link href="/ministerios/ninos" className="font-semibold text-accent-ink underline underline-offset-4 hover:text-ink">Ministerio de niños</Link></p>
          </div>
          <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3">
            <ArrowLink href="/soy-nuevo">Todo lo que necesitas saber antes de visitarnos</ArrowLink>
            <a href={mapsDirectionsUrl(site.mapsQuery)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-semibold text-accent-ink hover:text-ink">
              Cómo llegar <Icon name="arrow-up-right" size={17} /><span className="sr-only"> (abre Google Maps en una pestaña nueva)</span>
            </a>
          </div>
        </div>
        <div className="rounded-lg border border-line bg-white p-6 shadow-sm sm:p-8 lg:p-10">
          <h3 className="text-h3">Avísanos que vienes</h3>
          <p className="mt-2 mb-7 text-stone">Te apartaremos un lugar, tendremos listo el registro de tus hijos y te recibiremos en el Centro de Bienvenida.</p>
          <Form def={forms.visit} privacyNote="Solo usaremos estos datos para recibirte. Sin listas de correo." />
        </div>
      </div>
    </section>
  );
}

export function ServiceTimesSection() {
  return (
    <section aria-labelledby="times-title" className="section-pad bg-sand">
      <div className="container-page grid gap-12 lg:grid-cols-[1fr_2fr]">
        <div>
          <p className="eyebrow mb-3">Congrégate con nosotros</p>
          <h2 id="times-title" className="text-h2">Horarios de servicio</h2>
          <p className="mt-4 text-lead text-stone">Cada servicio incluye alabanza y enseñanza bíblica, con ministerio de niños desde bebés hasta sexto grado.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <DirectionsButton variant="primary" />
            <ButtonLink href="/medios/en-vivo" variant="secondary" icon="radio">Ver en línea</ButtonLink>
          </div>
        </div>
        <ServiceTimesList />
      </div>
    </section>
  );
}

export function LatestTeaching({ teachings }: { teachings: TeachingCardData[] }) {
  const [latest, ...rest] = teachings;
  return (
    <section aria-labelledby="teaching-title" className="section-pad bg-ink text-paper">
      <div className="container-page">
        <SectionHeading invert id="teaching-title" eyebrow="Enseñanza bíblica" title="Última enseñanza" text="Enseñamos la Biblia versículo por versículo. Ponte al día con los mensajes recientes o explora toda la biblioteca."
          action={<ButtonLink href="/medios/ensenanzas" variant="inverse-outline" icon="arrow-right">Biblioteca de enseñanzas</ButtonLink>} />
        {!latest ? (
          <EmptyState title="Aún no hay enseñanzas">Las nuevas enseñanzas aparecerán aquí en cuanto se publiquen.</EmptyState>
        ) : (
          <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr]">
            <Link href={`/medios/ensenanzas/${latest.slug}`} className="group block">
              <div className="relative aspect-video overflow-hidden rounded-md">
                <Image src={latest.thumbnail} alt="" fill sizes="(min-width:1024px) 60vw, 100vw" className="object-cover opacity-75 transition duration-500 group-hover:scale-[1.02]" />
                <span className="absolute inset-0 grid place-items-center" aria-hidden="true">
                  <span className="grid h-20 w-20 place-items-center rounded-full bg-paper text-ink shadow-lg transition-transform group-hover:scale-110"><Icon name="play" size={28} className="translate-x-0.5" /></span>
                </span>
              </div>
              <p className="mt-5 text-sm font-semibold text-accent">{latest.seriesTitle} · {latest.scripture.reference}</p>
              <h3 className="mt-2 text-h2 group-hover:underline group-hover:underline-offset-8 group-hover:decoration-1">{latest.title}</h3>
              <p className="mt-2 text-paper/70">{latest.speakerName} · <time dateTime={latest.date}>{formatDateShort(latest.date)}</time>{latest.durationMinutes ? ` · ${latest.durationMinutes} min` : ""}</p>
              <p className="mt-4 max-w-2xl text-paper/80">{latest.summary}</p>
            </Link>
            <div>
              <h3 className="eyebrow mb-4 text-accent!">Más enseñanzas recientes</h3>
              <ul className="divide-y divide-paper/15 border-y border-paper/15">
                {rest.slice(0, 4).map((t) => (
                  <li key={t.slug}>
                    <Link href={`/medios/ensenanzas/${t.slug}`} className="group grid grid-cols-[6.5rem_1fr] items-center gap-4 py-4">
                      <span className="relative aspect-video overflow-hidden rounded-sm">
                        <Image src={t.thumbnail} alt="" fill sizes="104px" className="object-cover opacity-80" />
                      </span>
                      <span>
                        <span className="block text-xs font-semibold text-accent">{t.scripture.reference}</span>
                        <span className="block font-display text-lg leading-snug group-hover:underline underline-offset-4">{t.title}</span>
                        <span className="block text-sm text-paper/65">{t.speakerName} · {formatDateShort(t.date)}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export function Ministries({ ministries }: { ministries: Ministry[] }) {
  return (
    <section aria-labelledby="ministries-title" className="section-pad">
      <div className="container-page">
        <SectionHeading id="ministries-title" eyebrow="Ministerios" title="Un lugar para cada edad y etapa" text="Desde la guardería hasta los adultos mayores, hay una comunidad donde puedes crecer, pertenecer y servir."
          action={<ButtonLink href="/ministerios" variant="secondary" icon="arrow-right">Todos los ministerios</ButtonLink>} />
        <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {ministries.map((m) => <MinistryCard key={m.slug} ministry={m} />)}
        </div>
      </div>
    </section>
  );
}

export function UpcomingEvents({ events }: { events: ChurchEvent[] }) {
  return (
    <section aria-labelledby="events-title" className="section-pad bg-sand">
      <div className="container-page">
        <SectionHeading id="events-title" eyebrow="Lo que viene" title="Próximos eventos"
          action={<div className="flex flex-wrap gap-3"><ButtonLink href="/eventos/calendario" variant="secondary" icon="calendar">Calendario</ButtonLink><ButtonLink href="/eventos" variant="primary" icon="arrow-right">Todos los eventos</ButtonLink></div>} />
        {events.length ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {events.map((e) => <EventCard key={e.slug} event={e} />)}
          </div>
        ) : (
          <EmptyState title="No hay eventos próximos por ahora" action={<ButtonLink href="/eventos/recurrentes" variant="secondary">Ver reuniones semanales</ButtonLink>}>
            Vuelve pronto o explora nuestras reuniones semanales y mensuales.
          </EmptyState>
        )}
      </div>
    </section>
  );
}

export function Serving({ serving, items }: { serving: Home["serving"]; items: ServingOpportunity[] }) {
  return (
    <section aria-labelledby="serve-title" className="section-pad">
      <div className="container-page grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <p className="eyebrow mb-3">Servir</p>
          <h2 id="serve-title" className="text-h2">{serving.title}</h2>
          <p className="mt-5 text-lead text-stone">{serving.text}</p>
          <blockquote className="mt-8 border-l-2 border-accent pl-5 font-display text-xl text-navy italic">
            “Cada uno según el don que ha recibido, minístrelo a los otros.”
            <footer className="mt-2 font-sans text-sm text-stone not-italic">1 Pedro 4:10</footer>
          </blockquote>
          <div className="mt-9 flex flex-wrap gap-3">
            <ButtonLink href="/servir" variant="primary" icon="arrow-right">Encuentra dónde servir</ButtonLink>
            <ButtonLink href="/servir/solicitud" variant="secondary">Solicitud de ministerio</ButtonLink>
          </div>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2">
          {items.map((s) => (
            <li key={s.slug}>
              <Link href={`/servir/${s.slug}`} className="group flex h-full flex-col overflow-hidden rounded-md border border-line bg-white transition-shadow hover:shadow-sm">
                <span className="relative block aspect-[16/9] overflow-hidden">
                  <Image src={s.image} alt="" fill sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                </span>
                <span className="flex flex-1 flex-col p-5">
                  <span className="eyebrow text-[0.7rem]!">{s.area}</span>
                  <span className="mt-1 font-display text-xl text-ink group-hover:underline underline-offset-4">{s.name}</span>
                  <span className="mt-2 text-[0.95rem] text-stone">{s.summary}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Missions({ missions, local, compassion, international }: { missions: Home["missions"]; local: Outreach[]; compassion: Outreach[]; international: Outreach[] }) {
  const cols = [
    { title: "Alcance local", href: "/misiones/alcance-local", image: "/images/friends-sunset.jpg", items: local, text: "Alcance en vecindarios y universidades compartiendo la esperanza de Jesús." },
    { title: "Ministerio de compasión", href: "/misiones/compasion", image: "/images/volunteers-boxes.jpg", items: compassion, text: "Despensa de alimentos, visitas a residencias y comidas para familias necesitadas." },
    { title: "Misiones internacionales", href: "/misiones/internacional", image: "/images/international-kids.jpg", items: international, text: "Iglesias hermanas, capacitación de pastores y cuidado de misioneros." },
  ];
  return (
    <section aria-labelledby="missions-title" className="section-pad bg-navy text-paper">
      <div className="container-page">
        <SectionHeading invert id="missions-title" eyebrow="Misiones y alcance" title={missions.title} text={missions.text}
          action={<ButtonLink href="/misiones" variant="inverse" icon="arrow-right">Involúcrate</ButtonLink>} />
        <div className="grid gap-6 md:grid-cols-3">
          {cols.map((c) => (
            <article key={c.href} className="group flex flex-col overflow-hidden rounded-md bg-navy-soft">
              <div className="relative aspect-[16/10] overflow-hidden">
                <Image src={c.image} alt="" fill sizes="(min-width:768px) 33vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
              </div>
              <div className="flex flex-1 flex-col p-6">
                <h3 className="font-display text-h3"><Link href={c.href} className="hover:underline underline-offset-4">{c.title}</Link></h3>
                <p className="mt-2 text-paper/75">{c.text}</p>
                <ul className="mt-4 space-y-1.5 text-[0.95rem]">
                  {c.items.slice(0, 3).map((o) => (
                    <li key={o.slug} className="flex items-start gap-2 text-paper/90"><Icon name="check" size={16} className="mt-1 shrink-0 text-accent-light" />{o.title}</li>
                  ))}
                </ul>
                <Link href={c.href} className="mt-auto inline-flex items-center gap-1.5 pt-6 font-semibold text-accent-light hover:text-paper">
                  Formas de participar <Icon name="arrow-right" size={17} /><span className="sr-only">: {c.title}</span>
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Giving({ giving, site }: { giving: Home["giving"]; site: Site }) {
  return (
    <section aria-labelledby="give-title" className="section-pad">
      <div className="container-page">
        <div className="relative overflow-hidden rounded-lg bg-sand">
          <div className="grid lg:grid-cols-2">
            <div className="p-8 sm:p-12 lg:p-16">
              <p className="eyebrow mb-3">Ofrendar</p>
              <h2 id="give-title" className="text-h2">{giving.title}</h2>
              <p className="mt-5 text-lead text-stone">{giving.text}</p>
              <div className="mt-9 flex flex-wrap items-center gap-4">
                <ButtonLink href="/ofrendar" variant="primary" size="lg" icon="heart">Ofrendar</ButtonLink>
                <p className="text-sm text-stone">{site.givingUrl ? `Ofrenda segura a través de ${site.givingProviderName || "nuestro proveedor de ofrendas"}` : "En línea, en persona o por correo"}</p>
              </div>
            </div>
            <figure className="relative flex min-h-72 items-end overflow-hidden bg-ink p-8 text-paper sm:p-12">
              <Image src="/images/bible-study.jpg" alt="" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover opacity-40" />
              <blockquote className="relative">
                <p className="font-display text-2xl leading-snug italic sm:text-3xl">“{giving.verse}”</p>
                <figcaption className="mt-4 text-sm tracking-wide text-paper/75">{giving.verseRef}</figcaption>
              </blockquote>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
