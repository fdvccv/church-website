import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/States";
import { Button } from "@/components/ui/Button";
import { search } from "@/lib/search";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Search", description: "Search teachings, events, ministries and serving opportunities.", path: "/search", noindex: true });

const suggestions = ["Kids", "Romans", "Prayer", "Christmas", "Serve", "Spanish"];

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? "").slice(0, 100).trim();
  const results = q ? await search(q) : [];
  return (
    <>
      <PageHeader title="Search" crumbs={[{ label: "Search" }]}>
        <form action="/search" role="search" className="flex max-w-2xl gap-2">
          <label htmlFor="site-search" className="sr-only">Search the site</label>
          <div className="relative flex-1">
            <Icon name="search" size={20} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-stone" />
            <input id="site-search" name="q" type="search" defaultValue={q} autoFocus={!q} placeholder="Search teachings, events, ministries…" className="h-14 w-full rounded-sm border border-line bg-white pr-4 pl-12 text-lg focus:border-ink focus:outline-none" />
          </div>
          <Button type="submit" size="lg">Search</Button>
        </form>
      </PageHeader>
      <section className="section-pad pt-12!">
        <div className="container-page max-w-4xl">
          {!q ? (
            <div>
              <p className="text-stone">Popular searches:</p>
              <ul className="mt-3 flex flex-wrap gap-2">{suggestions.map((s) => <li key={s}><Link href={`/search?q=${encodeURIComponent(s)}`} className="inline-block rounded-sm border border-line bg-white px-3 py-1.5 font-medium hover:border-ink">{s}</Link></li>)}</ul>
            </div>
          ) : results.length ? (
            <>
              <p role="status" className="mb-6 text-stone">{results.length} {results.length === 1 ? "result" : "results"} for “<span className="font-semibold text-ink">{q}</span>”</p>
              <ol className="divide-y divide-line border-y border-line">
                {results.map((r) => (
                  <li key={r.href} className="py-6">
                    <p className="eyebrow text-[0.7rem]!">{r.type}</p>
                    <h2 className="mt-1 font-display text-2xl"><Link href={r.href} className="text-ink underline-offset-4 hover:underline">{r.title}</Link></h2>
                    {r.meta ? <p className="mt-1 text-sm text-stone">{r.meta}</p> : null}
                    <p className="mt-2 text-stone">{r.excerpt}</p>
                  </li>
                ))}
              </ol>
            </>
          ) : (
            <EmptyState title={`No results for “${q}”`}>Try a different word, a book of the Bible, or browse the <Link href="/media/teachings" className="font-semibold text-accent-ink underline">teaching library</Link>.</EmptyState>
          )}
        </div>
      </section>
    </>
  );
}
