import Image from "next/image";
import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { Prose } from "@/components/ui/Prose";
import { Icon } from "@/components/ui/Icon";
import { getBeliefs, getPage } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

const page = () => getPage("about");
export const metadata = pageMetadata({ title: "About Us", description: "Who we are, what we believe, and the people who lead our church.", path: "/about" });

const links = [
  { href: "/im-new", title: "I'm New", text: "Plan your first visit and know what to expect.", image: "/images/welcome.jpg" },
  { href: "/about/beliefs", title: "Our Beliefs", text: "The convictions that shape our teaching and life.", image: "/images/bible-open.jpg" },
  { href: "/about/leadership", title: "Leadership", text: "The pastors and elders who shepherd the church.", image: "/images/men.jpg" },
  { href: "/about/staff", title: "Staff", text: "Who to contact for each area of ministry.", image: "/images/gathering-hall.jpg" },
  { href: "/about/church-information", title: "Church Information", text: "Campus, parking, accessibility and office hours.", image: "/images/sanctuary.jpg" },
  { href: "/contact", title: "Contact", text: "Questions, prayer, or a conversation with a pastor.", image: "/images/coffee.jpg" },
];

export default function AboutPage() {
  const p = page();
  const beliefs = getBeliefs();
  return (
    <>
      <PageHeader title={p.title} intro={p.intro} crumbs={[{ label: "About" }]} image="/images/sanctuary.jpg" />
      <section className="section-pad">
        <div className="container-page grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
          <div>
            <p className="eyebrow mb-3">Our story</p>
            <h2 className="text-h2">Ordinary people, an extraordinary God.</h2>
          </div>
          <Prose markdown={p.body} className="text-lead" />
        </div>
      </section>
      <section aria-labelledby="pillars" className="bg-sand section-pad">
        <div className="container-page">
          <h2 id="pillars" className="text-h2">What shapes us</h2>
          <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {beliefs.pillars.map((x) => (
              <li key={x.title} className="border-t-2 border-accent pt-5">
                <h3 className="text-h3">{x.title}</h3>
                <p className="mt-2 text-stone">{x.text}</p>
                <p className="mt-3 text-sm font-semibold text-accent-ink">{x.ref}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section aria-labelledby="explore" className="section-pad">
        <div className="container-page">
          <h2 id="explore" className="text-h2">Get to know us</h2>
          <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="group flex h-full items-center gap-5 rounded-md border border-line bg-white p-4 transition-shadow hover:shadow-sm">
                  <span className="relative h-20 w-20 shrink-0 overflow-hidden rounded-sm"><Image src={l.image} alt="" fill sizes="80px" className="object-cover" /></span>
                  <span>
                    <span className="flex items-center gap-1.5 font-display text-xl text-ink group-hover:underline underline-offset-4">{l.title} <Icon name="arrow-right" size={16} /></span>
                    <span className="mt-1 block text-[0.95rem] text-stone">{l.text}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
