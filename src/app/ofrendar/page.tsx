import { ButtonLink } from "@/components/ui/Button";
import { Faq } from "@/components/ui/Faq";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { getGivingFaq, getHome, getPage, getSite } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { formatAddress, telHref } from "@/lib/utils";

export const metadata = pageMetadata({ title: "Ofrendar", description: "Ofrenda en línea con nuestro proveedor seguro, en persona o por correo.", path: "/ofrendar" });

export default function GivePage() {
  const p = getPage("give");
  const site = getSite();
  const giving = getHome().giving;
  return (
    <>
      <PageHeader title={p.title} intro={p.intro} crumbs={[{ label: "Ofrendar" }]} image="/images/bible-study.jpg" />
      <section className="section-pad">
        <div className="container-page grid gap-14 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <blockquote className="border-l-2 border-accent pl-5">
              <p className="font-display text-2xl text-navy italic md:text-3xl">“{giving.verse}”</p>
              <footer className="mt-2 text-sm font-semibold text-accent-ink">{giving.verseRef}</footer>
            </blockquote>
            <p className="mt-8 text-lead text-stone">{giving.text}</p>
            <h2 className="mt-12 text-h2">Formas de ofrendar</h2>
            <ul className="mt-6 space-y-5">
              <li className="flex gap-4"><Icon name="globe" size={22} className="mt-1 shrink-0 text-accent-ink" /><div><h3 className="font-sans font-semibold">En línea</h3><p className="text-stone">Ofrendas únicas o recurrentes con nuestro proveedor seguro de ofrendas.</p></div></li>
              <li className="flex gap-4"><Icon name="heart" size={22} className="mt-1 shrink-0 text-accent-ink" /><div><h3 className="font-sans font-semibold">En persona</h3><p className="text-stone">Hay cajas de ofrenda en cada entrada del santuario durante todos los servicios.</p></div></li>
              <li className="flex gap-4"><Icon name="mail" size={22} className="mt-1 shrink-0 text-accent-ink" /><div><h3 className="font-sans font-semibold">Por correo</h3><p className="text-stone">Cheques a nombre de {site.name}, enviados a {formatAddress(site.address)}.</p></div></li>
            </ul>
          </div>
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-lg bg-ink p-8 text-paper sm:p-10">
              <Icon name="heart" size={28} className="text-accent" />
              <h2 className="mt-4 text-h2">Ofrenda en línea</h2>
              {site.givingUrl ? (
                <>
                  <p className="mt-3 text-paper/80">Te llevaremos al sitio seguro y cifrado de {site.givingProviderName || "nuestro proveedor de ofrendas"} para completar tu ofrenda. Los datos de tu tarjeta o cuenta nunca se ingresan ni se guardan en este sitio.</p>
                  <ButtonLink href={site.givingUrl} variant="accent" size="lg" className="mt-8 w-full" icon="arrow-up-right">Ofrendar de forma segura</ButtonLink>
                </>
              ) : (
                <>
                  <p className="mt-3 text-paper/80">La ofrenda en línea se está configurando. Mientras tanto, puedes ofrendar en persona o por correo, o comunicarte con la oficina.</p>
                  <p className="mt-6 rounded-sm border border-accent/50 bg-accent/10 px-4 py-3 text-sm text-paper">Equipo de la iglesia: agreguen la URL del proveedor de ofrendas en el administrador de contenido (Configuración del sitio → URL de ofrendas en línea) para activar este botón.</p>
                  <ButtonLink href={telHref(site.phone)} variant="inverse-outline" className="mt-6 w-full" icon="phone">Llamar a la oficina</ButtonLink>
                </>
              )}
            </div>
            {site.givingStatementEmail ? <p className="mt-5 text-sm text-stone">¿Necesitas un comprobante de ofrendas? Escribe a <a href={`mailto:${site.givingStatementEmail}`} className="font-semibold text-accent-ink">{site.givingStatementEmail}</a>.</p> : null}
          </aside>
        </div>
      </section>
      <section aria-labelledby="faq" className="bg-sand section-pad">
        <div className="container-page max-w-3xl">
          <h2 id="faq" className="mb-8 text-h2">Preguntas frecuentes sobre las ofrendas</h2>
          <Faq items={getGivingFaq()} />
        </div>
      </section>
    </>
  );
}
