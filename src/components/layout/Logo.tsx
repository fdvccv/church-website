import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * Fuente de Vida mark: a drop of living water (Psalm 36:9, John 4:14) holding a cross,
 * with a spring line beneath. Replace with the church's final logo when available.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={cn("h-10 w-10", className)} aria-hidden="true" focusable="false">
      <path d="M20 3.5C14 11 9 17.5 9 24a11 11 0 0 0 22 0c0-6.5-5-13-11-20.5Z" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinejoin="round" />
      <path d="M20 15v15M14.5 20.5h11" stroke="var(--color-accent)" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M4 38c3-1.6 5-1.6 8 0s5 1.6 8 0 5-1.6 8 0 5 1.6 8 0" fill="none" stroke="var(--color-accent)" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ name, invert = false }: { name: string; invert?: boolean }) {
  return (
    <Link href="/" className={cn("group flex items-center gap-3", invert ? "text-paper" : "text-ink")} aria-label={`${name}, inicio`}>
      <LogoMark />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[1.12rem] font-medium tracking-[-0.01em] whitespace-nowrap min-[380px]:text-[1.32rem]">{name}</span>
        <span className={cn("mt-1 text-[0.66rem] font-semibold tracking-[0.32em] uppercase", invert ? "text-paper/70" : "text-stone")}>Iglesia</span>
      </span>
    </Link>
  );
}
