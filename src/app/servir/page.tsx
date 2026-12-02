import { ImageCard } from "@/components/cards/ImageCard";
import { ButtonLink } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/States";
import { getPage, getServingOpportunities } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Encuentra dónde servir", description: "Conoce los equipos de servicio: bienvenida, niños, alabanza, despensa, cuidado y más.", path: "/servir" });

export default async function ServePage() {
  const p = getPage("serve");
  const items = await getServingOpportunities();
  const areas = [...new Set(items.map((i) => i.area))].sort();
  return (
    <>
      <PageHeader title={p.title} intro={p.intro} crumbs={[{ label: "Servir" }]} image="/images/volunteer.jpg">
        <ButtonLink href="/servir/solicitud" variant="accent" icon="arrow-right">Solicitud de ministerio</ButtonLink>
      </PageHeader>
      <section className="section-pad">
        <div className="container-page">
          <ol className="mb-16 grid gap-6 md:grid-cols-3">
            {["Explora los equipos y elige uno o dos que vayan con tus dones.", "Llena una breve solicitud de ministerio.", "Un líder de ministerio se comunicará contigo sobre la capacitación y los siguientes pasos."].map((s, i) => (
              <li key={s} className="flex gap-4 rounded-md bg-sand p-6"><span className="tabular font-display text-3xl text-accent-ink" aria-hidden="true">{i + 1}</span><p className="text-ink"><span className="sr-only">Paso {i + 1}: </span>{s}</p></li>
            ))}
          </ol>
          {items.length ? areas.map((a) => (
            <section key={a} aria-labelledby={`area-${a}`} className="mb-16 last:mb-0">
              <h2 id={`area-${a}`} className="mb-8 border-b border-line pb-3 text-h2">{a}</h2>
              <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {items.filter((i) => i.area === a).map((s) => (
                  <li key={s.slug}><ImageCard href={`/servir/${s.slug}`} image={s.image} imageAlt={s.imageAlt} title={s.name} summary={s.summary} meta={s.schedule} /></li>
                ))}
              </ul>
            </section>
          )) : <EmptyState title="Aún no hay oportunidades para servir" />}
        </div>
      </section>
    </>
  );
}
