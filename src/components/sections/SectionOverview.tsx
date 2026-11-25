import { ImageCard } from "@/components/cards/ImageCard";
import { PageHeader } from "@/components/ui/PageHeader";
import type { Crumb } from "@/components/ui/Breadcrumbs";

export type OverviewLink = { href: string; title: string; summary: string; image: string; eyebrow?: string };

/** Landing page for a navigation section (every dropdown parent has a real page). */
export function SectionOverview({ title, intro, crumbs, image, links, children }: { title: string; intro: string; crumbs: Crumb[]; image?: string; links: OverviewLink[]; children?: React.ReactNode }) {
  return (
    <>
      <PageHeader title={title} intro={intro} crumbs={crumbs} image={image} />
      <section className="section-pad">
        <div className="container-page">
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {links.map((l) => <li key={l.href}><ImageCard href={l.href} image={l.image} imageAlt="" title={l.title} summary={l.summary} eyebrow={l.eyebrow} headingLevel="h2" /></li>)}
          </ul>
        </div>
      </section>
      {children}
    </>
  );
}
