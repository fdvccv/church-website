import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";

/**
 * Enables Draft Mode so content marked "draft" in the CMS is visible.
 * Usage: /api/preview?secret=PREVIEW_SECRET&path=/events/my-draft-event
 */
export async function GET(req: NextRequest) {
  const secret = process.env.PREVIEW_SECRET;
  const { searchParams } = req.nextUrl;
  if (!secret || searchParams.get("secret") !== secret) return new Response("Clave de vista previa inválida o ausente", { status: 401 });
  const path = searchParams.get("path") ?? "/";
  (await draftMode()).enable();
  redirect(path.startsWith("/") && !path.startsWith("//") ? path : "/");
}
