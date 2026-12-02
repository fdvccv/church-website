"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import type { NavItem } from "@/config/navigation";
import { Icon } from "@/components/ui/Icon";
import { buttonClasses } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

/**
 * Mobile navigation drawer built on the native <dialog> element, which gives
 * us a focus trap, Escape-to-close, inert background and top-layer stacking
 * for free. Sections expand with disclosure buttons.
 */
export function MobileNav({ items, serviceSummary }: { items: NavItem[]; serviceSummary: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const pathname = usePathname();
  const id = useId();

  const open = () => {
    dialogRef.current?.showModal();
    setIsOpen(true);
  };
  const close = () => dialogRef.current?.close();

  useEffect(() => {
    close();
  }, [pathname]);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    const onClose = () => setIsOpen(false);
    d.addEventListener("close", onClose);
    return () => d.removeEventListener("close", onClose);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = isOpen ? "hidden" : "";
  }, [isOpen]);

  return (
    <div className="xl:hidden">
      <button
        type="button"
        onClick={open}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        className="grid h-11 w-11 place-items-center rounded-sm text-ink hover:bg-sand"
      >
        <Icon name="menu" size={24} />
        <span className="sr-only">Abrir menú</span>
      </button>

      <dialog
        ref={dialogRef}
        aria-label="Menú del sitio"
        className="m-0 ml-auto h-dvh max-h-none w-full max-w-md bg-paper p-0 text-ink backdrop:bg-ink/50 open:motion-safe:animate-[drawer-in_220ms_var(--ease-out)]"
        onClick={(e) => { if (e.target === dialogRef.current) close(); }}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-line px-5 py-3">
            <span className="font-display text-lg">Menú</span>
            <button type="button" onClick={close} className="grid h-11 w-11 place-items-center rounded-sm hover:bg-sand">
              <Icon name="x" size={24} />
              <span className="sr-only">Cerrar menú</span>
            </button>
          </div>

          <nav aria-label="Principal" className="flex-1 overflow-y-auto px-5 py-3">
            <form action="/buscar" role="search" className="mb-4 flex items-center gap-2 rounded-sm border border-line bg-white px-3">
              <Icon name="search" size={18} className="text-stone" />
              <label htmlFor={`${id}-q`} className="sr-only">Buscar en el sitio</label>
              <input id={`${id}-q`} name="q" type="search" placeholder="Busca enseñanzas, eventos…" className="h-12 w-full bg-transparent text-base outline-none" />
            </form>
            <ul className="divide-y divide-line">
              <li>
                <Link href="/" className="block py-3.5 text-lg font-medium">Inicio</Link>
              </li>
              {items.map((item) => {
                const isExp = expanded === item.href;
                const panel = `${id}${item.href.replace(/\W/g, "-")}`;
                return (
                  <li key={item.href}>
                    <div className="flex items-center justify-between">
                      <Link href={item.href} className="flex-1 py-3.5 text-lg font-medium">{item.label}</Link>
                      {item.groups ? (
                        <button
                          type="button"
                          aria-expanded={isExp}
                          aria-controls={panel}
                          onClick={() => setExpanded(isExp ? null : item.href)}
                          className="grid h-11 w-11 place-items-center rounded-sm hover:bg-sand"
                        >
                          <Icon name="chevron-down" size={20} className={cn("transition-transform", isExp && "rotate-180")} />
                          <span className="sr-only">{`Submenú de ${item.label}`}</span>
                        </button>
                      ) : null}
                    </div>
                    {item.groups ? (
                      <div id={panel} hidden={!isExp} className="pb-3">
                        {item.groups.map((g, gi) => (
                          <div key={gi} className="mb-2">
                            {g.heading ? <p className="eyebrow mt-2 mb-1 text-[0.7rem]!">{g.heading}</p> : null}
                            <ul>
                              {g.links.map((l) => (
                                <li key={l.href}>
                                  <Link href={l.href} aria-current={pathname === l.href ? "page" : undefined} className="block rounded-sm py-2.5 pl-3 text-[1.02rem] text-stone hover:bg-sand hover:text-ink aria-[current=page]:text-accent-ink">
                                    {l.label}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="space-y-3 border-t border-line bg-sand px-5 py-5">
            <p className="text-sm text-stone">{serviceSummary}</p>
            <div className="grid grid-cols-2 gap-3">
              <Link href="/soy-nuevo" className={buttonClasses("secondary", "md")}>Planear visita</Link>
              <Link href="/ofrendar" className={buttonClasses("primary", "md")}>Ofrendar</Link>
            </div>
          </div>
        </div>
      </dialog>
    </div>
  );
}
