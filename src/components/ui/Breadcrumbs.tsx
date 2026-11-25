import Link from "next/link";
import { Icon } from "./Icon";
import { JsonLd } from "../seo/JsonLd";
import { getSite } from "@/lib/content";

export type Crumb = { label: string; href?: string };

export function Breadcrumbs({ items, invert = false }: { items: Crumb[]; invert?: boolean }) {
  const all: Crumb[] = [{ label: "Home", href: "/" }, ...items];
  const site = getSite();
  return (
    <nav aria-label="Breadcrumb" className="mb-6">
      <ol className={`flex flex-wrap items-center gap-1.5 text-sm ${invert ? "text-paper/75" : "text-stone"}`}>
        {all.map((c, i) => {
          const last = i === all.length - 1;
          return (
            <li key={`${c.label}-${i}`} className="flex items-center gap-1.5">
              {c.href && !last ? (
                <Link href={c.href} className={`underline-offset-4 hover:underline ${invert ? "hover:text-paper" : "hover:text-ink"}`}>
                  {c.label}
                </Link>
              ) : (
                <span aria-current={last ? "page" : undefined} className={invert ? "text-paper" : "text-ink"}>
                  {c.label}
                </span>
              )}
              {!last ? <Icon name="chevron-right" size={14} className="opacity-60" /> : null}
            </li>
          );
        })}
      </ol>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: all
            .filter((c) => c.href || true)
            .map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.label, ...(c.href ? { item: new URL(c.href, site.url).toString() } : {}) })),
        }}
      />
    </nav>
  );
}
