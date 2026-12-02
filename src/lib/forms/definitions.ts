/**
 * Form definitions: the single source of truth for every public form.
 * The client renders and pre-validates from these; the server builds its
 * Zod schema from the same definitions (see ./schema.ts), so they can't drift.
 * Safe to import from client components (no server code here).
 */

export type FieldType = "text" | "email" | "tel" | "textarea" | "select" | "radio" | "checkbox" | "number" | "date";

export type FieldDef = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: { value: string; label: string }[];
  autoComplete?: string;
  hint?: string;
  maxLength?: number;
  min?: number;
  max?: number;
  /** half-width on larger screens */
  half?: boolean;
  defaultValue?: string;
};

export type FormDef = {
  id: FormId;
  title: string;
  submitLabel: string;
  successTitle: string;
  successMessage: string;
  /** Marks submissions as sensitive: they are never logged in plain text and are delivered to a restricted recipient. */
  sensitive?: boolean;
  fields: FieldDef[];
};

export const FORM_IDS = ["visit", "contact", "prayer", "serve", "event-registration"] as const;
export type FormId = (typeof FORM_IDS)[number];

const name = (half = true): FieldDef[] => [
  { name: "firstName", label: "Nombre", type: "text", required: true, autoComplete: "given-name", maxLength: 80, half },
  { name: "lastName", label: "Apellido", type: "text", required: true, autoComplete: "family-name", maxLength: 80, half },
];
const email: FieldDef = { name: "email", label: "Correo electrónico", type: "email", required: true, autoComplete: "email", maxLength: 160, half: true };
const phone = (required = false): FieldDef => ({ name: "phone", label: "Teléfono", type: "tel", required, autoComplete: "tel", maxLength: 30, half: true, hint: required ? undefined : "Opcional" });

export const forms: Record<Exclude<FormId, "serve" | "event-registration">, FormDef> = {
  visit: {
    id: "visit",
    title: "Planea tu visita",
    submitLabel: "Planear mi visita",
    successTitle: "¡Tenemos muchas ganas de conocerte!",
    successMessage: "Gracias por avisarnos que vienes. Alguien de nuestro equipo de bienvenida te escribirá antes del domingo con todo lo que necesitas.",
    fields: [
      ...name(),
      email,
      phone(),
      {
        name: "service",
        label: "¿A qué servicio piensas asistir?",
        type: "select",
        required: true,
        options: [
          { value: "domingo-primer", label: "Domingo, 9:00 a. m." },
          { value: "domingo-segundo", label: "Domingo, 11:00 a. m." },
          { value: "domingo-ingles", label: "Domingo, 11:00 a. m. (en inglés)" },
          { value: "miercoles", label: "Miércoles, 7:00 p. m." },
          { value: "not-sure", label: "Todavía no lo sé" },
        ],
      },
      { name: "adults", label: "Adultos en tu grupo", type: "number", min: 1, max: 20, defaultValue: "1", half: true },
      { name: "kids", label: "Niños en tu grupo", type: "number", min: 0, max: 20, defaultValue: "0", half: true, hint: "Para tener listo el ministerio de niños" },
      { name: "kidsAges", label: "Edades de los niños", type: "text", maxLength: 120, hint: "Opcional, p. ej., 3, 7 y 10" },
      { name: "message", label: "¿Hay algo que podamos hacer para que te sientas bienvenido?", type: "textarea", maxLength: 2000, hint: "Opcional" },
    ],
  },
  contact: {
    id: "contact",
    title: "Envíanos un mensaje",
    submitLabel: "Enviar mensaje",
    successTitle: "Mensaje enviado",
    successMessage: "Gracias por escribirnos. Un miembro de nuestro equipo te responderá en un plazo de dos días hábiles.",
    fields: [
      ...name(),
      email,
      phone(),
      {
        name: "topic",
        label: "¿Sobre qué es tu mensaje?",
        type: "select",
        required: true,
        options: [
          { value: "general", label: "Pregunta general" },
          { value: "pastoral", label: "Hablar con un pastor" },
          { value: "kids", label: "Niños y jóvenes" },
          { value: "events", label: "Eventos" },
          { value: "giving", label: "Ofrendas" },
          { value: "website", label: "Comentarios sobre el sitio web" },
        ],
      },
      { name: "message", label: "Mensaje", type: "textarea", required: true, maxLength: 4000 },
    ],
  },
  prayer: {
    id: "prayer",
    title: "Comparte una petición de oración",
    submitLabel: "Enviar petición de oración",
    successTitle: "Estamos orando contigo",
    successMessage: "Nuestro equipo pastoral de oración recibió tu petición. Si pediste que alguien se comunique contigo, lo haremos pronto.",
    sensitive: true,
    fields: [
      { name: "firstName", label: "Nombre", type: "text", required: true, autoComplete: "given-name", maxLength: 80, half: true },
      { name: "lastName", label: "Apellido", type: "text", autoComplete: "family-name", maxLength: 80, half: true, hint: "Opcional" },
      { name: "email", label: "Correo electrónico", type: "email", autoComplete: "email", maxLength: 160, half: true, hint: "Opcional; necesario si deseas una respuesta" },
      phone(),
      { name: "request", label: "¿Cómo podemos orar por ti?", type: "textarea", required: true, maxLength: 4000 },
      {
        name: "sharing",
        label: "¿Quién puede ver esta petición?",
        type: "radio",
        required: true,
        defaultValue: "pastors",
        options: [
          { value: "pastors", label: "Solo los pastores y el equipo de oración" },
          { value: "anonymous", label: "Compartirla sin mi nombre con el equipo de oración" },
        ],
      },
      { name: "contactMe", label: "Me gustaría que un pastor se comunique conmigo", type: "checkbox" },
    ],
  },
};

/** The serving application needs the live list of serving areas, so it's built at render time. */
export function serveForm(areas: { value: string; label: string }[], defaultArea?: string): FormDef {
  return {
    id: "serve",
    title: "Solicitud de ministerio",
    submitLabel: "Enviar solicitud",
    successTitle: "Solicitud recibida",
    successMessage: "¡Gracias por tu deseo de servir! El líder del ministerio que elegiste se comunicará contigo en una semana con los siguientes pasos, que pueden incluir una entrevista y una verificación de antecedentes.",
    sensitive: true,
    fields: [
      ...name(),
      email,
      phone(true),
      { name: "area", label: "¿Dónde te gustaría servir?", type: "select", required: true, options: [...areas, { value: "not-sure", label: "No estoy seguro; ayúdenme a encontrar mi lugar" }], defaultValue: defaultArea },
      {
        name: "attending",
        label: "¿Cuánto tiempo llevas asistiendo?",
        type: "select",
        required: true,
        options: [
          { value: "new", label: "Menos de 3 meses" },
          { value: "3-12", label: "De 3 a 12 meses" },
          { value: "1-5", label: "De 1 a 5 años" },
          { value: "5+", label: "Más de 5 años" },
        ],
      },
      { name: "ageRange", label: "Rango de edad", type: "select", required: true, options: [{ value: "14-17", label: "14 – 17" }, { value: "18-25", label: "18 – 25" }, { value: "26-49", label: "26 – 49" }, { value: "50+", label: "50 o más" }], half: true },
      { name: "availability", label: "Disponibilidad", type: "select", required: true, options: [{ value: "sunday", label: "Domingos" }, { value: "midweek", label: "Noches entre semana" }, { value: "weekday", label: "Días entre semana" }, { value: "saturday", label: "Sábados" }, { value: "flexible", label: "Flexible" }], half: true },
      { name: "testimony", label: "Cuéntanos brevemente cómo llegaste a la fe en Jesús", type: "textarea", required: true, maxLength: 3000 },
      { name: "experience", label: "¿Tienes experiencia o habilidades relacionadas?", type: "textarea", maxLength: 2000, hint: "Opcional" },
      { name: "backgroundCheck", label: "Entiendo que algunos ministerios (como Niños y Jóvenes) requieren una verificación de antecedentes antes de servir.", type: "checkbox", required: true },
    ],
  };
}

export function eventRegistrationForm(): FormDef {
  return {
    id: "event-registration",
    title: "Inscripción",
    submitLabel: "Completar inscripción",
    successTitle: "¡Ya estás inscrito!",
    successMessage: "Recibimos tu inscripción. Nuestro equipo te enviará una confirmación por correo con los detalles finales.",
    fields: [
      ...name(),
      email,
      phone(),
      { name: "attendees", label: "Número de asistentes", type: "number", required: true, min: 1, max: 10, defaultValue: "1", half: true },
      { name: "notes", label: "Necesidades alimentarias, de accesibilidad o preguntas", type: "textarea", maxLength: 1500, hint: "Opcional" },
    ],
  };
}
