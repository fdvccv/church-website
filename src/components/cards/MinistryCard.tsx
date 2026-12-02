import Image from "next/image";
import Link from "next/link";
import type { Ministry } from "@/lib/schemas";
import { Icon } from "@/components/ui/Icon";

export function MinistryCard({ ministry, headingLevel = "h3" }: { ministry: Ministry; headingLevel?: "h2" | "h3" }) {
  const H = headingLevel;
  return (
    <article className="group relative flex flex-col">
      <div className="relative aspect-[4/3] overflow-hidden rounded-md bg-sand-deep">
        <Image src={ministry.image} alt={ministry.imageAlt} fill sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]" />
      </div>
      <p className="eyebrow mt-5 text-[0.72rem]!">{ministry.audience}</p>
      <H className="mt-1.5 text-h3 text-ink">
        <Link href={`/ministerios/${ministry.slug}`} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none group-focus-within:underline underline-offset-4">
          {ministry.name}
        </Link>
      </H>
      <p className="mt-2 text-stone">{ministry.summary}</p>
      <span className="mt-4 inline-flex items-center gap-1.5 font-semibold text-accent-ink group-hover:text-ink" aria-hidden="true">
        Conocer más <Icon name="arrow-right" size={17} className="transition-transform group-hover:translate-x-0.5" />
      </span>
    </article>
  );
}
