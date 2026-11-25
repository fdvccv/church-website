import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { Prose } from "@/components/ui/Prose";
import { getPage, getServingOpportunity } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Worship", description: "Our worship ministry: congregational songs rich in truth, and how to join the worship team.", path: "/media/worship" });

export default async function WorshipPage() {
  const p = getPage("worship");
  const serve = await getServingOpportunity("worship-tech");
  return (
    <>
      <PageHeader title={p.title} intro={p.intro} crumbs={[{ label: "Media", href: "/media" }, { label: "Worship" }]} image="/images/worship.jpg" imageAlt="" />
      <section className="section-pad">
        <div className="container-page grid gap-12 lg:grid-cols-2 lg:gap-20">
          <Prose markdown={p.body} className="text-[1.1rem]" />
          <div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-md"><Image src="/images/microphone.jpg" alt="A microphone on stage before a service" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" /></div>
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink href="/serve/apply?area=worship-tech" variant="primary">Apply to the worship team</ButtonLink>
              {serve ? <ButtonLink href={`/serve/${serve.slug}`} variant="secondary">Serving details</ButtonLink> : null}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
