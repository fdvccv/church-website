import { z } from "zod";

/**
 * Content schemas. Every JSON file in /content is validated against these at
 * build time (and by `npm run validate:content`). A CMS edit that breaks a
 * rule fails the build with a readable message instead of breaking a page.
 * Keep in sync with public/admin/config.yml.
 */

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Usa el formato AAAA-MM-DD");
const time24 = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Usa el formato de 24 horas HH:MM");
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Solo minúsculas, números y guiones");
const imagePath = z.string().regex(/^\/(images|uploads)\/[\w./-]+\.(jpe?g|png|webp|avif)$/i, "La imagen debe estar en /images o /uploads");
/** Series covers may also use a YouTube thumbnail. */
const seriesImage = z.union([imagePath, z.string().regex(/^https:\/\/i\.ytimg\.com\/vi\/[\w-]{11}\/(hq|mq|sd|maxres)default\.jpg$/, "Usa una imagen de /images, /uploads o una miniatura de YouTube")]);
const optionalUrl = z.union([z.string().url(), z.literal("")]).optional().default("");
const status = z.enum(["draft", "published"]).default("published");
const weekday = z.enum(["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]);

export const contactSchema = z.object({
  name: z.string().optional().default(""),
  role: z.string().optional().default(""),
  email: z.union([z.string().email(), z.literal("")]).optional().default(""),
  phone: z.string().optional().default(""),
});

const cta = z.object({ label: z.string().min(1), href: z.string().min(1) });

/* ---------- Settings ---------- */

export const siteSchema = z.object({
  isPlaceholder: z.boolean().default(true),
  name: z.string().min(2),
  shortName: z.string().min(2),
  tagline: z.string(),
  description: z.string().max(200),
  url: z.string().url(),
  timezone: z.string().default("America/Los_Angeles"),
  address: z.object({
    street: z.string(),
    city: z.string(),
    region: z.string(),
    postalCode: z.string(),
    country: z.string().default("US"),
  }),
  geo: z.object({ lat: z.number(), lng: z.number() }).optional(),
  mapsQuery: z.string(),
  phone: z.string(),
  prayerLine: z.string().optional().default(""),
  email: z.string().email(),
  officeHours: z.array(z.object({ days: z.string(), hours: z.string() })),
  social: z.array(z.object({ network: z.enum(["facebook", "instagram", "youtube", "spotify", "podcast", "x", "tiktok"]), url: z.string().url() })),
  givingUrl: optionalUrl,
  givingProviderName: z.string().optional().default(""),
  givingStatementEmail: z.union([z.string().email(), z.literal("")]).optional().default(""),
  chmsUrl: optionalUrl,
  appUrl: optionalUrl,
  podcastUrl: optionalUrl,
  live: z.object({
    youtubeChannelId: z.string().optional().default(""),
    youtubeChannelUrl: optionalUrl,
  }),
  denomination: z.string().optional().default(""),
});

export const serviceSchema = z.object({
  id: slug,
  name: z.string(),
  day: weekday,
  time: time24,
  endTime: time24,
  location: z.string(),
  language: z.string().default("Español"),
  notes: z.string().optional().default(""),
  kids: z.boolean().default(false),
  asl: z.boolean().default(false),
  streamed: z.boolean().default(false),
});
export const servicesSchema = z.object({ services: z.array(serviceSchema).min(1) });

export const homeSchema = z.object({
  hero: z.object({
    eyebrow: z.string(),
    title: z.string(),
    text: z.string(),
    image: imagePath,
    imageAlt: z.string().min(5),
    primaryCta: cta,
    secondaryCta: cta,
  }),
  welcome: z.object({
    title: z.string(),
    text: z.string(),
    expectations: z.array(z.object({ title: z.string(), text: z.string() })).min(1),
    kidsNote: z.string(),
    image: imagePath,
    imageAlt: z.string(),
  }),
  featuredMinistries: z.array(slug).min(3).max(6),
  serving: z.object({ title: z.string(), text: z.string(), featured: z.array(slug).max(4) }),
  missions: z.object({ title: z.string(), text: z.string() }),
  giving: z.object({ title: z.string(), text: z.string(), verse: z.string(), verseRef: z.string() }),
});

export const beliefsSchema = z.object({
  intro: z.string(),
  pillars: z.array(z.object({ title: z.string(), text: z.string(), verse: z.string(), ref: z.string() })),
  beliefs: z.array(z.object({ title: z.string(), text: z.string(), refs: z.array(z.string()) })),
});

export const pagesSchema = z.record(
  z.string(),
  z.object({ title: z.string(), intro: z.string(), body: z.string().optional().default("") }),
);

export const faqSchema = z.object({ items: z.array(z.object({ q: z.string(), a: z.string() })) });

/* ---------- Collections ---------- */

const base = { slug, status };

export const ministrySchema = z.object({
  ...base,
  name: z.string(),
  group: z.enum(["Adultos", "Familias y niños", "Jóvenes", "Idiomas y accesibilidad"]),
  audience: z.string(),
  image: imagePath,
  imageAlt: z.string(),
  summary: z.string().max(220),
  body: z.string(),
  contact: contactSchema,
  schedule: z.array(z.object({ label: z.string(), when: z.string(), where: z.string().optional().default("") })),
  groups: z.array(z.object({ name: z.string(), audience: z.string().optional().default(""), text: z.string() })).default([]),
  ctas: z.array(cta).default([]),
  /** Photo gallery shown on the ministry page */
  gallery: z.array(z.object({ src: imagePath, alt: z.string().min(5, "Describe la foto") })).default([]),
  order: z.number().default(100),
});

export const speakerSchema = z.object({ ...base, name: z.string(), role: z.string(), bio: z.string().optional().default("") });

export const seriesSchema = z.object({
  ...base,
  title: z.string(),
  book: z.string().optional().default(""),
  image: seriesImage,
  description: z.string(),
});

export const teachingSchema = z.object({
  ...base,
  title: z.string(),
  date: isoDate,
  speaker: slug,
  series: slug,
  scripture: z.object({ book: z.string(), reference: z.string() }),
  topics: z.array(z.string()).default([]),
  youtubeId: z.string().regex(/^[\w-]{11}$/, "ID de video de YouTube de 11 caracteres").or(z.literal("")).default(""),
  audioUrl: optionalUrl,
  durationMinutes: z.number().int().positive().optional(),
  summary: z.string().max(260),
  body: z.string().optional().default(""),
});

export const eventSchema = z
  .object({
    ...base,
    title: z.string(),
    category: z.enum(["Adoración", "Mujeres", "Hombres", "Niños", "Jóvenes", "Parejas y familias", "Alcance", "Misiones", "Familia de la iglesia"]),
    ministry: slug.optional(),
    image: imagePath,
    imageAlt: z.string(),
    startDate: isoDate,
    endDate: isoDate.optional(),
    startTime: time24.optional(),
    endTime: time24.optional(),
    location: z.string(),
    address: z.string().optional().default(""),
    cost: z.string().optional().default("Gratis"),
    summary: z.string().max(240),
    body: z.string(),
    contact: contactSchema.optional(),
    registration: z.object({
      type: z.enum(["none", "external", "form"]).default("none"),
      url: optionalUrl,
      label: z.string().optional().default("Inscribirse"),
    }),
    serveUrl: optionalUrl,
    featured: z.boolean().default(false),
  })
  .refine((e) => !e.endDate || e.endDate >= e.startDate, { message: "La fecha final debe ser igual o posterior a la fecha de inicio", path: ["endDate"] })
  .refine((e) => e.registration.type !== "external" || !!e.registration.url, {
    message: "La inscripción externa necesita una URL",
    path: ["registration", "url"],
  });

export const recurringSchema = z.object({
  ...base,
  title: z.string(),
  ministry: z.string(),
  image: imagePath,
  imageAlt: z.string(),
  recurrence: z.object({
    frequency: z.enum(["weekly", "monthly"]),
    weekday,
    /** For monthly: which occurrences, e.g. [1,3] = 1st & 3rd. */
    weeks: z.array(z.number().int().min(1).max(5)).default([]),
  }),
  startTime: time24,
  endTime: time24,
  location: z.string(),
  summary: z.string(),
  seasonNote: z.string().optional().default(""),
  contact: contactSchema.optional(),
});

export const servingSchema = z.object({
  ...base,
  name: z.string(),
  area: z.string(),
  image: imagePath,
  imageAlt: z.string(),
  summary: z.string().max(220),
  body: z.string(),
  requirements: z.array(z.string()).default([]),
  schedule: z.string(),
  contact: contactSchema,
});

export const outreachSchema = z.object({
  ...base,
  kind: z.enum(["local", "compassion", "international", "support", "resource"]),
  title: z.string(),
  region: z.string().optional().default(""),
  image: imagePath,
  imageAlt: z.string(),
  summary: z.string(),
  body: z.string(),
  dates: z.array(isoDate).default([]),
  meetingPlace: z.string().optional().default(""),
  howToHelp: z.array(z.string()).default([]),
  contact: contactSchema.optional(),
  externalUrl: optionalUrl,
});

export const staffSchema = z.object({
  ...base,
  name: z.string(),
  role: z.string(),
  group: z.enum(["Liderazgo", "Equipo ministerial", "Equipo de oficina"]),
  photo: imagePath.optional(),
  bio: z.string().optional().default(""),
  email: z.union([z.string().email(), z.literal("")]).optional().default(""),
  order: z.number().default(100),
});

export type Site = z.infer<typeof siteSchema>;
export type Service = z.infer<typeof serviceSchema>;
export type Home = z.infer<typeof homeSchema>;
export type Beliefs = z.infer<typeof beliefsSchema>;
export type Ministry = z.infer<typeof ministrySchema>;
export type Speaker = z.infer<typeof speakerSchema>;
export type Series = z.infer<typeof seriesSchema>;
export type Teaching = z.infer<typeof teachingSchema>;
export type ChurchEvent = z.infer<typeof eventSchema>;
export type RecurringEvent = z.infer<typeof recurringSchema>;
export type ServingOpportunity = z.infer<typeof servingSchema>;
export type Outreach = z.infer<typeof outreachSchema>;
export type StaffMember = z.infer<typeof staffSchema>;
export type Contact = z.infer<typeof contactSchema>;
