import { PageHeader } from "@/components/ui/PageHeader";
import { ButtonLink } from "@/components/ui/Button";
import { getBeliefs } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Nuestras creencias", description: "Nuestra declaración de fe: lo que creemos sobre Dios, la Biblia, Jesucristo, la salvación y la iglesia.", path: "/nosotros/creencias" });

export default function BeliefsPage() {
  const b = getBeliefs();
  return (
    <>
      <PageHeader title="Nuestras creencias" intro={b.intro} crumbs={[{ label: "Nosotros", href: "/nosotros" }, { label: "Nuestras creencias" }]} image="/images/fdv-biblia.jpg" imageAlt="Una Biblia en español abierta en el Salmo 23" />
      <section aria-labelledby="pillars-title" className="section-pad">
        <div className="container-page">
          <h2 id="pillars-title" className="text-h2">Cuatro compromisos</h2>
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
            <h2 id="statement-title" className="text-h2">Lo que creemos</h2>
            <p className="mt-4 text-stone">Un resumen de la fe cristiana histórica que compartimos con los creyentes de todas las épocas.</p>
            <ButtonLink href="/contacto" variant="secondary" className="mt-6">Hazle una pregunta a un pastor</ButtonLink>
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
