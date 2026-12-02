import { OutreachPage } from "@/components/sections/OutreachPage";
import { getPage } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 3600;
export function generateMetadata() {
  const p = getPage("international");
  return pageMetadata({ title: p.title, description: p.intro, path: "/misiones/internacional" });
}

export default function Page() {
  return <OutreachPage pageKey="international" kind="international" image="/images/international.jpg" crumbs={[{ label: "Misiones", href: "/misiones" }, { label: "Misiones internacionales" }]} />;
}
