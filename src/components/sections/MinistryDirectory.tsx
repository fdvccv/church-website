"use client";

import { useMemo, useState } from "react";
import { MinistryCard } from "@/components/cards/MinistryCard";
import { Icon } from "@/components/ui/Icon";
import { EmptyState } from "@/components/ui/States";
import type { Ministry } from "@/lib/schemas";
import { cn } from "@/lib/utils";

const GROUPS = ["All", "Adults", "Families & Kids", "Students", "Language & Access"] as const;

export function MinistryDirectory({ ministries }: { ministries: Ministry[] }) {
  const [q, setQ] = useState("");
  const [group, setGroup] = useState<(typeof GROUPS)[number]>("All");

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return ministries.filter(
      (m) =>
        (group === "All" || m.group === group) &&
        (!term || [m.name, m.summary, m.audience, m.body, ...m.groups.map((g) => g.name)].join(" ").toLowerCase().includes(term)),
    );
  }, [q, group, ministries]);

  return (
    <div>
      <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full md:max-w-sm">
          <label htmlFor="ministry-search" className="sr-only">Search ministries</label>
          <Icon name="search" size={18} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-stone" />
          <input id="ministry-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search ministries (e.g. prayer, moms)"
            className="h-12 w-full rounded-sm border border-line bg-white pr-3 pl-10 text-base focus:border-ink focus:outline-none" />
        </div>
        <div role="group" aria-label="Filter by audience" className="flex flex-wrap gap-2">
          {GROUPS.map((g) => (
            <button key={g} type="button" aria-pressed={group === g} onClick={() => setGroup(g)}
              className={cn("min-h-10 rounded-sm border px-3.5 text-sm font-semibold transition-colors", group === g ? "border-ink bg-ink text-paper" : "border-line bg-white text-ink hover:border-stone")}>
              {g}
            </button>
          ))}
        </div>
      </div>
      <p role="status" aria-live="polite" className="sr-only">{filtered.length} ministries shown</p>
      {filtered.length ? (
        <ul className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((m) => <li key={m.slug}><MinistryCard ministry={m} headingLevel="h2" /></li>)}
        </ul>
      ) : (
        <EmptyState title="No ministries match your search" action={<button type="button" onClick={() => { setQ(""); setGroup("All"); }} className="font-semibold text-accent-ink underline underline-offset-4">Clear filters</button>}>
          Try a different word, or contact the office and we&apos;ll help you find the right fit.
        </EmptyState>
      )}
    </div>
  );
}
