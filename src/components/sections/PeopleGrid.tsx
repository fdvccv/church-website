import Image from "next/image";
import type { StaffMember } from "@/lib/schemas";
import { Icon } from "@/components/ui/Icon";
import { PlaceholderBadge } from "@/components/ui/States";

function initials(role: string) {
  return role.split(/\s+/).filter((w) => /^[A-Z]/.test(w)).slice(0, 2).map((w) => w[0]).join("");
}

export function PeopleGrid({ people, large = false }: { people: StaffMember[]; large?: boolean }) {
  return (
    <ul className={`grid gap-x-6 gap-y-10 ${large ? "sm:grid-cols-2 lg:grid-cols-3" : "grid-cols-2 md:grid-cols-3 lg:grid-cols-4"}`}>
      {people.map((p) => {
        const placeholder = p.name === "Name to be provided";
        return (
          <li key={p.slug}>
            <div className="relative aspect-[4/5] overflow-hidden rounded-md bg-sand-deep">
              {p.photo ? (
                <Image src={p.photo} alt={`Portrait of ${p.name}`} fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover" />
              ) : (
                <div className="grid h-full place-items-center" aria-hidden="true">
                  <span className="font-display text-5xl text-stone">{initials(p.role)}</span>
                </div>
              )}
            </div>
            <p className="eyebrow mt-4 text-[0.7rem]!">{p.role}</p>
            <h3 className="mt-1 font-display text-xl text-ink">{placeholder ? <PlaceholderBadge>Name to be provided</PlaceholderBadge> : p.name}</h3>
            {p.bio ? <p className="mt-2 text-[0.95rem] text-stone">{p.bio}</p> : null}
            {p.email ? <a href={`mailto:${p.email}`} className="mt-2 inline-flex items-center gap-1.5 text-sm text-accent-ink hover:text-ink"><Icon name="mail" size={15} />{p.email}</a> : null}
          </li>
        );
      })}
    </ul>
  );
}
