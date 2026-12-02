import { Form } from "@/components/forms/Form";
import { PageHeader } from "@/components/ui/PageHeader";
import { getPage, getServingOpportunities } from "@/lib/content";
import { serveForm } from "@/lib/forms/definitions";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Solicitud de ministerio", description: "Solicita servir en un equipo de ministerio.", path: "/servir/solicitud" });

export default async function ApplyPage({ searchParams }: { searchParams: Promise<{ area?: string }> }) {
  const p = getPage("apply");
  const items = await getServingOpportunities();
  const area = (await searchParams).area;
  const def = serveForm(items.map((s) => ({ value: s.slug, label: s.name })), items.some((s) => s.slug === area) ? area : undefined);
  return (
    <>
      <PageHeader title={p.title} intro={p.intro} crumbs={[{ label: "Servir", href: "/servir" }, { label: "Solicitud de ministerio" }]} />
      <section className="section-pad">
        <div className="container-page max-w-3xl">
          <div className="rounded-lg border border-line bg-white p-6 sm:p-10">
            <Form key={area ?? "none"} def={def} privacyNote="Tu solicitud solo se comparte con el equipo de la iglesia y el líder del ministerio correspondiente." />
          </div>
        </div>
      </section>
    </>
  );
}
