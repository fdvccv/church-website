import { SectionOverview } from "@/components/sections/SectionOverview";
import { getOutreach, getPage } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { ButtonLink } from "@/components/ui/Button";

export const metadata = pageMetadata({ title: "Misiones y alcance", description: "Alcance local, ministerio de compasión y misiones internacionales.", path: "/misiones" });

export default async function MissionsPage() {
  const p = getPage("missions");
  const [local, compassion, intl] = await Promise.all([getOutreach("local"), getOutreach("compassion"), getOutreach("international")]);
  return (
    <SectionOverview title={p.title} intro={p.intro} crumbs={[{ label: "Misiones" }]} image="/images/international-kids.jpg" links={[
      { href: "/misiones/alcance-local", title: "Alcance local", summary: `${local.map((o) => o.title).join(", ")}.`, image: "/images/friends-sunset.jpg", eyebrow: "Nuestra ciudad" },
      { href: "/misiones/compasion", title: "Ministerio de compasión", summary: `${compassion.map((o) => o.title).join(", ")}.`, image: "/images/volunteers-boxes.jpg", eyebrow: "Cuidado práctico" },
      { href: "/misiones/internacional", title: "Misiones internacionales", summary: `${intl.map((o) => o.title).join(", ")}.`, image: "/images/international.jpg", eyebrow: "Las naciones" },
    ]}>
      <section className="bg-navy py-16 text-paper">
        <div className="container-page flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div><h2 className="text-h2">Apoya las misiones</h2><p className="mt-2 max-w-xl text-paper/80">Ora, ve u ofrenda al fondo de misiones para apoyar a nuestros hermanos alrededor del mundo.</p></div>
          <div className="flex flex-wrap gap-3"><ButtonLink href="/ofrendar" variant="accent">Ofrendar para misiones</ButtonLink><ButtonLink href="/servir/solicitud" variant="inverse-outline">Únete a un equipo</ButtonLink></div>
        </div>
      </section>
    </SectionOverview>
  );
}
