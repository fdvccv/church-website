import { afterEach, describe, expect, it } from "vitest";
import { eventRegistrationForm, forms, serveForm } from "@/lib/forms/definitions";
import { recipientFor, resolveProvider } from "@/lib/forms/deliver";
import { _resetRateLimits, rateLimit } from "@/lib/forms/rate-limit";
import { buildSchema } from "@/lib/forms/schema";
import { spamReason } from "@/lib/forms/spam";
import { validateField } from "@/lib/forms/validate-client";

describe("server validation schema", () => {
  const contact = buildSchema(forms.contact);
  const valid = { firstName: "Ana", lastName: "Lee", email: "ana@example.com", phone: "", topic: "general", message: "Hello" };
  it("accepts a valid submission and strips unknown keys", () => {
    const r = contact.safeParse({ ...valid, isAdmin: true });
    expect(r.success).toBe(true);
    expect(r.success && "isAdmin" in r.data).toBe(false);
  });
  it("rejects bad email, missing required fields, and invalid select values", () => {
    const r = contact.safeParse({ ...valid, email: "nope", firstName: "", topic: "hacking" });
    expect(r.success).toBe(false);
    const paths = r.success ? [] : r.error.issues.map((i) => i.path[0]);
    expect(paths).toEqual(expect.arrayContaining(["email", "firstName", "topic"]));
  });
  it("enforces max lengths", () => {
    expect(contact.safeParse({ ...valid, message: "x".repeat(4001) }).success).toBe(false);
  });
  it("requires the background-check acknowledgement on the serve form", () => {
    const s = buildSchema(serveForm([{ value: "bienvenida", label: "Bienvenida" }]));
    const base = { firstName: "A", lastName: "B", email: "a@b.co", phone: "555 010 0100", area: "bienvenida", attending: "1-5", ageRange: "26-49", availability: "sunday", testimony: "Saved by grace" };
    expect(s.safeParse({ ...base, backgroundCheck: false }).success).toBe(false);
    expect(s.safeParse({ ...base, backgroundCheck: true }).success).toBe(true);
    expect(s.safeParse({ ...base, backgroundCheck: true, area: "not-a-team" }).success).toBe(false);
  });
  it("coerces and bounds numbers", () => {
    const e = buildSchema(eventRegistrationForm());
    const base = { firstName: "A", lastName: "B", email: "a@b.co" };
    expect(e.safeParse({ ...base, attendees: "2" }).success).toBe(true);
    expect(e.safeParse({ ...base, attendees: "0" }).success).toBe(false);
    expect(e.safeParse({ ...base, attendees: "99" }).success).toBe(false);
  });
  it("allows anonymous-style prayer requests (email optional)", () => {
    const p = buildSchema(forms.prayer);
    expect(p.safeParse({ firstName: "Sam", request: "Please pray", sharing: "anonymous" }).success).toBe(true);
  });
});

describe("client validation mirrors the server", () => {
  const email = forms.contact.fields.find((f) => f.name === "email")!;
  it("flags invalid emails and empty required fields", () => {
    expect(validateField(email, "bad@")).toMatch(/correo válido/);
    expect(validateField(email, "")).toMatch(/Completa el campo/);
    expect(validateField(email, "ok@example.org")).toBeNull();
  });
});

describe("spam protection", () => {
  const now = 1_000_000;
  it("rejects filled honeypots and too-fast submissions", () => {
    expect(spamReason({ website: "http://spam", _started: now - 10_000 }, now)).toBe("honeypot");
    expect(spamReason({ website: "", _started: now - 500 }, now)).toBe("too-fast");
    expect(spamReason({ website: "" }, now)).toBe("missing-timestamp");
    expect(spamReason({ website: "", _started: now - 5000 }, now)).toBeNull();
  });
  it("rate limits per key", () => {
    _resetRateLimits();
    for (let i = 0; i < 5; i++) expect(rateLimit("k", 5).ok).toBe(true);
    expect(rateLimit("k", 5).ok).toBe(false);
    expect(rateLimit("other", 5).ok).toBe(true);
  });
});

describe("delivery provider selection", () => {
  afterEach(() => _resetRateLimits());
  it("never silently 'succeeds' in production without configuration", () => {
    expect(resolveProvider({ NODE_ENV: "production" } as NodeJS.ProcessEnv)).toBeNull();
    expect(resolveProvider({ NODE_ENV: "development" } as NodeJS.ProcessEnv)).toBe("file");
  });
  it("prefers explicit configuration, then Resend, then webhook", () => {
    expect(resolveProvider({ NODE_ENV: "production", FORM_DELIVERY: "webhook" } as NodeJS.ProcessEnv)).toBe("webhook");
    expect(resolveProvider({ NODE_ENV: "production", FORM_DELIVERY: "netlify-blobs" } as NodeJS.ProcessEnv)).toBe("netlify-blobs");
    expect(resolveProvider({ NODE_ENV: "production", RESEND_API_KEY: "x", FORM_TO_EMAIL: "a@b.c" } as NodeJS.ProcessEnv)).toBe("resend");
    expect(resolveProvider({ NODE_ENV: "production", FORM_WEBHOOK_URL: "https://hook" } as NodeJS.ProcessEnv)).toBe("webhook");
  });
  it("routes per-form recipients", () => {
    const env = { FORM_TO_EMAIL: "office@x.org", FORM_TO_EMAIL_PRAYER: "pastors@x.org" } as unknown as NodeJS.ProcessEnv;
    expect(recipientFor("prayer", env)).toBe("pastors@x.org");
    expect(recipientFor("event-registration", env)).toBe("office@x.org");
  });
});
