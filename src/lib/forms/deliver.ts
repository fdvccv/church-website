import "server-only";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import type { FormDef } from "./definitions";

/**
 * Delivers a validated submission to the configured destination.
 *
 *  FORM_DELIVERY=resend   → email via Resend (RESEND_API_KEY, FORM_FROM_EMAIL, FORM_TO_EMAIL[_<FORM>])
 *  FORM_DELIVERY=webhook  → JSON POST to FORM_WEBHOOK_URL (Zapier, Make, Planning Center automation, etc.)
 *                           signed with HMAC-SHA256 in X-Signature when FORM_WEBHOOK_SECRET is set
 *  FORM_DELIVERY=netlify-blobs → store each submission as JSON in the site's private Netlify Blobs
 *                           store "form-submissions" (viewable in the Netlify dashboard → Blobs).
 *                           Useful for test deployments before email is configured.
 *  FORM_DELIVERY=file     → append to a private JSONL file (FORM_STORAGE_DIR, default .data/submissions).
 *                           Intended for local development and testing; outside the public web root.
 *
 * If nothing is configured, delivery throws NotConfiguredError and the visitor
 * is told the form is unavailable. We never pretend a submission succeeded.
 */

export class NotConfiguredError extends Error {}
export class DeliveryError extends Error {}

export type Submission = { form: FormDef; data: Record<string, unknown>; reference: string; receivedAt: string; context?: Record<string, string> };

type Provider = "resend" | "webhook" | "netlify-blobs" | "file";

export function resolveProvider(env = process.env): Provider | null {
  const explicit = env.FORM_DELIVERY?.toLowerCase();
  if (explicit === "resend" || explicit === "webhook" || explicit === "netlify-blobs" || explicit === "file") return explicit;
  if (env.RESEND_API_KEY && env.FORM_TO_EMAIL) return "resend";
  if (env.FORM_WEBHOOK_URL) return "webhook";
  if (env.NODE_ENV !== "production") return "file";
  return null;
}

export function recipientFor(formId: string, env = process.env): string | undefined {
  const key = `FORM_TO_EMAIL_${formId.toUpperCase().replace(/-/g, "_")}`;
  return env[key] || env.FORM_TO_EMAIL;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function rows(sub: Submission): [string, string][] {
  const out: [string, string][] = [];
  for (const f of sub.form.fields) {
    const v = sub.data[f.name];
    if (v === undefined || v === "") continue;
    const display = f.options?.find((o) => o.value === v)?.label ?? (typeof v === "boolean" ? (v ? "Sí" : "No") : String(v));
    out.push([f.label, display]);
  }
  for (const [k, v] of Object.entries(sub.context ?? {})) out.push([k, v]);
  return out;
}

async function sendResend(sub: Submission) {
  const key = process.env.RESEND_API_KEY;
  const to = recipientFor(sub.form.id);
  const from = process.env.FORM_FROM_EMAIL;
  if (!key || !to || !from) throw new NotConfiguredError("Resend requires RESEND_API_KEY, FORM_FROM_EMAIL and FORM_TO_EMAIL");
  const table = rows(sub)
    .map(([k, v]) => `<tr><th align="left" style="padding:6px 12px 6px 0;vertical-align:top">${esc(k)}</th><td style="padding:6px 0;white-space:pre-wrap">${esc(v)}</td></tr>`)
    .join("");
  const replyTo = typeof sub.data.email === "string" && sub.data.email ? sub.data.email : undefined;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: to.split(",").map((s) => s.trim()),
      reply_to: replyTo,
      subject: `${sub.form.sensitive ? "[Confidencial] " : ""}${sub.form.title}: ${sub.reference}`,
      html: `<h2>${esc(sub.form.title)}</h2><p>Referencia ${esc(sub.reference)}, recibido ${esc(sub.receivedAt)}</p><table>${table}</table>`,
      text: rows(sub).map(([k, v]) => `${k}: ${v}`).join("\n"),
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new DeliveryError(`Resend responded ${res.status}`);
}

async function sendWebhook(sub: Submission) {
  const url = process.env.FORM_WEBHOOK_URL;
  if (!url) throw new NotConfiguredError("FORM_WEBHOOK_URL is not set");
  const body = JSON.stringify({ form: sub.form.id, reference: sub.reference, receivedAt: sub.receivedAt, sensitive: !!sub.form.sensitive, data: sub.data, context: sub.context ?? {} });
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (process.env.FORM_WEBHOOK_SECRET) headers["X-Signature"] = crypto.createHmac("sha256", process.env.FORM_WEBHOOK_SECRET).update(body).digest("hex");
  const res = await fetch(url, { method: "POST", headers, body, signal: AbortSignal.timeout(10_000) });
  if (!res.ok) throw new DeliveryError(`Webhook responded ${res.status}`);
}

async function saveNetlifyBlob(sub: Submission) {
  const { getStore } = await import("@netlify/blobs");
  const store = getStore({ name: "form-submissions", consistency: "strong" });
  await store.setJSON(`${sub.form.id}/${sub.receivedAt.replace(/[:.]/g, "-")}_${sub.reference}`, {
    form: sub.form.id,
    reference: sub.reference,
    receivedAt: sub.receivedAt,
    sensitive: !!sub.form.sensitive,
    data: sub.data,
    context: sub.context ?? {},
  });
}

async function saveFile(sub: Submission) {
  const dir = path.resolve(process.cwd(), process.env.FORM_STORAGE_DIR || ".data/submissions");
  if (dir.startsWith(path.resolve(process.cwd(), "public"))) throw new NotConfiguredError("FORM_STORAGE_DIR must not be inside /public");
  await fs.mkdir(dir, { recursive: true, mode: 0o700 });
  const line = JSON.stringify({ form: sub.form.id, reference: sub.reference, receivedAt: sub.receivedAt, data: sub.data, context: sub.context ?? {} });
  await fs.appendFile(path.join(dir, `${sub.form.id}.jsonl`), line + "\n", { mode: 0o600 });
}

export async function deliver(sub: Submission): Promise<Provider> {
  const provider = resolveProvider();
  if (!provider) throw new NotConfiguredError("No form delivery provider configured");
  if (provider === "resend") await sendResend(sub);
  else if (provider === "webhook") await sendWebhook(sub);
  else if (provider === "netlify-blobs") await saveNetlifyBlob(sub);
  else await saveFile(sub);
  return provider;
}

export function newReference(formId: string): string {
  return `${formId.slice(0, 3).toUpperCase()}-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
}
