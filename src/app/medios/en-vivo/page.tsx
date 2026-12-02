import { TeachingCard, toCardData } from "@/components/cards/TeachingCard";
import { ServiceTimesList } from "@/components/sections/ServiceTimes";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { getAllSeries, getPage, getServices, getSite, getSpeakers, getTeachings } from "@/lib/content";
import { getLiveStatus } from "@/lib/live";
import { nextService } from "@/lib/schedule";
import { pageMetadata } from "@/lib/seo";

// Live status changes minute to minute.
export const revalidate = 60;
export const metadata = pageMetadata({ title: "En vivo", description: "Mira nuestros servicios en vivo, consulta el horario de transmisión y ponte al día con las enseñanzas recientes.", path: "/medios/en-vivo" });

export default async function LivePage() {
  const p = getPage("live");
  const site = getSite();
  const services = getServices();
  const status = await getLiveStatus(site.live.youtubeChannelId, services, site.timezone);
  const next = nextService(services, site.timezone, new Date(), (s) => s.streamed);
  const [teachings, speakers, series] = await Promise.all([getTeachings(), getSpeakers(), getAllSeries()]);
  const recent = teachings.slice(0, 3).map((t) => toCardData(t, speakers, series));
  const channelUrl = site.live.youtubeChannelUrl || (site.live.youtubeChannelId ? `https://www.youtube.com/channel/${site.live.youtubeChannelId}/live` : "");

  return (
    <>
      <PageHeader title={p.title} intro={p.intro} crumbs={[{ label: "Medios", href: "/medios" }, { label: "En vivo" }]} />
      <section className="bg-ink py-12 text-paper md:py-16">
        <div className="container-page grid gap-10 lg:grid-cols-[2fr_1fr]">
          <div>
            {status.state === "live" ? (
              <div className="relative aspect-video overflow-hidden rounded-md bg-black">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/live_stream?channel=${encodeURIComponent(site.live.youtubeChannelId)}&rel=0`}
                  title={`Transmisión en vivo de ${site.name}`}
                  allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                  allowFullScreen
                  className="absolute inset-0 h-full w-full"
                />
              </div>
            ) : (
              <div className="grid aspect-video place-items-center rounded-md border border-paper/15 bg-navy p-8 text-center">
                <div>
                  <Icon name="radio" size={36} className="mx-auto mb-4 text-accent" />
                  {status.state === "not-configured" ? (
                    <>
                      <p className="font-display text-h3">La transmisión en vivo aún no está conectada</p>
                      <p className="mx-auto mt-3 max-w-md text-paper/75">Cuando la iglesia agregue su canal de YouTube en el administrador de contenido, los servicios se transmitirán aquí. Mientras tanto, mira las enseñanzas recientes más abajo.</p>
                    </>
                  ) : (
                    <>
                      <p className="font-display text-h3">No estamos en vivo en este momento</p>
                      <p className="mx-auto mt-3 max-w-md text-paper/75">{next ? <>Próxima transmisión: <strong className="text-paper">{next.service.name}, {next.label}</strong>.</> : "Consulta el horario de nuestra próxima transmisión."} Mientras tanto, ponte al día con una enseñanza reciente.</p>
                    </>
                  )}
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <ButtonLink href="/medios/ultima-ensenanza" variant="accent" icon="play">Ver la última enseñanza</ButtonLink>
                    {channelUrl ? <ButtonLink href={channelUrl} variant="inverse-outline">Abrir canal de YouTube</ButtonLink> : null}
                  </div>
                </div>
              </div>
            )}
          </div>
          <aside>
            <p className="eyebrow text-accent!">Estado</p>
            <p className="mt-2 flex items-center gap-2.5 font-display text-h3">
              <span className={`inline-block h-3 w-3 rounded-full ${status.state === "live" ? "bg-[#e0483e] motion-safe:animate-pulse" : "bg-paper/40"}`} aria-hidden="true" />
              {status.state === "live" ? (status.verified ? "En vivo ahora" : "Programado en vivo ahora") : status.state === "offline" ? "Fuera del aire" : "Sin configurar"}
            </p>
            {status.state === "live" && !status.verified ? <p className="mt-2 text-sm text-paper/70">Según nuestro horario de servicios. Si el reproductor no muestra la transmisión, puede estar por comenzar.</p> : null}
            {next && status.state !== "live" ? (
              <div className="mt-8 rounded-md bg-navy p-5">
                <p className="text-sm text-paper/70">Próxima transmisión</p>
                <p className="mt-1 font-semibold">{next.service.name}</p>
                <p className="text-paper/85">{next.label}</p>
              </div>
            ) : null}
            <p className="mt-8 text-sm text-paper/70">¿Nos ves desde casa? Nos encantaría saberlo. <a href="/contacto" className="text-accent underline underline-offset-4">Salúdanos</a> o <a href="/oracion" className="text-accent underline underline-offset-4">envía una petición de oración</a>.</p>
          </aside>
        </div>
      </section>
      <section aria-labelledby="schedule" className="section-pad">
        <div className="container-page grid gap-12 lg:grid-cols-[1fr_2fr]">
          <div><h2 id="schedule" className="text-h2">Horario de transmisión</h2><p className="mt-4 text-stone">El servicio dominical de las 10:45 a. m. se transmite aquí, en YouTube y en Facebook Live.</p></div>
          <ServiceTimesList />
        </div>
      </section>
      <section aria-labelledby="recent" className="bg-sand section-pad">
        <div className="container-page">
          <h2 id="recent" className="mb-10 text-h2">Enseñanzas recientes</h2>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">{recent.map((t) => <TeachingCard key={t.slug} teaching={t} />)}</div>
        </div>
      </section>
    </>
  );
}
