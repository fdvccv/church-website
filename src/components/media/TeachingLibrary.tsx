"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { TeachingCard, type TeachingCardData } from "@/components/cards/TeachingCard";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { EmptyState } from "@/components/ui/States";

const PAGE = 9;
type Option = { value: string; label: string };
type Filters = { q: string; speaker: string; series: string; book: string; topic: string; sort: "newest" | "oldest" };
const empty: Filters = { q: "", speaker: "", series: "", book: "", topic: "", sort: "newest" };

/**
 * Client-side search and filtering over the teaching archive (sent from the
 * server as plain data). Filters are mirrored in the URL so results can be
 * bookmarked and shared, e.g. /media/teachings?series=romans
 */
export function TeachingLibrary({ teachings, speakers, series, books, topics }: { teachings: TeachingCardData[]; speakers: Option[]; series: Option[]; books: string[]; topics: string[] }) {
  const params = useSearchParams();
  const [f, setF] = useState<Filters>(() => ({
    q: params.get("q") ?? "",
    speaker: params.get("speaker") ?? "",
    series: params.get("series") ?? "",
    book: params.get("book") ?? "",
    topic: params.get("topic") ?? "",
    sort: params.get("sort") === "oldest" ? "oldest" : "newest",
  }));
  const [visible, setVisible] = useState(PAGE);

  useEffect(() => {
    const sp = new URLSearchParams();
    (Object.keys(f) as (keyof Filters)[]).forEach((k) => { if (f[k] && !(k === "sort" && f[k] === "newest")) sp.set(k, f[k]); });
    const qs = sp.toString();
    window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
    setVisible(PAGE);
  }, [f]);

  const results = useMemo(() => {
    const term = f.q.trim().toLowerCase();
    const out = teachings.filter((t) =>
      (!f.speaker || t.speaker === f.speaker) &&
      (!f.series || t.series === f.series) &&
      (!f.book || t.scripture.book === f.book) &&
      (!f.topic || t.topics.includes(f.topic)) &&
      (!term || [t.title, t.summary, t.scripture.reference, t.speakerName, t.seriesTitle, ...t.topics].join(" ").toLowerCase().includes(term)));
    return f.sort === "oldest" ? [...out].reverse() : out;
  }, [teachings, f]);

  const set = (k: keyof Filters) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF((x) => ({ ...x, [k]: e.target.value }));
  const active = (Object.keys(f) as (keyof Filters)[]).filter((k) => k !== "sort" && f[k]).length;

  const select = (id: keyof Filters, label: string, opts: Option[]) => (
    <div>
      <label htmlFor={`f-${id}`} className="mb-1.5 block text-sm font-semibold text-ink">{label}</label>
      <select id={`f-${id}`} value={f[id]} onChange={set(id)} className="h-11 w-full rounded-sm border border-line bg-white px-3 text-[0.95rem] focus:border-ink focus:outline-none">
        <option value="">{id === "sort" ? "" : "Todos"}</option>
        {opts.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );

  return (
    <div>
      <form role="search" onSubmit={(e) => e.preventDefault()} className="mb-10 rounded-md border border-line bg-white p-5 md:p-6" aria-label="Filtrar enseñanzas">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
          <div className="md:col-span-2">
            <label htmlFor="f-q" className="mb-1.5 block text-sm font-semibold text-ink">Buscar</label>
            <div className="relative">
              <Icon name="search" size={18} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-stone" />
              <input id="f-q" type="search" value={f.q} onChange={set("q")} placeholder="Título, pasaje, tema…" className="h-11 w-full rounded-sm border border-line pr-3 pl-10 text-[0.95rem] focus:border-ink focus:outline-none" />
            </div>
          </div>
          {select("series", "Serie", series)}
          {select("book", "Libro", books.map((b) => ({ value: b, label: b })))}
          {select("speaker", "Predicador", speakers)}
          {select("topic", "Tema", topics.map((t) => ({ value: t, label: t })))}
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <p role="status" aria-live="polite" className="text-sm text-stone">{results.length} {results.length === 1 ? "enseñanza" : "enseñanzas"}{active ? ` · ${active} ${active > 1 ? "filtros aplicados" : "filtro aplicado"}` : ""}</p>
          <div className="flex items-center gap-4">
            {active ? <button type="button" onClick={() => setF(empty)} className="text-sm font-semibold text-accent-ink underline underline-offset-4">Borrar filtros</button> : null}
            <label htmlFor="f-sort" className="text-sm font-semibold text-ink">Ordenar</label>
            <select id="f-sort" value={f.sort} onChange={set("sort")} className="h-10 rounded-sm border border-line bg-white px-2 text-sm">
              <option value="newest">Más recientes</option>
              <option value="oldest">Más antiguas</option>
            </select>
          </div>
        </div>
      </form>

      {results.length ? (
        <>
          <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {results.slice(0, visible).map((t) => <li key={t.slug}><TeachingCard teaching={t} headingLevel="h2" /></li>)}
          </ul>
          {visible < results.length ? (
            <div className="mt-12 text-center">
              <Button variant="secondary" onClick={() => setVisible((v) => v + PAGE)}>Cargar más ({results.length - visible} restantes)</Button>
            </div>
          ) : null}
        </>
      ) : (
        <EmptyState title="Ninguna enseñanza coincide con estos filtros" action={<Button variant="secondary" onClick={() => setF(empty)}>Borrar filtros</Button>}>
          Prueba quitar un filtro o buscar un libro de la Biblia.
        </EmptyState>
      )}
    </div>
  );
}
