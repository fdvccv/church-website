import { OutreachSections } from "./OutreachSections";
import { PageHeader } from "@/components/ui/PageHeader";
import type { Crumb } from "@/components/ui/Breadcrumbs";
import { getOutreach, getPage, getSite } from "@/lib/content";
import { todayInZone } from "@/lib/dates";
import { ButtonLink } from "@/components/ui/Button";

/** Shared template for missions and community sub-pages. */
export async function OutreachPage({ pageKey, kind, crumbs, image }: { pageKey: string; kind: string; crumbs: Crumb[]; image?: string }) {
  const p = getPage(pageKey);
  const items = await getOutreach(kind);
  return (
    <>
      <PageHeader title={p.title} intro={p.intro} crumbs={crumbs} image={image}>
        {items.length > 1 ? (
          <nav aria-label="On this page" className="flex flex-wrap gap-2">
            {items.map((i) => <a key={i.slug} href={`#${i.slug}`} className={`rounded-sm border px-3 py-1.5 text-sm font-semibold ${image ? "border-paper/40 text-paper hover:bg-paper/10" : "border-line bg-white hover:border-ink"}`}>{i.title}</a>)}
          </nav>
        ) : null}
      </PageHeader>
      <div className="section-pad"><div className="container-page"><OutreachSections items={items} today={todayInZone(getSite().timezone)} /></div></div>
      <section className="bg-sand py-14">
        <div className="container-page flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div><h2 className="text-h3">Want to get involved?</h2><p className="mt-1 text-stone">Fill out a ministry application and we&apos;ll help you find your place.</p></div>
          <div className="flex flex-wrap gap-3"><ButtonLink href="/serve/apply" variant="primary">Ministry Application</ButtonLink><ButtonLink href="/contact" variant="secondary">Contact us</ButtonLink></div>
        </div>
      </section>
    </>
  );
}
