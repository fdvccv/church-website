import type { Metadata } from "next";
import { toCardData } from "@/components/cards/TeachingCard";
import { Giving, Hero, LatestTeaching, Ministries, Missions, Serving, ServiceTimesSection, UpcomingEvents, Welcome } from "@/components/sections/HomeSections";
import {
  getAllSeries, getHome, getMinistries, getOutreach, getServices, getServingOpportunities, getSite, getSpeakers, getTeachings, getUpcomingEvents,
} from "@/lib/content";
import { nextService } from "@/lib/schedule";
import { pageMetadata } from "@/lib/seo";

// Re-render hourly so expired events drop off and "next gathering" stays current.
export const revalidate = 3600;

export function generateMetadata(): Metadata {
  const site = getSite();
  const meta = pageMetadata({ title: site.tagline, description: site.description, path: "/" });
  return { ...meta, title: { absolute: `${site.name} | ${site.tagline}` } };
}

export default async function HomePage() {
  const site = getSite();
  const home = getHome();
  const [teachings, speakers, series, ministries, events, serving, local, compassion, international] = await Promise.all([
    getTeachings(), getSpeakers(), getAllSeries(), getMinistries(), getUpcomingEvents(), getServingOpportunities(),
    getOutreach("local"), getOutreach("compassion"), getOutreach("international"),
  ]);
  const next = nextService(getServices(), site.timezone, new Date(), (s) => s.language === "Español");
  const featuredMinistries = home.featuredMinistries.map((s) => ministries.find((m) => m.slug === s)).filter((m) => !!m);
  const featuredServing = home.serving.featured.map((s) => serving.find((x) => x.slug === s)).filter((x) => !!x);
  const featuredEvents = [...events.filter((e) => e.featured), ...events.filter((e) => !e.featured)].slice(0, 3)
    .sort((a, b) => a.startDate.localeCompare(b.startDate));

  return (
    <>
      <Hero hero={home.hero} nextService={next ? `${next.service.name}, ${next.label}` : "See service times"} />
      <Welcome welcome={home.welcome} site={site} />
      <ServiceTimesSection />
      <LatestTeaching teachings={teachings.slice(0, 5).map((t) => toCardData(t, speakers, series))} />
      <Ministries ministries={featuredMinistries} />
      <UpcomingEvents events={featuredEvents} />
      <Serving serving={home.serving} items={featuredServing} />
      <Missions missions={home.missions} local={local} compassion={compassion} international={international} />
      <Giving giving={home.giving} site={site} />
    </>
  );
}
