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
  { name: "firstName", label: "First name", type: "text", required: true, autoComplete: "given-name", maxLength: 80, half },
  { name: "lastName", label: "Last name", type: "text", required: true, autoComplete: "family-name", maxLength: 80, half },
];
const email: FieldDef = { name: "email", label: "Email", type: "email", required: true, autoComplete: "email", maxLength: 160, half: true };
const phone = (required = false): FieldDef => ({ name: "phone", label: "Phone", type: "tel", required, autoComplete: "tel", maxLength: 30, half: true, hint: required ? undefined : "Optional" });

export const forms: Record<Exclude<FormId, "serve" | "event-registration">, FormDef> = {
  visit: {
    id: "visit",
    title: "Plan your visit",
    submitLabel: "Plan my visit",
    successTitle: "We can't wait to meet you!",
    successMessage: "Thanks for letting us know you're coming. Someone from our welcome team will email you before Sunday with everything you need.",
    fields: [
      ...name(),
      email,
      phone(),
      {
        name: "service",
        label: "Which service are you planning to attend?",
        type: "select",
        required: true,
        options: [
          { value: "sunday-first", label: "Sunday, 9:00 am" },
          { value: "sunday-second", label: "Sunday, 11:00 am" },
          { value: "sunday-spanish", label: "Sunday, 11:00 am (Español)" },
          { value: "wednesday-midweek", label: "Wednesday, 7:00 pm" },
          { value: "not-sure", label: "Not sure yet" },
        ],
      },
      { name: "adults", label: "Adults in your group", type: "number", min: 1, max: 20, defaultValue: "1", half: true },
      { name: "kids", label: "Children in your group", type: "number", min: 0, max: 20, defaultValue: "0", half: true, hint: "So we can have Kids Ministry ready" },
      { name: "kidsAges", label: "Children's ages", type: "text", maxLength: 120, hint: "Optional, e.g. 3, 7 and 10" },
      { name: "message", label: "Anything we can do to help you feel welcome?", type: "textarea", maxLength: 2000, hint: "Optional" },
    ],
  },
  contact: {
    id: "contact",
    title: "Send us a message",
    submitLabel: "Send message",
    successTitle: "Message sent",
    successMessage: "Thank you for reaching out. A member of our staff will reply within two business days.",
    fields: [
      ...name(),
      email,
      phone(),
      {
        name: "topic",
        label: "What's this about?",
        type: "select",
        required: true,
        options: [
          { value: "general", label: "General question" },
          { value: "pastoral", label: "Talk with a pastor" },
          { value: "kids", label: "Kids & students" },
          { value: "events", label: "Events" },
          { value: "giving", label: "Giving" },
          { value: "website", label: "Website feedback" },
        ],
      },
      { name: "message", label: "Message", type: "textarea", required: true, maxLength: 4000 },
    ],
  },
  prayer: {
    id: "prayer",
    title: "Share a prayer request",
    submitLabel: "Submit prayer request",
    successTitle: "We're praying with you",
    successMessage: "Your request has been received by our pastoral prayer team. If you asked for someone to reach out, we'll contact you soon.",
    sensitive: true,
    fields: [
      { name: "firstName", label: "First name", type: "text", required: true, autoComplete: "given-name", maxLength: 80, half: true },
      { name: "lastName", label: "Last name", type: "text", autoComplete: "family-name", maxLength: 80, half: true, hint: "Optional" },
      { name: "email", label: "Email", type: "email", autoComplete: "email", maxLength: 160, half: true, hint: "Optional, needed if you'd like a reply" },
      phone(),
      { name: "request", label: "How can we pray for you?", type: "textarea", required: true, maxLength: 4000 },
      {
        name: "sharing",
        label: "Who may see this request?",
        type: "radio",
        required: true,
        defaultValue: "pastors",
        options: [
          { value: "pastors", label: "Pastors and prayer team only" },
          { value: "anonymous", label: "Share without my name with the prayer team" },
        ],
      },
      { name: "contactMe", label: "I'd like a pastor to contact me", type: "checkbox" },
    ],
  },
};

/** The serving application needs the live list of serving areas, so it's built at render time. */
export function serveForm(areas: { value: string; label: string }[], defaultArea?: string): FormDef {
  return {
    id: "serve",
    title: "Ministry application",
    submitLabel: "Submit application",
    successTitle: "Application received",
    successMessage: "Thank you for your heart to serve! The ministry leader for your area will contact you within a week with next steps, which may include an interview and background check.",
    sensitive: true,
    fields: [
      ...name(),
      email,
      phone(true),
      { name: "area", label: "Where would you like to serve?", type: "select", required: true, options: [...areas, { value: "not-sure", label: "I'm not sure, help me find a fit" }], defaultValue: defaultArea },
      {
        name: "attending",
        label: "How long have you been attending?",
        type: "select",
        required: true,
        options: [
          { value: "new", label: "Less than 3 months" },
          { value: "3-12", label: "3 – 12 months" },
          { value: "1-5", label: "1 – 5 years" },
          { value: "5+", label: "More than 5 years" },
        ],
      },
      { name: "ageRange", label: "Age range", type: "select", required: true, options: [{ value: "14-17", label: "14 – 17" }, { value: "18-25", label: "18 – 25" }, { value: "26-49", label: "26 – 49" }, { value: "50+", label: "50+" }], half: true },
      { name: "availability", label: "Availability", type: "select", required: true, options: [{ value: "sunday", label: "Sundays" }, { value: "midweek", label: "Weekday evenings" }, { value: "weekday", label: "Weekday daytime" }, { value: "saturday", label: "Saturdays" }, { value: "flexible", label: "Flexible" }], half: true },
      { name: "testimony", label: "Briefly share how you came to faith in Jesus", type: "textarea", required: true, maxLength: 3000 },
      { name: "experience", label: "Any relevant experience or skills?", type: "textarea", maxLength: 2000, hint: "Optional" },
      { name: "backgroundCheck", label: "I understand that some ministries (such as Kids and Students) require a background check before serving.", type: "checkbox", required: true },
    ],
  };
}

export function eventRegistrationForm(): FormDef {
  return {
    id: "event-registration",
    title: "Register",
    submitLabel: "Complete registration",
    successTitle: "You're registered!",
    successMessage: "Your registration has been received. You'll get a confirmation from our team by email with any final details.",
    fields: [
      ...name(),
      email,
      phone(),
      { name: "attendees", label: "Number attending", type: "number", required: true, min: 1, max: 10, defaultValue: "1", half: true },
      { name: "notes", label: "Dietary needs, accessibility, or questions", type: "textarea", maxLength: 1500, hint: "Optional" },
    ],
  };
}
