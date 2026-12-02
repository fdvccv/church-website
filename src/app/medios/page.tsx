import Image from "next/image";
import Link from "next/link";
import { TeachingCard, toCardData } from "@/components/cards/TeachingCard";
import { Icon, type IconName } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";
import { getAllSeries, getPage, getSpeakers, getTeachings } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 3600;
export const metadata = pageMetadata({ title: "Medios", description: "Enseñanza bíblica, transmisiones en vivo, alabanza y recursos de medios.", path: "/medios" });

const tiles: { href: string; title: string; text: string; icon: IconName; image: string }[] = [
  { href: "/medios/ultima-ensenanza", title: "Última enseñanza", text: "El mensaje de esta semana", icon: "play", image: "/images/bible-study.jpg" },
  { href: "/medios/ensenanzas", title: "Biblioteca de enseñanzas", text: "Busca cualquier enseñanza", icon: "book", image: "/images/bible-open.jpg" },
  { href: "/medios/en-vivo", title: "En vivo", text: "Mira los servicios en línea", icon: "radio", image: "/images/worship.jpg" },
  { href: "/medios/alabanza", title: "Alabanza", text: "Nuestro ministerio de alabanza", icon: "heart", image: "/images/worship-dark.jpg" },
  { href: "/medios/recursos", title: "Recursos de medios", text: "Pódcast, app y más", icon: "headphones", image: "/images/microphone.jpg" },
];

export default async function MediaPage() {
  const p = getPage("media");
  const [teachings, speakers, series] = await Promise.all([getTeachings(), getSpeakers(), getAllSeries()]);
  return (
    <>
      <PageHeader title={p.title} intro={p.intro} crumbs={[{ label: "Medios" }]} />
      <section className="section-pad">
        <div className="container-page">
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {tiles.map((t) => (
              <li key={t.href}>
                <Link href={t.href} className="group relative flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-md bg-ink p-5 text-paper sm:aspect-[3/4]">
                  <Image src={t.image} alt="" fill sizes="(min-width:1024px) 20vw, 50vw" className="object-cover opacity-55 transition duration-500 group-hover:scale-105 group-hover:opacity-45" />
                  <span className="absolute inset-0 bg-gradient-to-t from-ink/90 to-transparent" aria-hidden="true" />
                  <span className="relative">
                    <Icon name={t.icon} size={22} className="mb-3 text-accent" />
                    <span className="block font-display text-2xl">{t.title}</span>
                    <span className="block text-sm text-paper/75">{t.text}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="bg-sand section-pad">
        <div className="container-page">
          <SectionHeading title="Enseñanzas recientes" action={<ButtonLink href="/medios/ensenanzas" variant="secondary" icon="arrow-right">Biblioteca de enseñanzas</ButtonLink>} />
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">{teachings.slice(0, 6).map((t) => <TeachingCard key={t.slug} teaching={toCardData(t, speakers, series)} />)}</div>
        </div>
      </section>
    </>
  );
}
