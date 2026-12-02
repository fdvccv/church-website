import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

/** Official emblem of Ministerio Fuente de Vida (Calvary Chapel Chino Valley). Source: public/brand/. */
export function Logo({ name, invert = false, size = "md" }: { name: string; invert?: boolean; size?: "md" | "lg" }) {
  const px = size === "lg" ? 88 : 52;
  return (
    <Link href="/" className={cn("group flex items-center gap-3", invert ? "text-paper" : "text-ink")} aria-label={`${name}, inicio`}>
      <Image
        src="/brand/logo-256.png"
        alt=""
        width={px}
        height={px}
        priority={size === "md"}
        className={cn("shrink-0 rounded-full", invert && "ring-2 ring-paper/30 ring-offset-2 ring-offset-ink", size === "lg" ? "h-[88px] w-[88px]" : "h-11 w-11 sm:h-[52px] sm:w-[52px]")}
      />
      <span className="flex flex-col leading-none">
        <span className={cn("font-display font-medium tracking-[-0.01em] whitespace-nowrap", size === "lg" ? "text-2xl" : "text-[1.12rem] min-[380px]:text-[1.3rem]")}>{name}</span>
        <span className={cn("mt-1.5 whitespace-nowrap text-[0.6rem] font-semibold tracking-[0.13em] uppercase", invert ? "text-paper/70" : "text-stone")}>
          <span className="sm:hidden">Ministerio</span>
          <span className="hidden sm:inline">Calvary Chapel Chino Valley</span>
        </span>
      </span>
    </Link>
  );
}
