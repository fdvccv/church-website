import type { ReactNode } from "react";
import { Icon } from "./Icon";

export function EmptyState({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="rounded-md border border-dashed border-line bg-white/60 px-6 py-12 text-center">
      <Icon name="info" size={28} className="mx-auto mb-3 text-stone" />
      <p className="font-display text-h3 text-ink">{title}</p>
      {children ? <div className="mx-auto mt-2 max-w-md text-stone">{children}</div> : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}

export function ErrorState({ title = "Algo salió mal", children, action }: { title?: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div role="alert" className="rounded-md border border-danger/30 bg-danger-soft px-6 py-10 text-center">
      <Icon name="alert" size={28} className="mx-auto mb-3 text-danger" />
      <p className="font-display text-h3 text-ink">{title}</p>
      {children ? <div className="mx-auto mt-2 max-w-md text-stone">{children}</div> : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}

export function LoadingState({ label = "Cargando" }: { label?: string }) {
  return (
    <div role="status" aria-live="polite" className="container-page section-pad">
      <span className="sr-only">{label}…</span>
      <div className="animate-pulse space-y-6" aria-hidden="true">
        <div className="h-4 w-32 rounded bg-sand-deep" />
        <div className="h-12 w-2/3 rounded bg-sand-deep" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="space-y-3">
              <div className="aspect-[4/3] rounded-md bg-sand-deep" />
              <div className="h-5 w-3/4 rounded bg-sand-deep" />
              <div className="h-4 w-1/2 rounded bg-sand-deep" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Visible marker for content that the church must replace before launch. */
export function PlaceholderBadge({ children = "Contenido de ejemplo" }: { children?: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-sm border border-accent/50 bg-accent-soft px-2 py-0.5 text-xs font-semibold tracking-wide text-accent-ink">
      {children}
    </span>
  );
}
