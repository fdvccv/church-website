import { SectionOverview } from "@/components/sections/SectionOverview";
import { getOutreach, getPage } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { ButtonLink } from "@/components/ui/Button";

export const metadata = pageMetadata({ title: "Missions & Outreach", description: "Local outreach, compassion ministry and international missions.", path: "/missions" });

export default async function MissionsPage() {
  const p = getPage("missions");
  const [local, compassion, intl] = await Promise.all([getOutreach("local"), getOutreach("compassion"), getOutreach("international")]);
  return (
    <SectionOverview title={p.title} intro={p.intro} crumbs={[{ label: "Missions" }]} image="/images/international-kids.jpg" links={[
      { href: "/missions/local-outreach", title: "Local Outreach", summary: `${local.map((o) => o.title).join(", ")}.`, image: "/images/friends-sunset.jpg", eyebrow: "Our city" },
      { href: "/missions/compassion", title: "Compassion Ministry", summary: `${compassion.map((o) => o.title).join(", ")}.`, image: "/images/volunteers-boxes.jpg", eyebrow: "Practical care" },
      { href: "/missions/international", title: "International Missions", summary: `${intl.map((o) => o.title).join(", ")}.`, image: "/images/international.jpg", eyebrow: "The nations" },
    ]}>
      <section className="bg-navy py-16 text-paper">
        <div className="container-page flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div><h2 className="text-h2">Support missions</h2><p className="mt-2 max-w-xl text-paper/80">Pray, go, or give to the Missions fund to support our partners around the world.</p></div>
          <div className="flex flex-wrap gap-3"><ButtonLink href="/give" variant="accent">Give to missions</ButtonLink><ButtonLink href="/serve/apply" variant="inverse-outline">Join a team</ButtonLink></div>
        </div>
      </section>
    </SectionOverview>
  );
}
