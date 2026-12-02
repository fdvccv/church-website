import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ContactBlock } from "@/components/sections/ContactBlock";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { Prose } from "@/components/ui/Prose";
import { getServingOpportunities, getServingOpportunity } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export async function generateStaticParams() {
  return (await getServingOpportunities()).map((s) => ({ slug: s.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const s = await getServingOpportunity((await params).slug);
  return s ? pageMetadata({ title: `Servir: ${s.name}`, description: s.summary, path: `/servir/${s.slug}`, image: s.image }) : {};
}

export default async function ServeDetail({ params }: { params: Promise<{ slug: string }> }) {
  const s = await getServingOpportunity((await params).slug);
  if (!s) notFound();
  return (
    <>
      <PageHeader eyebrow={s.area} title={s.name} intro={s.summary} crumbs={[{ label: "Servir", href: "/servir" }, { label: s.name }]} />
      <section className="section-pad">
        <div className="container-page grid gap-14 lg:grid-cols-[1.6fr_1fr]">
          <div>
            <div className="relative mb-10 aspect-[16/9] overflow-hidden rounded-md"><Image src={s.image} alt={s.imageAlt} fill priority sizes="(min-width:1024px) 60vw, 100vw" className="object-cover" /></div>
            <h2 className="mb-4 text-h3">Lo que harás</h2>
            <Prose markdown={s.body} className="text-[1.1rem]" />
          </div>
          <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-md border border-line bg-white p-5">
              <h2 className="font-sans text-sm font-semibold tracking-[0.12em] text-stone uppercase">Horario</h2>
              <p className="mt-2 flex gap-2 text-ink"><Icon name="clock" size={18} className="mt-1 shrink-0 text-accent-ink" />{s.schedule}</p>
              <h2 className="mt-5 font-sans text-sm font-semibold tracking-[0.12em] text-stone uppercase">Requisitos</h2>
              {s.requirements.length ? (
                <ul className="mt-2 space-y-1.5">{s.requirements.map((r) => <li key={r} className="flex gap-2"><Icon name="check" size={18} className="mt-1 shrink-0 text-olive" />{r}</li>)}</ul>
              ) : <p className="mt-2 text-stone">No hay requisitos especiales. Todos son bienvenidos.</p>}
            </div>
            <ButtonLink href={`/servir/solicitud?area=${s.slug}`} variant="primary" size="lg" className="w-full" icon="arrow-right">Solicitar servir</ButtonLink>
            <ContactBlock contact={s.contact} title="¿Preguntas? Contacto" />
          </aside>
        </div>
      </section>
    </>
  );
}
