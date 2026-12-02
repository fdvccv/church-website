"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { NavItem } from "@/config/navigation";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/utils";

/**
 * Disclosure-pattern navigation (WAI-ARIA APG "disclosure navigation menu").
 * Each top-level item is a real link plus a toggle button that opens a panel.
 * Panels open on click/Enter/Space and on hover (with intent delay), close on
 * Escape (focus returns to the toggle), outside click, or route change.
 */
export function DesktopNav({ items }: { items: NavItem[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pathname = usePathname();

  const close = useCallback(() => setOpen(null), []);

  useEffect(() => close(), [pathname, close]);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        buttons.current[open]?.focus();
        close();
      }
    };
    const onClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) close();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open, close]);

  const hover = (i: number | null) => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => setOpen(i), i === null ? 180 : 90);
  };

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <nav ref={navRef} aria-label="Principal" className="hidden xl:block">
      <ul className="flex items-center gap-0.5 xl:gap-1">
        {items.map((item, i) => {
          const panelId = `nav-panel-${i}`;
          const expanded = open === i;
          const wide = (item.groups?.length ?? 0) > 1;
          return (
            <li key={item.href} className="relative" onMouseEnter={() => hover(i)} onMouseLeave={() => hover(null)}
              onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen((o) => (o === i ? null : o)); }}>
              <div className="flex items-center">
                <Link
                  href={item.href}
                  className={cn(
                    "rounded-sm py-2 pr-0.5 pl-2 text-[0.95rem] font-medium transition-colors hover:text-accent-ink 2xl:pr-1 2xl:pl-3",
                    isActive(item.href) ? "text-accent-ink" : "text-ink",
                  )}
                  aria-current={pathname === item.href ? "page" : undefined}
                >
                  {item.label}
                </Link>
                {item.groups ? (
                  <button
                    ref={(el) => { buttons.current[i] = el; }}
                    type="button"
                    aria-expanded={expanded}
                    aria-controls={panelId}
                    onClick={() => setOpen(expanded ? null : i)}
                    className="grid h-8 w-6 place-items-center rounded-sm text-stone hover:text-ink 2xl:w-7"
                  >
                    <span className="sr-only">{`Submenú de ${item.label}`}</span>
                    <Icon name="chevron-down" size={16} className={cn("transition-transform duration-200", expanded && "rotate-180")} />
                  </button>
                ) : null}
              </div>
              {item.groups ? (
                <div
                  id={panelId}
                  hidden={!expanded}
                  className={cn(
                    "absolute top-full z-50 pt-3",
                    wide ? "left-1/2 -translate-x-1/2" : "left-0",
                  )}
                >
                  <div className={cn("flex overflow-hidden rounded-md border border-line bg-white shadow-lg motion-safe:animate-[menu-in_180ms_var(--ease-out)]", wide ? "w-[44rem]" : item.feature ? "w-[38rem]" : "w-[20rem]")}>
                    <div className={cn("flex-1 p-5", wide && "grid grid-cols-4 gap-5")}>
                      {item.groups.map((g, gi) => (
                        <div key={gi}>
                          {g.heading ? <p className="eyebrow mb-2 text-[0.7rem]!">{g.heading}</p> : null}
                          <ul className="space-y-0.5">
                            {g.links.map((l) => (
                              <li key={l.href}>
                                <Link
                                  href={l.href}
                                  aria-current={pathname === l.href ? "page" : undefined}
                                  className="block rounded-sm px-3 py-2 -mx-3 hover:bg-sand"
                                >
                                  <span className="block text-[0.95rem] font-medium text-ink">{l.label}</span>
                                  {l.description ? <span className="block text-sm text-stone">{l.description}</span> : null}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                      {wide ? (
                        <div className="col-span-4 border-t border-line pt-4">
                          <Link href={item.href} className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent-ink hover:text-ink">
                            {item.overview ?? `Todo en ${item.label}`} <Icon name="arrow-right" size={15} />
                          </Link>
                        </div>
                      ) : null}
                    </div>
                    {item.feature ? (
                      <Link href={item.feature.href} className="group relative flex w-60 shrink-0 flex-col justify-end overflow-hidden bg-ink p-5 text-paper">
                        <Image src={item.feature.image} alt="" fill sizes="240px" className="object-cover opacity-50 transition-transform duration-500 group-hover:scale-105" />
                        <span className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" aria-hidden="true" />
                        <span className="relative">
                          <span className="block font-display text-xl">{item.feature.title}</span>
                          <span className="mt-1 block text-sm text-paper/80">{item.feature.text}</span>
                          <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-accent">{item.feature.cta} <Icon name="arrow-right" size={15} /></span>
                        </span>
                      </Link>
                    ) : null}
                  </div>
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
