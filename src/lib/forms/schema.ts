import { z } from "zod";
import type { FieldDef, FormDef } from "./definitions";

const PHONE = /^[+()\d\s.-]{7,30}$/;

function fieldSchema(f: FieldDef): z.ZodTypeAny {
  const optionalString = (s: z.ZodString) => (f.required ? s : s.optional().or(z.literal("")));
  switch (f.type) {
    case "email":
      return optionalString(z.string().trim().max(f.maxLength ?? 160).email("Escribe un correo válido, como nombre@ejemplo.com"));
    case "tel":
      return optionalString(z.string().trim().regex(PHONE, "Escribe un número de teléfono válido"));
    case "number": {
      let n = z.coerce.number({ error: "Escribe un número" }).int("Escribe un número entero");
      if (f.min !== undefined) n = n.min(f.min, `Debe ser al menos ${f.min}`);
      if (f.max !== undefined) n = n.max(f.max, `Debe ser ${f.max} o menos`);
      return f.required ? n : z.union([z.literal(""), n]).optional();
    }
    case "select":
    case "radio": {
      const values = (f.options ?? []).map((o) => o.value) as [string, ...string[]];
      const e = z.enum(values, { error: `Elige una opción en «${f.label}»` });
      return f.required ? e : e.optional().or(z.literal(""));
    }
    case "checkbox":
      return f.required
        ? z.literal(true, { error: "Confirma para continuar" })
        : z.boolean().optional().default(false);
    default: {
      let s = z.string().trim().max(f.maxLength ?? 500, `Usa menos de ${f.maxLength ?? 500} caracteres`);
      if (f.required) s = s.min(1, `Completa el campo «${f.label}»`);
      return f.required ? s : s.optional().or(z.literal(""));
    }
  }
}

/** Builds the server-side validation schema from a form definition. Unknown keys are stripped. */
export function buildSchema(def: FormDef) {
  const shape: Record<string, z.ZodTypeAny> = {};
  for (const f of def.fields) shape[f.name] = fieldSchema(f);
  return z.object(shape).strip();
}
