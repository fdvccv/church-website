import type { FieldDef } from "./definitions";

/** Lightweight client-side checks mirroring ./schema.ts (the server remains the authority). */
export function validateField(f: FieldDef, raw: FormDataEntryValue | null): string | null {
  if (f.type === "checkbox") return f.required && raw !== "on" ? "Confirma para continuar" : null;
  const value = typeof raw === "string" ? raw.trim() : "";
  if (!value) {
    if (!f.required) return null;
    if (f.type === "select" || f.type === "radio") return `Elige una opción en «${f.label}»`;
    return `Completa el campo «${f.label}»`;
  }
  if (f.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) return "Escribe un correo válido, como nombre@ejemplo.com";
  if (f.type === "tel" && !/^[+()\d\s.-]{7,30}$/.test(value)) return "Escribe un número de teléfono válido";
  if (f.type === "number") {
    const n = Number(value);
    if (!Number.isInteger(n)) return "Escribe un número entero";
    if (f.min !== undefined && n < f.min) return `Debe ser al menos ${f.min}`;
    if (f.max !== undefined && n > f.max) return `Debe ser ${f.max} o menos`;
  }
  if (f.maxLength && value.length > f.maxLength) return `Usa menos de ${f.maxLength} caracteres`;
  return null;
}
