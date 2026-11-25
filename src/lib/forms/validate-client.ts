import type { FieldDef } from "./definitions";

/** Lightweight client-side checks mirroring ./schema.ts (the server remains the authority). */
export function validateField(f: FieldDef, raw: FormDataEntryValue | null): string | null {
  if (f.type === "checkbox") return f.required && raw !== "on" ? "Please confirm to continue" : null;
  const value = typeof raw === "string" ? raw.trim() : "";
  if (!value) {
    if (!f.required) return null;
    if (f.type === "select" || f.type === "radio") return `Choose an option for “${f.label}”`;
    return `Enter your ${f.label.toLowerCase()}`;
  }
  if (f.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) return "Enter a valid email address, like name@example.com";
  if (f.type === "tel" && !/^[+()\d\s.-]{7,30}$/.test(value)) return "Enter a valid phone number";
  if (f.type === "number") {
    const n = Number(value);
    if (!Number.isInteger(n)) return "Enter a whole number";
    if (f.min !== undefined && n < f.min) return `Must be at least ${f.min}`;
    if (f.max !== undefined && n > f.max) return `Must be ${f.max} or fewer`;
  }
  if (f.maxLength && value.length > f.maxLength) return `Keep this under ${f.maxLength} characters`;
  return null;
}
