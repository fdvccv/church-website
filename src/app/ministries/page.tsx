import { MinistryDirectory } from "@/components/sections/MinistryDirectory";
import { PageHeader } from "@/components/ui/PageHeader";
import { getMinistries, getPage } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Ministries", description: "Find a ministry for your season of life: kids, students, men, women, couples, Spanish and Deaf ministries.", path: "/ministries" });

export default async function MinistriesPage() {
  const p = getPage("ministries");
  return (
    <>
      <PageHeader title={p.title} intro={p.intro} crumbs={[{ label: "Ministries" }]} image="/images/sunset-group.jpg" />
      <section className="section-pad">
        <div className="container-page"><MinistryDirectory ministries={await getMinistries()} /></div>
      </section>
    </>
  );
}
