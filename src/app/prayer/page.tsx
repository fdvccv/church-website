import { Form } from "@/components/forms/Form";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { getPage, getSite } from "@/lib/content";
import { forms } from "@/lib/forms/definitions";
import { pageMetadata } from "@/lib/seo";
import { telHref } from "@/lib/utils";

export const metadata = pageMetadata({ title: "Prayer Requests", description: "Share a confidential prayer request with our pastoral prayer team.", path: "/prayer" });

export default function PrayerPage() {
  const p = getPage("prayer");
  const site = getSite();
  return (
    <>
      <PageHeader title={p.title} intro={p.intro} crumbs={[{ label: "Community", href: "/community" }, { label: "Prayer Requests" }]} image="/images/prayer-hands.jpg" />
      <section className="section-pad">
        <div className="container-page grid gap-12 lg:grid-cols-[1fr_1.5fr]">
          <aside className="space-y-6">
            <blockquote className="border-l-2 border-accent pl-5">
              <p className="font-display text-2xl italic text-navy">“Do not be anxious about anything, but in everything by prayer and supplication with thanksgiving let your requests be made known to God.”</p>
              <footer className="mt-2 text-sm font-semibold text-accent-ink">Philippians 4:6</footer>
            </blockquote>
            <div className="rounded-md bg-sand p-5">
              <h2 className="flex items-center gap-2 font-sans text-base font-semibold text-ink"><Icon name="info" size={18} /> Your privacy</h2>
              <p className="mt-2 text-[0.95rem] text-stone">Requests are delivered privately to our pastoral prayer team. They are never published on this website or shared publicly.</p>
            </div>
            {site.prayerLine ? (
              <div className="rounded-md border border-line bg-white p-5">
                <h2 className="font-sans text-base font-semibold text-ink">Evening prayer line</h2>
                <p className="mt-1 text-stone">Speak with someone after office hours: <a href={telHref(site.prayerLine)} className="font-semibold text-ink">{site.prayerLine}</a></p>
              </div>
            ) : null}
            <div className="rounded-md border border-danger/30 bg-danger-soft p-5">
              <h2 className="font-sans text-base font-semibold text-ink">In crisis?</h2>
              <p className="mt-1 text-[0.95rem] text-ink">If you or someone else is in danger, call <a href="tel:911" className="font-semibold underline">911</a>. For the Suicide &amp; Crisis Lifeline, call or text <a href="tel:988" className="font-semibold underline">988</a>.</p>
            </div>
          </aside>
          <div className="rounded-lg border border-line bg-white p-6 sm:p-10">
            <h2 className="mb-6 text-h3">{forms.prayer.title}</h2>
            <Form def={forms.prayer} privacyNote="Confidential: read only by our pastoral prayer team." />
          </div>
        </div>
      </section>
    </>
  );
}
