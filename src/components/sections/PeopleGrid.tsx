import Image from "next/image";
import type { StaffMember } from "@/lib/schemas";
import { Icon } from "@/components/ui/Icon";
import { PlaceholderBadge } from "@/components/ui/States";

/** Initials for the photo placeholder: from the name when known, otherwise from the role. */
function initials(p: StaffMember) {
  const source = p.name && p.name !== "Nombre pendiente" ? p.name : p.role;
  return source.split(/\s+/).filter((w) => /^\p{Lu}/u.test(w)).slice(0, 2).map((w) => w[0]).join("");
}

export function PeopleGrid({ people, large = false }: { people: StaffMember[]; large?: boolean }) {
  return (
    <ul className={`grid gap-x-6 gap-y-10 ${large ? "sm:grid-cols-2 lg:grid-cols-3" : "grid-cols-2 md:grid-cols-3 lg:grid-cols-4"}`}>
      {people.map((p) => {
        const placeholder = p.name === "Nombre pendiente";
        return (
          <li key={p.slug}>
            <div className="relative aspect-[4/5] overflow-hidden rounded-md bg-sand-deep">
              {p.photo ? (
                <Image src={p.photo} alt={`Retrato de ${p.name}`} fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover" />
              ) : (
                <div className="grid h-full place-items-center" aria-hidden="true">
                  <span className="font-display text-5xl text-stone">{initials(p)}</span>
                </div>
              )}
            </div>
            <p className="eyebrow mt-4 text-[0.7rem]!">{p.role}</p>
            <h3 className="mt-1 font-display text-xl text-ink">{placeholder ? <PlaceholderBadge>Nombre pendiente</PlaceholderBadge> : p.name}</h3>
            {p.bio ? <p className="mt-2 text-[0.95rem] text-stone">{p.bio}</p> : null}
            {p.email ? <a href={`mailto:${p.email}`} className="mt-2 inline-flex items-center gap-1.5 text-sm text-accent-ink hover:text-ink"><Icon name="mail" size={15} />{p.email}</a> : null}
          </li>
        );
      })}
    </ul>
  );
}
