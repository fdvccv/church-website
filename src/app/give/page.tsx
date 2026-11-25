import { ButtonLink } from "@/components/ui/Button";
import { Faq } from "@/components/ui/Faq";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { getGivingFaq, getHome, getPage, getSite } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { formatAddress, telHref } from "@/lib/utils";

export const metadata = pageMetadata({ title: "Give", description: "Give online through our secure giving partner, in person, or by mail.", path: "/give" });

export default function GivePage() {
  const p = getPage("give");
  const site = getSite();
  const giving = getHome().giving;
  return (
    <>
      <PageHeader title={p.title} intro={p.intro} crumbs={[{ label: "Give" }]} image="/images/bible-study.jpg" />
      <section className="section-pad">
        <div className="container-page grid gap-14 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <blockquote className="border-l-2 border-accent pl-5">
              <p className="font-display text-2xl text-navy italic md:text-3xl">“{giving.verse}”</p>
              <footer className="mt-2 text-sm font-semibold text-accent-ink">{giving.verseRef}</footer>
            </blockquote>
            <p className="mt-8 text-lead text-stone">{giving.text}</p>
            <h2 className="mt-12 text-h2">Ways to give</h2>
            <ul className="mt-6 space-y-5">
              <li className="flex gap-4"><Icon name="globe" size={22} className="mt-1 shrink-0 text-accent-ink" /><div><h3 className="font-sans font-semibold">Online</h3><p className="text-stone">One-time or recurring gifts through our secure giving provider.</p></div></li>
              <li className="flex gap-4"><Icon name="heart" size={22} className="mt-1 shrink-0 text-accent-ink" /><div><h3 className="font-sans font-semibold">In person</h3><p className="text-stone">Offering boxes are located at each Sanctuary entrance during every service.</p></div></li>
              <li className="flex gap-4"><Icon name="mail" size={22} className="mt-1 shrink-0 text-accent-ink" /><div><h3 className="font-sans font-semibold">By mail</h3><p className="text-stone">Checks payable to {site.name}, mailed to {formatAddress(site.address)}.</p></div></li>
            </ul>
          </div>
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-lg bg-ink p-8 text-paper sm:p-10">
              <Icon name="heart" size={28} className="text-accent" />
              <h2 className="mt-4 text-h2">Give online</h2>
              {site.givingUrl ? (
                <>
                  <p className="mt-3 text-paper/80">You&apos;ll be taken to {site.givingProviderName || "our giving provider"}&apos;s secure, encrypted site to complete your gift. Card and bank details are never entered on or stored by this website.</p>
                  <ButtonLink href={site.givingUrl} variant="accent" size="lg" className="mt-8 w-full" icon="arrow-up-right">Give securely</ButtonLink>
                </>
              ) : (
                <>
                  <p className="mt-3 text-paper/80">Online giving is being set up. Until it&apos;s ready, please give in person or by mail, or contact the office.</p>
                  <p className="mt-6 rounded-sm border border-accent/50 bg-accent/10 px-4 py-3 text-sm text-paper">Church staff: add the giving provider&apos;s URL in the CMS (Site Settings → Giving URL) to enable this button.</p>
                  <ButtonLink href={telHref(site.phone)} variant="inverse-outline" className="mt-6 w-full" icon="phone">Call the office</ButtonLink>
                </>
              )}
            </div>
            {site.givingStatementEmail ? <p className="mt-5 text-sm text-stone">Need a giving statement? Email <a href={`mailto:${site.givingStatementEmail}`} className="font-semibold text-accent-ink">{site.givingStatementEmail}</a>.</p> : null}
          </aside>
        </div>
      </section>
      <section aria-labelledby="faq" className="bg-sand section-pad">
        <div className="container-page max-w-3xl">
          <h2 id="faq" className="mb-8 text-h2">Giving FAQ</h2>
          <Faq items={getGivingFaq()} />
        </div>
      </section>
    </>
  );
}
