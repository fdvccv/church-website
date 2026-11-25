import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <section className="section-pad">
      <div className="container-page max-w-2xl text-center">
        <p className="eyebrow">Page not found</p>
        <h1 className="mt-3 text-h1">We couldn&apos;t find that page.</h1>
        <p className="mt-4 text-lead text-stone">It may have moved, or the link may be out of date. Try searching, or start from one of these:</p>
        <form action="/search" role="search" className="mx-auto mt-8 flex max-w-md gap-2">
          <label htmlFor="nf-q" className="sr-only">Search the site</label>
          <input id="nf-q" name="q" type="search" placeholder="Search…" className="h-12 flex-1 rounded-sm border border-line bg-white px-4" />
          <button type="submit" className="h-12 rounded-sm bg-ink px-5 font-semibold text-paper">Search</button>
        </form>
        <ul className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 font-semibold text-accent-ink">
          <li><Link href="/im-new">I&apos;m New</Link></li><li><Link href="/media/teachings">Teachings</Link></li><li><Link href="/events">Events</Link></li><li><Link href="/contact">Contact</Link></li>
        </ul>
        <ButtonLink href="/" className="mt-10">Back to home</ButtonLink>
      </div>
    </section>
  );
}
