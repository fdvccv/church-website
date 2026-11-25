import { z } from "zod";
import type { FieldDef, FormDef } from "./definitions";

const PHONE = /^[+()\d\s.-]{7,30}$/;

function fieldSchema(f: FieldDef): z.ZodTypeAny {
  const optionalString = (s: z.ZodString) => (f.required ? s : s.optional().or(z.literal("")));
  switch (f.type) {
    case "email":
      return optionalString(z.string().trim().max(f.maxLength ?? 160).email("Enter a valid email address, like name@example.com"));
    case "tel":
      return optionalString(z.string().trim().regex(PHONE, "Enter a valid phone number"));
    case "number": {
      let n = z.coerce.number({ invalid_type_error: "Enter a number" }).int("Enter a whole number");
      if (f.min !== undefined) n = n.min(f.min, `Must be at least ${f.min}`);
      if (f.max !== undefined) n = n.max(f.max, `Must be ${f.max} or fewer`);
      return f.required ? n : z.union([z.literal(""), n]).optional();
    }
    case "select":
    case "radio": {
      const values = (f.options ?? []).map((o) => o.value) as [string, ...string[]];
      const e = z.enum(values, { errorMap: () => ({ message: `Choose an option for “${f.label}”` }) });
      return f.required ? e : e.optional().or(z.literal(""));
    }
    case "checkbox":
      return f.required
        ? z.literal(true, { errorMap: () => ({ message: "Please confirm to continue" }) })
        : z.boolean().optional().default(false);
    default: {
      let s = z.string().trim().max(f.maxLength ?? 500, `Keep this under ${f.maxLength ?? 500} characters`);
      if (f.required) s = s.min(1, `Enter your ${f.label.toLowerCase()}`);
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
