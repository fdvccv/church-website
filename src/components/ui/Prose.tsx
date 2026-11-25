import { renderMarkdown } from "@/lib/markdown";
import { cn } from "@/lib/utils";

export function Prose({ markdown, className }: { markdown: string; className?: string }) {
  if (!markdown.trim()) return null;
  return <div className={cn("prose-church", className)} dangerouslySetInnerHTML={{ __html: renderMarkdown(markdown) }} />;
}
