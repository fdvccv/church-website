import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  text,
  id,
  align = "left",
  action,
  invert = false,
  as: Tag = "h2",
}: {
  eyebrow?: string;
  title: string;
  text?: ReactNode;
  id?: string;
  align?: "left" | "center";
  action?: ReactNode;
  invert?: boolean;
  as?: "h1" | "h2" | "h3";
}) {
  return (
    <div className={cn("mb-10 flex flex-col gap-6 md:mb-14", align === "center" ? "items-center text-center" : "md:flex-row md:items-end md:justify-between")}>
      <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
        {eyebrow ? <p className={cn("eyebrow mb-3", invert && "text-accent!")}>{eyebrow}</p> : null}
        <Tag id={id} className={cn("text-h2", invert ? "text-paper" : "text-ink")}>
          {title}
        </Tag>
        {text ? <div className={cn("mt-4 text-lead", invert ? "text-paper/80" : "text-stone")}>{text}</div> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
