import Image from "next/image";
import type { ReactNode } from "react";
import { Breadcrumbs, type Crumb } from "./Breadcrumbs";

/**
 * Inner-page header. With an image: full-bleed photo with navy scrim.
 * Without: quiet sand band. Always renders the page's single <h1>.
 */
export function PageHeader({
  title,
  intro,
  eyebrow,
  crumbs,
  image,
  imageAlt = "",
  children,
}: {
  title: string;
  intro?: string;
  eyebrow?: string;
  crumbs: Crumb[];
  image?: string;
  imageAlt?: string;
  children?: ReactNode;
}) {
  if (image) {
    return (
      <header className="relative isolate overflow-hidden bg-ink text-paper">
        <Image src={image} alt={imageAlt} fill priority sizes="100vw" className="-z-10 object-cover opacity-45" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/60 to-ink/20" aria-hidden="true" />
        <div className="container-page pt-14 pb-16 md:pt-20 md:pb-24">
          <Breadcrumbs items={crumbs} invert />
          {eyebrow ? <p className="eyebrow mb-3 text-accent!">{eyebrow}</p> : null}
          <h1 className="max-w-3xl text-h1">{title}</h1>
          {intro ? <p className="mt-5 max-w-2xl text-lead text-paper/85">{intro}</p> : null}
          {children ? <div className="mt-8">{children}</div> : null}
        </div>
      </header>
    );
  }
  return (
    <header className="border-b border-line bg-sand">
      <div className="container-page pt-12 pb-12 md:pt-16 md:pb-16">
        <Breadcrumbs items={crumbs} />
        {eyebrow ? <p className="eyebrow mb-3">{eyebrow}</p> : null}
        <h1 className="max-w-3xl text-h1 text-ink">{title}</h1>
        {intro ? <p className="mt-5 max-w-2xl text-lead text-stone">{intro}</p> : null}
        {children ? <div className="mt-8">{children}</div> : null}
      </div>
    </header>
  );
}
