import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";

/** Generic image + title + summary card (serving opportunities, outreach, community resources). */
export function ImageCard({
  href,
  image,
  imageAlt,
  eyebrow,
  title,
  summary,
  meta,
  cta = "Conocer más",
  headingLevel = "h3",
}: {
  href: string;
  image: string;
  imageAlt: string;
  eyebrow?: string;
  title: string;
  summary: string;
  meta?: string;
  cta?: string;
  headingLevel?: "h2" | "h3";
}) {
  const H = headingLevel;
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-md border border-line bg-white transition-shadow duration-300 hover:shadow-sm">
      <div className="relative aspect-[16/10] overflow-hidden bg-sand-deep">
        <Image src={image} alt={imageAlt} fill sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
      </div>
      <div className="flex flex-1 flex-col p-5 md:p-6">
        {eyebrow ? <p className="eyebrow text-[0.7rem]!">{eyebrow}</p> : null}
        <H className="mt-1.5 font-display text-[1.35rem] leading-snug text-ink">
          <Link href={href} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none group-focus-within:underline underline-offset-4">{title}</Link>
        </H>
        <p className="mt-2 text-[0.95rem] text-stone">{summary}</p>
        {meta ? <p className="mt-3 flex items-start gap-2 text-sm text-stone"><Icon name="clock" size={16} className="mt-0.5 shrink-0" />{meta}</p> : null}
        <span className="mt-auto inline-flex items-center gap-1.5 pt-4 font-semibold text-accent-ink group-hover:text-ink" aria-hidden="true">
          {cta} <Icon name="arrow-right" size={17} />
        </span>
      </div>
    </article>
  );
}
