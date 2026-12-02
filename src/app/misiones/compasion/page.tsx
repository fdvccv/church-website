import { OutreachPage } from "@/components/sections/OutreachPage";
import { getPage } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 3600;
export function generateMetadata() {
  const p = getPage("compassion");
  return pageMetadata({ title: p.title, description: p.intro, path: "/misiones/compasion" });
}

export default function Page() {
  return <OutreachPage pageKey="compassion" kind="compassion" image="/images/volunteers-boxes.jpg" crumbs={[{ label: "Misiones", href: "/misiones" }, { label: "Ministerio de compasión" }]} />;
}
