import { OutreachPage } from "@/components/sections/OutreachPage";
import { getPage } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 3600;
export function generateMetadata() {
  const p = getPage("resources");
  return pageMetadata({ title: p.title, description: p.intro, path: "/comunidad/recursos" });
}

export default function Page() {
  return <OutreachPage pageKey="resources" kind="resource" crumbs={[{ label: "Comunidad", href: "/comunidad" }, { label: "Recursos de la iglesia" }]} />;
}
