import type { Contact } from "@/lib/schemas";
import { Icon } from "@/components/ui/Icon";
import { telHref } from "@/lib/utils";

export function ContactBlock({ contact, title = "Contacto" }: { contact: Contact; title?: string }) {
  if (!contact.name && !contact.email && !contact.phone) return null;
  return (
    <div className="rounded-md border border-line bg-white p-5">
      <h3 className="font-sans text-sm font-semibold tracking-[0.12em] text-stone uppercase">{title}</h3>
      {contact.name ? <p className="mt-2 font-semibold text-ink">{contact.name}</p> : null}
      {contact.role ? <p className="text-sm text-stone">{contact.role}</p> : null}
      <ul className="mt-3 space-y-1.5 text-[0.95rem]">
        {contact.email ? <li><a href={`mailto:${contact.email}`} className="inline-flex items-center gap-2 text-accent-ink hover:text-ink"><Icon name="mail" size={16} />{contact.email}</a></li> : null}
        {contact.phone ? <li><a href={telHref(contact.phone)} className="inline-flex items-center gap-2 text-accent-ink hover:text-ink"><Icon name="phone" size={16} />{contact.phone}</a></li> : null}
      </ul>
    </div>
  );
}
