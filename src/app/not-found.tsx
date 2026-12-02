import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Página no encontrada", robots: { index: false } };

export default function NotFound() {
  return (
    <section className="section-pad">
      <div className="container-page max-w-2xl text-center">
        <p className="eyebrow">Página no encontrada</p>
        <h1 className="mt-3 text-h1">No pudimos encontrar esa página.</h1>
        <p className="mt-4 text-lead text-stone">Es posible que se haya movido o que el enlace ya no esté vigente. Intenta buscar o comienza desde aquí:</p>
        <form action="/buscar" role="search" className="mx-auto mt-8 flex max-w-md gap-2">
          <label htmlFor="nf-q" className="sr-only">Buscar en el sitio</label>
          <input id="nf-q" name="q" type="search" placeholder="Buscar…" className="h-12 flex-1 rounded-sm border border-line bg-white px-4" />
          <button type="submit" className="h-12 rounded-sm bg-ink px-5 font-semibold text-paper">Buscar</button>
        </form>
        <ul className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 font-semibold text-accent-ink">
          <li><Link href="/soy-nuevo">Soy nuevo</Link></li><li><Link href="/medios/ensenanzas">Enseñanzas</Link></li><li><Link href="/eventos">Eventos</Link></li><li><Link href="/contacto">Contacto</Link></li>
        </ul>
        <ButtonLink href="/" className="mt-10">Volver al inicio</ButtonLink>
      </div>
    </section>
  );
}
