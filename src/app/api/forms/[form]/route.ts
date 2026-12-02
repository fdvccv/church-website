import { NextResponse, type NextRequest } from "next/server";
import { getServingOpportunities, getSite, getUpcomingEvents } from "@/lib/content";
import { FORM_IDS, eventRegistrationForm, forms, serveForm, type FormDef, type FormId } from "@/lib/forms/definitions";
import { DeliveryError, NotConfiguredError, deliver, newReference } from "@/lib/forms/deliver";
import { rateLimit } from "@/lib/forms/rate-limit";
import { buildSchema } from "@/lib/forms/schema";
import { HONEYPOT_FIELD, STARTED_FIELD, spamReason, verifyTurnstile } from "@/lib/forms/spam";

export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 32 * 1024;

type ErrorBody = { ok: false; error: string; fieldErrors?: Record<string, string> };
const fail = (status: number, error: string, extra: Partial<ErrorBody> = {}, headers?: HeadersInit) =>
  NextResponse.json<ErrorBody>({ ok: false, error, ...extra }, { status, headers });

async function resolveForm(id: FormId, body: Record<string, unknown>): Promise<{ def: FormDef; context: Record<string, string> } | { error: string }> {
  if (id === "serve") {
    const areas = (await getServingOpportunities()).map((s) => ({ value: s.slug, label: s.name }));
    return { def: serveForm(areas), context: {} };
  }
  if (id === "event-registration") {
    const slug = typeof body.event === "string" ? body.event : "";
    const event = (await getUpcomingEvents()).find((e) => e.slug === slug);
    if (!event || event.registration.type !== "form") return { error: "La inscripción para este evento está cerrada o no está disponible." };
    return { def: eventRegistrationForm(), context: { Evento: `${event.title} (${event.startDate})` } };
  }
  return { def: forms[id], context: {} };
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ form: string }> }) {
  const { form } = await params;
  if (!(FORM_IDS as readonly string[]).includes(form)) return fail(404, "Formulario desconocido.");

  // Same-origin check: browsers always send Origin on POST.
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== req.headers.get("host")) return fail(403, "No se permiten envíos desde otros sitios.");

  if (!req.headers.get("content-type")?.includes("application/json")) return fail(415, "El envío debe ser JSON.");
  const raw = await req.text();
  if (raw.length > MAX_BODY_BYTES) return fail(413, "Este envío es demasiado grande.");

  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw);
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error();
  } catch {
    return fail(400, "No pudimos leer ese envío.");
  }

  const ip = (req.headers.get("x-forwarded-for")?.split(",")[0] ?? req.headers.get("x-real-ip") ?? "unknown").trim();
  const limit = rateLimit(`${form}:${ip}`);
  if (!limit.ok) return fail(429, "Demasiados envíos. Espera unos minutos e inténtalo de nuevo.", {}, { "Retry-After": String(limit.retryAfter) });

  if (spamReason(body)) return fail(422, "No pudimos verificar tu envío. Espera un momento e inténtalo de nuevo.");
  if (!(await verifyTurnstile(body["cf-turnstile-response"], ip))) return fail(422, "Completa la verificación e inténtalo de nuevo.");

  const resolved = await resolveForm(form as FormId, body);
  if ("error" in resolved) return fail(409, resolved.error);
  const { def, context } = resolved;

  delete body[HONEYPOT_FIELD];
  delete body[STARTED_FIELD];
  const parsed = buildSchema(def).safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "");
      if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return fail(400, "Corrige los campos marcados.", { fieldErrors });
  }

  const reference = newReference(def.id);
  try {
    await deliver({ form: def, data: parsed.data, reference, receivedAt: new Date().toISOString(), context });
  } catch (err) {
    const site = getSite();
    // Log the failure without the submitted content (it may be sensitive).
    console.error(`[forms] delivery failed for ${def.id} ${reference}: ${(err as Error).message}`);
    if (err instanceof NotConfiguredError) {
      return fail(503, `Este formulario aún no está conectado. Escríbenos a ${site.email} o llámanos al ${site.phone}.`);
    }
    if (err instanceof DeliveryError) return fail(502, `No pudimos entregar tu mensaje en este momento. Inténtalo de nuevo o escríbenos a ${site.email}.`);
    return fail(500, `Algo salió mal. Inténtalo de nuevo o escríbenos a ${site.email}.`);
  }

  return NextResponse.json({ ok: true, reference });
}

export function GET() {
  return fail(405, "Método no permitido.", {}, { Allow: "POST" });
}
