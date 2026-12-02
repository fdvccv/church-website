import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { Prose } from "@/components/ui/Prose";
import { getPage, getServingOpportunity } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Alabanza", description: "Nuestro ministerio de alabanza: cantos congregacionales llenos de verdad y cómo unirte al equipo.", path: "/medios/alabanza" });

export default async function WorshipPage() {
  const p = getPage("worship");
  const serve = await getServingOpportunity("alabanza-produccion");
  return (
    <>
      <PageHeader title={p.title} intro={p.intro} crumbs={[{ label: "Medios", href: "/medios" }, { label: "Alabanza" }]} image="/images/worship.jpg" imageAlt="" />
      <section className="section-pad">
        <div className="container-page grid gap-12 lg:grid-cols-2 lg:gap-20">
          <Prose markdown={p.body} className="text-[1.1rem]" />
          <div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-md"><Image src="/images/microphone.jpg" alt="Un micrófono en el escenario antes de un servicio" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" /></div>
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink href="/servir/solicitud?area=alabanza-produccion" variant="primary">Solicitar unirme al equipo de alabanza</ButtonLink>
              {serve ? <ButtonLink href={`/servir/${serve.slug}`} variant="secondary">Detalles del servicio</ButtonLink> : null}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
