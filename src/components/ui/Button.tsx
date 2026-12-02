import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn, isExternal } from "@/lib/utils";
import { Icon, type IconName } from "./Icon";

type Variant = "primary" | "accent" | "secondary" | "ghost" | "inverse" | "inverse-outline";
type Size = "md" | "lg" | "sm";

const variants: Record<Variant, string> = {
  primary: "bg-ink text-paper hover:bg-navy",
  accent: "bg-accent text-ink hover:bg-[#74c2b6]",
  secondary: "border border-ink/25 text-ink hover:border-ink hover:bg-ink/[0.04]",
  ghost: "text-ink underline-offset-4 hover:underline px-0!",
  inverse: "bg-paper text-ink hover:bg-white",
  "inverse-outline": "border border-paper/50 text-paper hover:border-paper hover:bg-paper/10",
};
const sizes: Record<Size, string> = {
  sm: "min-h-10 px-4 text-sm",
  md: "min-h-12 px-5 text-[0.95rem]",
  lg: "min-h-14 px-7 text-base",
};

export function buttonClasses(variant: Variant = "primary", size: Size = "md", className?: string) {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-sm text-center font-semibold tracking-[0.01em] transition-colors duration-200 ease-out",
    "disabled:cursor-not-allowed disabled:opacity-60",
    variants[variant],
    sizes[size],
    className,
  );
}

type Common = { variant?: Variant; size?: Size; icon?: IconName; children: ReactNode; className?: string };

/** Link styled as a button. External links open in a new tab and say so to screen readers. */
export function ButtonLink({ href, variant, size, icon, children, className, ...rest }: Common & { href: string } & Omit<ComponentProps<"a">, "href">) {
  const external = isExternal(href) || href.startsWith("mailto:") || href.startsWith("tel:");
  const content = (
    <>
      {children}
      {icon ? <Icon name={icon} size={18} /> : null}
      {isExternal(href) ? <span className="sr-only"> (se abre en una pestaña nueva)</span> : null}
    </>
  );
  if (external) {
    return (
      <a href={href} className={buttonClasses(variant, size, className)} {...(isExternal(href) ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...rest}>
        {content}
      </a>
    );
  }
  return (
    <Link href={href} className={buttonClasses(variant, size, className)} {...rest}>
      {content}
    </Link>
  );
}

export function Button({ variant, size, icon, children, className, ...rest }: Common & ComponentProps<"button">) {
  return (
    <button className={buttonClasses(variant, size, className)} {...rest}>
      {children}
      {icon ? <Icon name={icon} size={18} /> : null}
    </button>
  );
}

/** Inline text link with arrow, used for "Learn more" style CTAs. */
export function ArrowLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return (
    <Link href={href} className={cn("group inline-flex items-center gap-1.5 font-semibold text-accent-ink hover:text-ink", className)}>
      {children}
      <Icon name="arrow-right" size={17} className="transition-transform duration-200 group-hover:translate-x-0.5" />
    </Link>
  );
}
