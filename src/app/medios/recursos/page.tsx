import { Icon, type IconName } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { PlaceholderBadge } from "@/components/ui/States";
import { getPage, getSite } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Recursos de medios", description: "Pódcast, YouTube, la app de la iglesia y redes sociales.", path: "/medios/recursos" });

export default function ResourcesPage() {
  const p = getPage("media-resources");
  const site = getSite();
  const yt = site.social.find((s) => s.network === "youtube")?.url;
  const items: { title: string; text: string; icon: IconName; href?: string; cta: string }[] = [
    { title: "Pódcast", text: "Cada enseñanza en audio, para escucharla en el camino o mientras caminas.", icon: "podcast", href: site.podcastUrl || site.social.find((s) => s.network === "spotify")?.url, cta: "Escuchar" },
    { title: "YouTube", text: "Servicios completos, transmisiones en vivo y listas de enseñanzas.", icon: "youtube", href: yt, cta: "Ver" },
    { title: "App de la iglesia", text: "Enseñanzas, eventos, ofrendas y notas en un solo lugar.", icon: "globe", href: site.appUrl || undefined, cta: "Descargar la app" },
    { title: "Biblioteca de enseñanzas", text: "Archivo con buscador de todos los mensajes en este sitio.", icon: "book", href: "/medios/ensenanzas", cta: "Explorar" },
  ];
  return (
    <>
      <PageHeader title={p.title} intro={p.intro} crumbs={[{ label: "Medios", href: "/medios" }, { label: "Recursos de medios" }]} />
      <section className="section-pad">
        <div className="container-page">
          <ul className="grid gap-6 sm:grid-cols-2">
            {items.map((it) => (
              <li key={it.title} className="flex gap-5 rounded-md border border-line bg-white p-6">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-sand text-accent-ink"><Icon name={it.icon} size={22} /></span>
                <div>
                  <h2 className="text-h3">{it.title}</h2>
                  <p className="mt-1 text-stone">{it.text}</p>
                  {it.href ? (
                    <a href={it.href} {...(it.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="mt-3 inline-flex items-center gap-1.5 font-semibold text-accent-ink hover:text-ink">
                      {it.cta} <Icon name={it.href.startsWith("http") ? "arrow-up-right" : "arrow-right"} size={16} />
                      {it.href.startsWith("http") ? <span className="sr-only"> (se abre en una pestaña nueva)</span> : null}
                    </a>
                  ) : <p className="mt-3"><PlaceholderBadge>Enlace pendiente de la iglesia</PlaceholderBadge></p>}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
