import { OutreachPage } from "@/components/sections/OutreachPage";
import { getPage } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 3600;
export function generateMetadata() {
  const p = getPage("support");
  return pageMetadata({ title: p.title, description: p.intro, path: "/comunidad/apoyo" });
}

export default function Page() {
  return <OutreachPage pageKey="support" kind="support" crumbs={[{ label: "Comunidad", href: "/comunidad" }, { label: "Ministerios de apoyo" }]} />;
}
