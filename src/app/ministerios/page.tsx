import { MinistryDirectory } from "@/components/sections/MinistryDirectory";
import { PageHeader } from "@/components/ui/PageHeader";
import { getMinistries, getPage } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Ministerios", description: "Encuentra un ministerio para tu etapa de vida: niños, jóvenes, hombres, mujeres, parejas, inglés y sordos.", path: "/ministerios" });

export default async function MinistriesPage() {
  const p = getPage("ministries");
  return (
    <>
      <PageHeader title={p.title} intro={p.intro} crumbs={[{ label: "Ministerios" }]} image="/images/sunset-group.jpg" />
      <section className="section-pad">
        <div className="container-page"><MinistryDirectory ministries={await getMinistries()} /></div>
      </section>
    </>
  );
}
