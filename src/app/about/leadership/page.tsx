import { PageHeader } from "@/components/ui/PageHeader";
import { PeopleGrid } from "@/components/sections/PeopleGrid";
import { getPage, getStaff } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Leadership", description: "Meet the pastors and elders who shepherd our church.", path: "/about/leadership" });

export default async function LeadershipPage() {
  const p = getPage("leadership");
  const leaders = (await getStaff()).filter((s) => s.group === "Leadership");
  return (
    <>
      <PageHeader title={p.title} intro={p.intro} crumbs={[{ label: "About", href: "/about" }, { label: "Leadership" }]} />
      <section className="section-pad">
        <div className="container-page">
          <PeopleGrid people={leaders} large />
          <div className="mt-16 max-w-3xl rounded-md bg-sand p-8">
            <h2 className="text-h3">How our church is led</h2>
            <p className="mt-3 text-stone">Our pastors teach the Word and care for the congregation. A board of elders shares spiritual oversight, prays for the church, and provides accountability in doctrine, finances, and decisions. <em>This description is a placeholder; the church should describe its actual governance.</em></p>
          </div>
        </div>
      </section>
    </>
  );
}
