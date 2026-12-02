import Image from "next/image";
import Link from "next/link";
import { Form } from "@/components/forms/Form";
import { MapEmbed } from "@/components/sections/MapEmbed";
import { DirectionsButton, ServiceTimesList } from "@/components/sections/ServiceTimes";
import { ButtonLink } from "@/components/ui/Button";
import { Faq } from "@/components/ui/Faq";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { getHome, getPage, getVisitFaq } from "@/lib/content";
import { forms } from "@/lib/forms/definitions";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Planea tu visita", description: "Horarios, qué esperar, ministerio de niños, estacionamiento y cómo llegar en tu primera visita.", path: "/soy-nuevo" });

const whereToGo = [
  { title: "Adultos", text: "El servicio en español es los domingos a las 10:45 a. m. en la Capilla. El Centro de Bienvenida está afuera de las puertas principales del Santuario, el edificio más grande del campus; ahí te ayudamos a encontrar tu camino.", href: "/ministerios", cta: "Ministerios para adultos", image: "/images/fdv-adoracion.jpg" },
  { title: "Niños", text: "El ministerio de niños funciona en todos los servicios, desde bebés hasta sexto grado. Antes del servicio, pasa por la oficina del ministerio de niños para registrarlos con KidCheck.", href: "/ministerios/ninos", cta: "Ministerio de niños", image: "/images/kids.jpg" },
  { title: "Jóvenes", text: "Calvary Chapel Chino Valley tiene servicios para jóvenes de secundaria y preparatoria en el segundo piso del edificio 300, arriba de la Mini Capilla.", href: "/ministerios/preparatoria", cta: "Ministerio de jóvenes", image: "/images/high-school.jpg" },
  { title: "English", text: "¿Alguien en tu familia prefiere el inglés? Calvary Chapel Chino Valley tiene servicios en inglés los domingos a las 8:30 y 10:45 a. m. en el Santuario.", href: "/ministerios/ingles", cta: "Servicios en inglés", image: "/images/sanctuary.jpg" },
];

export default function ImNewPage() {
  const p = getPage("im-new");
  const home = getHome();
  return (
    <>
      <PageHeader eyebrow="Soy nuevo" title={p.title} intro={p.intro} crumbs={[{ label: "Nosotros", href: "/nosotros" }, { label: "Soy nuevo" }]} image="/images/welcome.jpg">
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="#plan" variant="accent" icon="arrow-right">Avísanos que vienes</ButtonLink>
          <DirectionsButton variant="inverse-outline" />
        </div>
      </PageHeader>

      <section id="service-times" aria-labelledby="times" className="section-pad scroll-mt-24">
        <div className="container-page grid gap-12 lg:grid-cols-[1fr_2fr]">
          <div>
            <h2 id="times" className="text-h2">Cuándo nos reunimos</h2>
            <p className="mt-4 text-stone">Te recomendamos llegar 15 minutos antes para estacionarte, tomar un café y registrar a tus hijos.</p>
          </div>
          <ServiceTimesList />
        </div>
      </section>

      <section aria-labelledby="expect" className="bg-sand section-pad">
        <div className="container-page">
          <h2 id="expect" className="text-h2">Qué esperar</h2>
          <ol className="mt-10 grid gap-8 md:grid-cols-3">
            {home.welcome.expectations.map((x, i) => (
              <li key={x.title} className="rounded-md bg-paper p-7">
                <span className="tabular font-display text-4xl text-accent-ink" aria-hidden="true">0{i + 1}</span>
                <h3 className="mt-3 text-h3">{x.title}</h3>
                <p className="mt-2 text-stone">{x.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="where" className="section-pad">
        <div className="container-page">
          <h2 id="where" className="text-h2">A dónde ir</h2>
          <div className="mt-10 grid gap-8 md:grid-cols-2">
            {whereToGo.map((w) => (
              <article key={w.title} className="grid gap-5 sm:grid-cols-[10rem_1fr]">
                <div className="relative aspect-square overflow-hidden rounded-md"><Image src={w.image} alt="" fill sizes="160px" className="object-cover" /></div>
                <div>
                  <h3 className="text-h3">{w.title}</h3>
                  <p className="mt-2 text-stone">{w.text}</p>
                  <Link href={w.href} className="mt-3 inline-flex items-center gap-1.5 font-semibold text-accent-ink hover:text-ink">{w.cta} <Icon name="arrow-right" size={16} /></Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="directions" className="bg-sand section-pad">
        <div className="container-page grid gap-12 lg:grid-cols-2">
          <div>
            <h2 id="directions" className="text-h2">Cómo llegar</h2>
            <p className="mt-4 mb-8 text-stone">Hay estacionamiento gratuito en el lugar, con espacios para visitantes y accesibles cerca del santuario.</p>
            <Faq items={getVisitFaq()} />
          </div>
          <MapEmbed />
        </div>
      </section>

      <section id="plan" aria-labelledby="plan-title" className="section-pad scroll-mt-24">
        <div className="container-page grid gap-12 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <h2 id="plan-title" className="text-h2">Planea tu visita</h2>
            <p className="mt-4 text-lead text-stone">Avísanos que vienes y estaremos listos para recibirte, con un lugar de estacionamiento reservado, ayuda con el registro de tus hijos y alguien que responda tus preguntas.</p>
          </div>
          <div className="rounded-lg border border-line bg-white p-6 sm:p-10">
            <Form def={forms.visit} privacyNote="Solo usaremos estos datos para recibirte. Consulta nuestra política de privacidad." />
          </div>
        </div>
      </section>
    </>
  );
}
