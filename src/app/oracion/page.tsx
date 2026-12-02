import { Form } from "@/components/forms/Form";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { getPage, getSite } from "@/lib/content";
import { forms } from "@/lib/forms/definitions";
import { pageMetadata } from "@/lib/seo";
import { telHref } from "@/lib/utils";

export const metadata = pageMetadata({ title: "Peticiones de oración", description: "Comparte una petición de oración confidencial con nuestro equipo pastoral de oración.", path: "/oracion" });

export default function PrayerPage() {
  const p = getPage("prayer");
  const site = getSite();
  return (
    <>
      <PageHeader title={p.title} intro={p.intro} crumbs={[{ label: "Comunidad", href: "/comunidad" }, { label: "Peticiones de oración" }]} image="/images/prayer-hands.jpg" />
      <section className="section-pad">
        <div className="container-page grid gap-12 lg:grid-cols-[1fr_1.5fr]">
          <aside className="min-w-0 space-y-6">
            <blockquote className="border-l-2 border-accent pl-5">
              <p className="font-display text-xl italic text-navy sm:text-2xl">“Por nada estéis afanosos, sino sean conocidas vuestras peticiones delante de Dios en toda oración y ruego, con acción de gracias.”</p>
              <footer className="mt-2 text-sm font-semibold text-accent-ink">Filipenses 4:6</footer>
            </blockquote>
            <div className="rounded-md bg-sand p-5">
              <h2 className="flex items-center gap-2 font-sans text-base font-semibold text-ink"><Icon name="info" size={18} /> Tu privacidad</h2>
              <p className="mt-2 text-[0.95rem] text-stone">Las peticiones se entregan de forma privada a nuestro equipo pastoral de oración. Nunca se publican en este sitio ni se comparten públicamente.</p>
            </div>
            {site.prayerLine ? (
              <div className="rounded-md border border-line bg-white p-5">
                <h2 className="font-sans text-base font-semibold text-ink">Línea de oración nocturna</h2>
                <p className="mt-1 text-stone">Habla con alguien fuera del horario de oficina: <a href={telHref(site.prayerLine)} className="font-semibold text-ink">{site.prayerLine}</a></p>
              </div>
            ) : null}
            <div className="rounded-md border border-danger/30 bg-danger-soft p-5">
              <h2 className="font-sans text-base font-semibold text-ink">¿Estás en crisis?</h2>
              <p className="mt-1 text-[0.95rem] text-ink">Si tú u otra persona está en peligro, llama al <a href="tel:911" className="font-semibold underline">911</a>. Para la Línea de Prevención del Suicidio y Crisis (con atención en español), llama o envía un mensaje al <a href="tel:988" className="font-semibold underline">988</a>.</p>
            </div>
          </aside>
          <div className="rounded-lg border border-line bg-white p-6 sm:p-10">
            <h2 className="mb-6 text-h3">{forms.prayer.title}</h2>
            <Form def={forms.prayer} privacyNote="Confidencial: solo la lee nuestro equipo pastoral de oración." />
          </div>
        </div>
      </section>
    </>
  );
}
