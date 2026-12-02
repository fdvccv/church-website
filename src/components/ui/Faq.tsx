import { Icon } from "./Icon";

/** FAQ accordion built on native <details>/<summary>: keyboard and screen-reader accessible with no JS. */
export function Faq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((it) => (
        <details key={it.q} className="group py-1">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold text-ink marker:hidden [&::-webkit-details-marker]:hidden">
            {it.q}
            <Icon name="chevron-down" size={20} className="shrink-0 text-stone transition-transform group-open:rotate-180" />
          </summary>
          <p className="pb-5 text-stone">{it.a}</p>
        </details>
      ))}
    </div>
  );
}
