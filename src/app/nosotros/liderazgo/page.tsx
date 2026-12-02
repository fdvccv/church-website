import { PageHeader } from "@/components/ui/PageHeader";
import { PeopleGrid } from "@/components/sections/PeopleGrid";
import { getPage, getStaff } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Liderazgo", description: "Conoce a los pastores y ancianos que pastorean nuestra iglesia.", path: "/nosotros/liderazgo" });

export default async function LeadershipPage() {
  const p = getPage("leadership");
  const leaders = (await getStaff()).filter((s) => s.group === "Liderazgo");
  return (
    <>
      <PageHeader title={p.title} intro={p.intro} crumbs={[{ label: "Nosotros", href: "/nosotros" }, { label: "Liderazgo" }]} />
      <section className="section-pad">
        <div className="container-page">
          <PeopleGrid people={leaders} large />
          <div className="mt-16 max-w-3xl rounded-md bg-sand p-8">
            <h2 className="text-h3">Cómo se dirige nuestra iglesia</h2>
            <p className="mt-3 text-stone">Fuente de Vida es el ministerio en español de Calvary Chapel Chino Valley. Los pastores David y Karisa Wise dirigen el ministerio, junto a un equipo de maestros bíblicos, bajo el liderazgo del pastor principal de la iglesia, David Rosales.</p>
          </div>
        </div>
      </section>
    </>
  );
}
