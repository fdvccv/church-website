"use client";

import Script from "next/script";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import type { FieldDef, FormDef } from "@/lib/forms/definitions";
import { validateField } from "@/lib/forms/validate-client";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/utils";

type Status = { kind: "idle" } | { kind: "submitting" } | { kind: "success"; reference: string } | { kind: "error"; message: string };

const TURNSTILE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

/**
 * Accessible form renderer.
 * - Native labels, aria-describedby hints/errors, aria-invalid
 * - Error summary that receives focus after a failed submit (GOV.UK pattern)
 * - Honeypot + timing fields for spam protection; optional Cloudflare Turnstile
 * - Submits JSON to /api/forms/[id]; shows success only when the server confirms delivery
 */
export function Form({ def, extra = {}, privacyNote }: { def: FormDef; extra?: Record<string, string>; privacyNote?: string }) {
  const uid = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  // The summary only changes on submit, so correcting a field doesn't shift the layout under the user's pointer.
  const [summary, setSummary] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [started, setStarted] = useState<number>(0);

  useEffect(() => setStarted(Date.now()), []);
  useEffect(() => {
    if (status.kind === "success") successRef.current?.focus();
  }, [status]);

  const fieldId = (name: string) => `${uid}-${name}`;

  const showErrors = (errs: Record<string, string>) => {
    setErrors(errs);
    setSummary(errs);
    requestAnimationFrame(() => summaryRef.current?.focus());
  };

  const onBlur = (f: FieldDef) => {
    if (!formRef.current || !(f.name in errors)) return;
    const msg = validateField(f, new FormData(formRef.current).get(f.name));
    setErrors((e) => {
      const next = { ...e };
      if (msg) next[f.name] = msg;
      else delete next[f.name];
      return next;
    });
  };

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status.kind === "submitting") return;
    const fd = new FormData(e.currentTarget);
    const errs: Record<string, string> = {};
    for (const f of def.fields) {
      const msg = validateField(f, fd.get(f.name));
      if (msg) errs[f.name] = msg;
    }
    if (Object.keys(errs).length) return showErrors(errs);
    setErrors({});
    setSummary({});

    const payload: Record<string, unknown> = { ...extra, _started: started, website: fd.get("website") ?? "" };
    for (const f of def.fields) payload[f.name] = f.type === "checkbox" ? fd.get(f.name) === "on" : (fd.get(f.name) ?? "");
    const token = fd.get("cf-turnstile-response");
    if (token) payload["cf-turnstile-response"] = token;

    setStatus({ kind: "submitting" });
    try {
      const res = await fetch(`/api/forms/${def.id}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; reference?: string; error?: string; fieldErrors?: Record<string, string> };
      if (res.ok && json.ok && json.reference) {
        setStatus({ kind: "success", reference: json.reference });
        return;
      }
      if (json.fieldErrors && Object.keys(json.fieldErrors).length) {
        setStatus({ kind: "idle" });
        return showErrors(json.fieldErrors);
      }
      setStatus({ kind: "error", message: json.error ?? "Algo salió mal. Inténtalo de nuevo." });
    } catch {
      setStatus({ kind: "error", message: "No pudimos conectar con el servidor. Revisa tu conexión e inténtalo de nuevo." });
    }
  }

  if (status.kind === "success") {
    return (
      <div ref={successRef} tabIndex={-1} role="status" className="rounded-md border border-success/30 bg-success-soft p-6 outline-none md:p-8">
        <Icon name="check" size={28} className="mb-3 text-success" />
        <h3 className="font-display text-h3 text-ink">{def.successTitle}</h3>
        <p className="mt-2 text-ink/80">{def.successMessage}</p>
        <p className="mt-4 text-sm text-stone">Número de referencia: <span className="tabular font-semibold text-ink">{status.reference}</span></p>
      </div>
    );
  }

  const errorList = Object.entries(summary);

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} aria-describedby={privacyNote ? `${uid}-privacy` : undefined} className="space-y-6">
      {errorList.length ? (
        <div ref={summaryRef} tabIndex={-1} role="alert" aria-labelledby={`${uid}-errsum`} className="rounded-md border-2 border-danger bg-danger-soft p-5 outline-none">
          <h3 id={`${uid}-errsum`} className="font-sans text-base font-semibold text-danger">{errorList.length === 1 ? "Hay un problema" : `Hay ${errorList.length} problemas`} con tu envío</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {errorList.map(([name, msg]) => (
              <li key={name}>
                {errors[name] ? <a href={`#${fieldId(name)}`} className="text-danger underline underline-offset-2">{errors[name]}</a> : <span className="text-stone line-through">{msg}</span>}
                {!errors[name] ? <span className="sr-only"> (corregido)</span> : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="grid gap-x-5 gap-y-6 sm:grid-cols-2">
        {def.fields.map((f) => (
          <Field key={f.name} f={f} id={fieldId(f.name)} error={errors[f.name]} onBlur={() => onBlur(f)} />
        ))}
      </div>

      {/* Honeypot: hidden from people and assistive tech; bots tend to fill it. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={`${uid}-website`}>Deja este campo vacío</label>
        <input id={`${uid}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {TURNSTILE_KEY ? (
        <>
          <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer />
          <div className="cf-turnstile" data-sitekey={TURNSTILE_KEY} />
        </>
      ) : null}

      {status.kind === "error" ? (
        <div role="alert" className="flex gap-3 rounded-md border border-danger/40 bg-danger-soft p-4 text-ink">
          <Icon name="alert" size={20} className="mt-0.5 shrink-0 text-danger" />
          <p>{status.message}</p>
        </div>
      ) : null}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <Button type="submit" size="lg" className="sm:shrink-0 sm:whitespace-nowrap" disabled={status.kind === "submitting"} aria-disabled={status.kind === "submitting"}>
          {status.kind === "submitting" ? "Enviando…" : def.submitLabel}
        </Button>
        {privacyNote ? <p id={`${uid}-privacy`} className="text-sm text-stone">{privacyNote}</p> : null}
      </div>
      <p className="sr-only" role="status" aria-live="polite">{status.kind === "submitting" ? "Enviando tu formulario" : ""}</p>
    </form>
  );
}

const inputBase =
  "w-full rounded-sm border bg-white px-3.5 text-base text-ink transition-colors placeholder:text-stone/70 focus:border-ink focus:outline-none focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-accent";

function Field({ f, id, error, onBlur }: { f: FieldDef; id: string; error?: string; onBlur: () => void }) {
  const hintId = f.hint ? `${id}-hint` : undefined;
  const errId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errId].filter(Boolean).join(" ") || undefined;
  const border = error ? "border-danger" : "border-line hover:border-stone";
  const wrap = cn(f.half ? "sm:col-span-1" : "sm:col-span-2");

  const label = (
    <span className="mb-1.5 block font-medium text-ink">
      {f.label}
      {f.required ? <span className="text-danger" aria-hidden="true"> *</span> : null}
      {f.required ? <span className="sr-only"> (obligatorio)</span> : null}
    </span>
  );
  const hint = f.hint ? <span id={hintId} className="mt-1.5 block text-sm text-stone">{f.hint}</span> : null;
  const err = error ? (
    <span id={errId} className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-danger">
      <Icon name="alert" size={15} /> {error}
    </span>
  ) : null;

  if (f.type === "checkbox") {
    return (
      <div className={cn(wrap, "sm:col-span-2")}>
        <div className="flex items-start gap-3">
          <input id={id} name={f.name} type="checkbox" aria-invalid={!!error} aria-describedby={describedBy} onChange={onBlur}
            className="mt-1 h-5 w-5 shrink-0 accent-ink" />
          <label htmlFor={id} className="text-ink">{f.label}{f.required ? <span className="sr-only"> (obligatorio)</span> : null}</label>
        </div>
        {err}
      </div>
    );
  }

  if (f.type === "radio") {
    return (
      <fieldset className={cn(wrap, "sm:col-span-2")} aria-describedby={describedBy} id={id} tabIndex={-1}>
        <legend className="mb-2 font-medium text-ink">{f.label}{f.required ? <span className="sr-only"> (obligatorio)</span> : null}</legend>
        <div className="space-y-2">
          {f.options?.map((o) => (
            <label key={o.value} className="flex items-center gap-3 text-ink">
              <input type="radio" name={f.name} value={o.value} defaultChecked={f.defaultValue === o.value} className="h-5 w-5 accent-ink" onChange={onBlur} />
              {o.label}
            </label>
          ))}
        </div>
        {hint}
        {err}
      </fieldset>
    );
  }

  return (
    <div className={wrap}>
      <label htmlFor={id}>{label}</label>
      {f.type === "textarea" ? (
        <textarea id={id} name={f.name} rows={5} maxLength={f.maxLength} aria-invalid={!!error} aria-describedby={describedBy} required={f.required} onBlur={onBlur}
          className={cn(inputBase, border, "py-3")} defaultValue={f.defaultValue} />
      ) : f.type === "select" ? (
        <select id={id} name={f.name} aria-invalid={!!error} aria-describedby={describedBy} required={f.required} onBlur={onBlur} onChange={onBlur}
          className={cn(inputBase, border, "h-12 appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%2359616b%22 stroke-width=%222%22><path d=%22m6 9 6 6 6-6%22/></svg>')] bg-[length:18px] bg-[right_0.9rem_center] bg-no-repeat pr-10")}
          defaultValue={f.defaultValue ?? ""}>
          <option value="" disabled>Selecciona…</option>
          {f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      ) : (
        <input id={id} name={f.name} type={f.type} autoComplete={f.autoComplete} maxLength={f.maxLength} min={f.min} max={f.max}
          inputMode={f.type === "number" ? "numeric" : undefined}
          aria-invalid={!!error} aria-describedby={describedBy} required={f.required} onBlur={onBlur} defaultValue={f.defaultValue}
          className={cn(inputBase, border, "h-12")} />
      )}
      {hint}
      {err}
    </div>
  );
}
