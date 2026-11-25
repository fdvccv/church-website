import { Icon, type IconName } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { PlaceholderBadge } from "@/components/ui/States";
import { getPage, getSite } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Media Resources", description: "Podcast, YouTube, church app and social media channels.", path: "/media/resources" });

export default function ResourcesPage() {
  const p = getPage("media-resources");
  const site = getSite();
  const yt = site.social.find((s) => s.network === "youtube")?.url;
  const items: { title: string; text: string; icon: IconName; href?: string; cta: string }[] = [
    { title: "Podcast", text: "Every teaching as audio, to listen on your commute or walk.", icon: "podcast", href: site.podcastUrl || site.social.find((s) => s.network === "spotify")?.url, cta: "Listen" },
    { title: "YouTube", text: "Full services, livestreams, and teaching playlists.", icon: "youtube", href: yt, cta: "Watch" },
    { title: "Church App", text: "Teachings, events, giving and notes in one place.", icon: "globe", href: site.appUrl || undefined, cta: "Get the app" },
    { title: "Teaching Library", text: "Searchable archive of every message on this website.", icon: "book", href: "/media/teachings", cta: "Browse" },
  ];
  return (
    <>
      <PageHeader title={p.title} intro={p.intro} crumbs={[{ label: "Media", href: "/media" }, { label: "Media Resources" }]} />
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
                      {it.href.startsWith("http") ? <span className="sr-only"> (opens in a new tab)</span> : null}
                    </a>
                  ) : <p className="mt-3"><PlaceholderBadge>Link to be added by the church</PlaceholderBadge></p>}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
