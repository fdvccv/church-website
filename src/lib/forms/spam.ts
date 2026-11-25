import "server-only";

export const HONEYPOT_FIELD = "website";
export const STARTED_FIELD = "_started";
const MIN_FILL_MS = 2500;
const MAX_FILL_MS = 24 * 60 * 60 * 1000;

/** Returns a reason string when the submission looks automated, otherwise null. */
export function spamReason(body: Record<string, unknown>, now = Date.now()): string | null {
  if (typeof body[HONEYPOT_FIELD] === "string" && body[HONEYPOT_FIELD] !== "") return "honeypot";
  const started = Number(body[STARTED_FIELD]);
  if (!Number.isFinite(started)) return "missing-timestamp";
  const elapsed = now - started;
  if (elapsed < MIN_FILL_MS) return "too-fast";
  if (elapsed > MAX_FILL_MS) return "stale";
  return null;
}

/** Cloudflare Turnstile verification. Enabled only when TURNSTILE_SECRET_KEY is set. */
export async function verifyTurnstile(token: unknown, ip: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true;
  if (typeof token !== "string" || !token) return false;
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret, response: token, remoteip: ip }),
      signal: AbortSignal.timeout(8000),
    });
    const json = (await res.json()) as { success?: boolean };
    return json.success === true;
  } catch {
    return false;
  }
}
