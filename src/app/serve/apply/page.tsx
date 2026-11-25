import { Form } from "@/components/forms/Form";
import { PageHeader } from "@/components/ui/PageHeader";
import { getPage, getServingOpportunities } from "@/lib/content";
import { serveForm } from "@/lib/forms/definitions";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Ministry Application", description: "Apply to serve on a ministry team.", path: "/serve/apply" });

export default async function ApplyPage({ searchParams }: { searchParams: Promise<{ area?: string }> }) {
  const p = getPage("apply");
  const items = await getServingOpportunities();
  const area = (await searchParams).area;
  const def = serveForm(items.map((s) => ({ value: s.slug, label: s.name })), items.some((s) => s.slug === area) ? area : undefined);
  return (
    <>
      <PageHeader title={p.title} intro={p.intro} crumbs={[{ label: "Serve", href: "/serve" }, { label: "Ministry Application" }]} />
      <section className="section-pad">
        <div className="container-page max-w-3xl">
          <div className="rounded-lg border border-line bg-white p-6 sm:p-10">
            <Form key={area ?? "none"} def={def} privacyNote="Your application is shared only with church staff and the relevant ministry leader." />
          </div>
        </div>
      </section>
    </>
  );
}
