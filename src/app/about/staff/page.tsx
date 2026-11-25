import { PageHeader } from "@/components/ui/PageHeader";
import { PeopleGrid } from "@/components/sections/PeopleGrid";
import { getPage, getStaff } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Staff", description: "Our ministry and office staff, and who to contact for each area of the church.", path: "/about/staff" });

export default async function StaffPage() {
  const p = getPage("staff");
  const staff = await getStaff();
  const groups = ["Leadership", "Ministry Staff", "Office Staff"] as const;
  return (
    <>
      <PageHeader title={p.title} intro={p.intro} crumbs={[{ label: "About", href: "/about" }, { label: "Staff" }]} />
      <div className="section-pad">
        <div className="container-page space-y-20">
          {groups.map((g) => {
            const people = staff.filter((s) => s.group === g);
            if (!people.length) return null;
            return (
              <section key={g} aria-labelledby={`g-${g}`}>
                <h2 id={`g-${g}`} className="mb-8 border-b border-line pb-4 text-h2">{g}</h2>
                <PeopleGrid people={people} />
              </section>
            );
          })}
        </div>
      </div>
    </>
  );
}
