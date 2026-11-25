import { PageHeader } from "@/components/ui/PageHeader";
import { Prose } from "@/components/ui/Prose";
import { PlaceholderBadge } from "@/components/ui/States";

export function LegalPage({ title, body, updated }: { title: string; body: string; updated: string }) {
  return (
    <>
      <PageHeader title={title} crumbs={[{ label: title }]} />
      <section className="section-pad pt-12!">
        <div className="container-page">
          <p className="mb-8 flex flex-wrap items-center gap-3 text-sm text-stone"><PlaceholderBadge>Draft for church review</PlaceholderBadge> Last updated {updated}. This draft must be reviewed and approved by church leadership (and, ideally, legal counsel) before launch.</p>
          <Prose markdown={body} />
        </div>
      </section>
    </>
  );
}
