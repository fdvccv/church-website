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
export const metadata = pageMetadata({ title: "Watch Live", description: "Watch our services live online, see the broadcast schedule, and catch up on recent teaching.", path: "/media/live" });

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
      <PageHeader title={p.title} intro={p.intro} crumbs={[{ label: "Media", href: "/media" }, { label: "Live" }]} />
      <section className="bg-ink py-12 text-paper md:py-16">
        <div className="container-page grid gap-10 lg:grid-cols-[2fr_1fr]">
          <div>
            {status.state === "live" ? (
              <div className="relative aspect-video overflow-hidden rounded-md bg-black">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/live_stream?channel=${encodeURIComponent(site.live.youtubeChannelId)}&rel=0`}
                  title={`${site.name} live stream`}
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
                      <p className="font-display text-h3">Live streaming isn&apos;t connected yet</p>
                      <p className="mx-auto mt-3 max-w-md text-paper/75">Once the church adds its YouTube channel in the CMS, services will stream here. In the meantime, watch recent teaching below.</p>
                    </>
                  ) : (
                    <>
                      <p className="font-display text-h3">We&apos;re not live right now</p>
                      <p className="mx-auto mt-3 max-w-md text-paper/75">{next ? <>Next broadcast: <strong className="text-paper">{next.service.name}, {next.label}</strong>.</> : "Check the schedule for our next broadcast."} Until then, catch up on a recent teaching.</p>
                    </>
                  )}
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <ButtonLink href="/media/latest" variant="accent" icon="play">Watch latest teaching</ButtonLink>
                    {channelUrl ? <ButtonLink href={channelUrl} variant="inverse-outline">Open YouTube channel</ButtonLink> : null}
                  </div>
                </div>
              </div>
            )}
          </div>
          <aside>
            <p className="eyebrow text-accent!">Status</p>
            <p className="mt-2 flex items-center gap-2.5 font-display text-h3">
              <span className={`inline-block h-3 w-3 rounded-full ${status.state === "live" ? "bg-[#e0483e] motion-safe:animate-pulse" : "bg-paper/40"}`} aria-hidden="true" />
              {status.state === "live" ? (status.verified ? "Live now" : "Scheduled live now") : status.state === "offline" ? "Offline" : "Not configured"}
            </p>
            {status.state === "live" && !status.verified ? <p className="mt-2 text-sm text-paper/70">Based on our service schedule. If the player shows no broadcast, the stream may be starting shortly.</p> : null}
            {next && status.state !== "live" ? (
              <div className="mt-8 rounded-md bg-navy p-5">
                <p className="text-sm text-paper/70">Next broadcast</p>
                <p className="mt-1 font-semibold">{next.service.name}</p>
                <p className="text-paper/85">{next.label}</p>
              </div>
            ) : null}
            <p className="mt-8 text-sm text-paper/70">Watching from home? We&apos;d love to know. <a href="/contact" className="text-accent underline underline-offset-4">Say hello</a> or <a href="/prayer" className="text-accent underline underline-offset-4">send a prayer request</a>.</p>
          </aside>
        </div>
      </section>
      <section aria-labelledby="schedule" className="section-pad">
        <div className="container-page grid gap-12 lg:grid-cols-[1fr_2fr]">
          <div><h2 id="schedule" className="text-h2">Broadcast schedule</h2><p className="mt-4 text-stone">Services marked “Livestreamed” are broadcast here and on YouTube.</p></div>
          <ServiceTimesList />
        </div>
      </section>
      <section aria-labelledby="recent" className="bg-sand section-pad">
        <div className="container-page">
          <h2 id="recent" className="mb-10 text-h2">Recent teaching</h2>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">{recent.map((t) => <TeachingCard key={t.slug} teaching={t} />)}</div>
        </div>
      </section>
    </>
  );
}
