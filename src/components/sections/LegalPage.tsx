import { PageHeader } from "@/components/ui/PageHeader";
import { Prose } from "@/components/ui/Prose";
import { PlaceholderBadge } from "@/components/ui/States";

export function LegalPage({ title, body, updated }: { title: string; body: string; updated: string }) {
  return (
    <>
      <PageHeader title={title} crumbs={[{ label: title }]} />
      <section className="section-pad pt-12!">
        <div className="container-page">
          <p className="mb-8 flex flex-wrap items-center gap-3 text-sm text-stone"><PlaceholderBadge>Borrador para revisión</PlaceholderBadge> Última actualización: {updated}. Este borrador debe ser revisado y aprobado por el liderazgo de la iglesia (y, de preferencia, por un asesor legal) antes del lanzamiento.</p>
          <Prose markdown={body} />
        </div>
      </section>
    </>
  );
}
