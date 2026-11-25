import { draftMode } from "next/headers";

/** Visible whenever Draft Mode is on, so editors know they're seeing unpublished content. */
export async function PreviewBanner() {
  if (!(await draftMode()).isEnabled) return null;
  return (
    <div className="bg-navy text-paper">
      <p className="container-page flex flex-wrap items-center justify-center gap-3 py-2 text-sm">
        Preview mode: draft content is visible.
        <a href="/api/exit-preview" className="font-semibold text-accent underline underline-offset-4">Exit preview</a>
      </p>
    </div>
  );
}
