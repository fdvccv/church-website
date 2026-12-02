import { SectionOverview } from "@/components/sections/SectionOverview";
import { getPage } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Comunidad", description: "Ministerios de apoyo, cuidado, oración y recursos de la iglesia para cada etapa de la vida.", path: "/comunidad" });

export default function CommunityPage() {
  const p = getPage("community");
  return (
    <SectionOverview title={p.title} intro={p.intro} crumbs={[{ label: "Comunidad" }]} image="/images/dinner.jpg" links={[
      { href: "/comunidad/apoyo", title: "Ministerios de apoyo", summary: "Apoyo en el duelo, ministerio de restauración y referencias de consejería bíblica.", image: "/images/reach-hands.jpg", eyebrow: "Cuidado" },
      { href: "/comunidad/recursos", title: "Recursos de la iglesia", summary: "Bautismo, presentación de niños y membresía.", image: "/images/family-beach.jpg", eyebrow: "Siguientes pasos" },
      { href: "/oracion", title: "Peticiones de oración", summary: "Comparte una petición confidencial con nuestro equipo pastoral de oración.", image: "/images/prayer-hands.jpg", eyebrow: "Oración" },
      { href: "/misiones/compasion", title: "Alimentos y ayuda práctica", summary: "Despensa semanal, cadena de comidas y ministerio en residencias.", image: "/images/volunteers-boxes.jpg", eyebrow: "Compasión" },
      { href: "/eventos/recurrentes", title: "Grupos semanales", summary: "Reuniones de oración, estudios y grupos de apoyo durante la semana.", image: "/images/men.jpg", eyebrow: "Comunidad" },
      { href: "/contacto", title: "Habla con un pastor", summary: "Comunícate con la oficina para pedir una conversación o una visita.", image: "/images/coffee.jpg", eyebrow: "Cuidado pastoral" },
    ]} />
  );
}
