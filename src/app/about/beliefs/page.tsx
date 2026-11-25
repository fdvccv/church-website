import { PageHeader } from "@/components/ui/PageHeader";
import { ButtonLink } from "@/components/ui/Button";
import { getBeliefs } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Our Beliefs", description: "Our statement of faith: what we believe about God, the Bible, Jesus Christ, salvation and the church.", path: "/about/beliefs" });

export default function BeliefsPage() {
  const b = getBeliefs();
  return (
    <>
      <PageHeader title="Our Beliefs" intro={b.intro} crumbs={[{ label: "About", href: "/about" }, { label: "Our Beliefs" }]} image="/images/bible-open.jpg" />
      <section aria-labelledby="pillars-title" className="section-pad">
        <div className="container-page">
          <h2 id="pillars-title" className="text-h2">Four commitments</h2>
          <div className="mt-12 grid gap-px overflow-hidden rounded-md border border-line bg-line md:grid-cols-2">
            {b.pillars.map((p) => (
              <article key={p.title} className="bg-paper p-8 md:p-10">
                <h3 className="text-h2 text-navy">{p.title}</h3>
                <p className="mt-3 text-lead text-stone">{p.text}</p>
                <blockquote className="mt-6 border-l-2 border-accent pl-4">
                  <p className="font-display text-lg italic text-ink">“{p.verse}”</p>
                  <footer className="mt-1 text-sm font-semibold text-accent-ink">{p.ref}</footer>
                </blockquote>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section aria-labelledby="statement-title" className="bg-sand section-pad">
        <div className="container-page grid gap-12 lg:grid-cols-[1fr_2fr]">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <h2 id="statement-title" className="text-h2">What we believe</h2>
            <p className="mt-4 text-stone">A summary of the historic Christian faith we hold in common with believers through the ages.</p>
            <ButtonLink href="/contact" variant="secondary" className="mt-6">Ask a pastor a question</ButtonLink>
          </div>
          <dl className="divide-y divide-line border-y border-line">
            {b.beliefs.map((x) => (
              <div key={x.title} className="grid gap-2 py-8 md:grid-cols-[11rem_1fr] md:gap-8">
                <dt className="font-display text-h3 text-ink">{x.title}</dt>
                <dd>
                  <p className="text-ink">{x.text}</p>
                  <p className="mt-3 text-sm font-semibold text-accent-ink">{x.refs.join(" · ")}</p>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}
