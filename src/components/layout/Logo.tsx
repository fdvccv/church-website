import Link from "next/link";
import { cn } from "@/lib/utils";

/** Placeholder mark: an open doorway with a cross. Replace with the church's logo (see docs/LAUNCH_CHECKLIST.md). */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={cn("h-10 w-10", className)} aria-hidden="true" focusable="false">
      <path d="M6 37V19a14 14 0 0 1 28 0v18" fill="none" stroke="currentColor" strokeWidth="2.4" />
      <path d="M20 11v18M14 17h12" stroke="var(--color-accent)" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M3 37h34" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ name, invert = false }: { name: string; invert?: boolean }) {
  const [first, ...rest] = name.split(" ");
  const last = rest.pop();
  return (
    <Link href="/" className={cn("group flex items-center gap-3", invert ? "text-paper" : "text-ink")} aria-label={`${name}, home`}>
      <LogoMark />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[1.32rem] font-medium tracking-[-0.01em]">{[first, ...rest].join(" ")}</span>
        <span className={cn("mt-1 text-[0.66rem] font-semibold tracking-[0.32em] uppercase", invert ? "text-paper/70" : "text-stone")}>{last}</span>
      </span>
    </Link>
  );
}
