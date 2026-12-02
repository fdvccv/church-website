import { OutreachPage } from "@/components/sections/OutreachPage";
import { getPage } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 3600;
export function generateMetadata() {
  const p = getPage("local-outreach");
  return pageMetadata({ title: p.title, description: p.intro, path: "/misiones/alcance-local" });
}

export default function Page() {
  return <OutreachPage pageKey="local-outreach" kind="local" image="/images/friends-sunset.jpg" crumbs={[{ label: "Misiones", href: "/misiones" }, { label: "Alcance local" }]} />;
}
