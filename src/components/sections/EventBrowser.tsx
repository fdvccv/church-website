"use client";

import { useMemo, useState } from "react";
import { EventCard } from "@/components/cards/EventCard";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { EmptyState } from "@/components/ui/States";
import { addDays } from "@/lib/dates";
import type { ChurchEvent } from "@/lib/schemas";

const RANGES = [
  { value: "all", label: "Any date" },
  { value: "7", label: "Next 7 days" },
  { value: "30", label: "Next 30 days" },
  { value: "90", label: "Next 3 months" },
] as const;

/** Search + category + date-range filtering for the upcoming events list. */
export function EventBrowser({ events, today }: { events: ChurchEvent[]; today: string }) {
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [range, setRange] = useState<string>("all");
  const categories = [...new Set(events.map((e) => e.category))].sort();

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    const end = range === "all" ? null : addDays(today, Number(range));
    return events.filter((e) =>
      (!category || e.category === category) &&
      (!end || e.startDate <= end) &&
      (!term || [e.title, e.summary, e.location, e.category, e.body].join(" ").toLowerCase().includes(term)));
  }, [events, q, category, range, today]);

  const reset = () => { setQ(""); setCategory(""); setRange("all"); };

  return (
    <div>
      <form role="search" aria-label="Filter events" onSubmit={(e) => e.preventDefault()} className="mb-10 grid gap-4 rounded-md border border-line bg-white p-5 md:grid-cols-[2fr_1fr_1fr]">
        <div>
          <label htmlFor="ev-q" className="mb-1.5 block text-sm font-semibold">Search events</label>
          <div className="relative">
            <Icon name="search" size={18} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-stone" />
            <input id="ev-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. Christmas, retreat" className="h-11 w-full rounded-sm border border-line pr-3 pl-10 focus:border-ink focus:outline-none" />
          </div>
        </div>
        <div>
          <label htmlFor="ev-cat" className="mb-1.5 block text-sm font-semibold">Category</label>
          <select id="ev-cat" value={category} onChange={(e) => setCategory(e.target.value)} className="h-11 w-full rounded-sm border border-line bg-white px-3">
            <option value="">All categories</option>
            {categories.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="ev-range" className="mb-1.5 block text-sm font-semibold">When</label>
          <select id="ev-range" value={range} onChange={(e) => setRange(e.target.value)} className="h-11 w-full rounded-sm border border-line bg-white px-3">
            {RANGES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
          </select>
        </div>
      </form>
      <p role="status" aria-live="polite" className="mb-6 text-sm text-stone">{results.length} upcoming {results.length === 1 ? "event" : "events"}</p>
      {results.length ? (
        <ul className="grid gap-6">
          {results.map((e) => <li key={e.slug}><EventCard event={e} layout="horizontal" headingLevel="h2" /></li>)}
        </ul>
      ) : (
        <EmptyState title="No events match" action={<Button variant="secondary" onClick={reset}>Clear filters</Button>}>Try a different search or date range.</EmptyState>
      )}
    </div>
  );
}
