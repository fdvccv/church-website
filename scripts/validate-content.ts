/**
 * Validates every content file against the Zod schemas AND checks references
 * between files (e.g. a teaching's speaker exists). Runs before every build,
 * so a bad CMS edit fails the deploy with a clear message instead of
 * publishing a broken page.  Usage: npm run validate:content
 */
import fs from "node:fs";
import path from "node:path";
import type { z } from "zod";
import * as S from "../src/lib/schemas";

const root = path.resolve("content");
const errors: string[] = [];
const read = (f: string) => JSON.parse(fs.readFileSync(path.join(root, f), "utf8"));

function check<T extends z.ZodTypeAny>(schema: T, file: string): z.infer<T> | null {
  try {
    const r = schema.safeParse(read(file));
    if (r.success) return r.data;
    r.error.issues.forEach((i) => errors.push(`${file} → ${i.path.join(".") || "(root)"}: ${i.message}`));
  } catch (e) {
    errors.push(`${file} → ${(e as Error).message}`);
  }
  return null;
}
function collection<T extends z.ZodTypeAny>(schema: T, dir: string): z.infer<T>[] {
  const d = path.join(root, dir);
  if (!fs.existsSync(d)) return [];
  return fs.readdirSync(d).filter((f) => f.endsWith(".json")).flatMap((f) => {
    const item = check(schema, `${dir}/${f}`) as { slug?: string } | null;
    if (item && `${item.slug}.json` !== f) errors.push(`${dir}/${f} → slug "${item.slug}" must match the file name`);
    return item ? [item as z.infer<T>] : [];
  });
}
const imageExists = (p: string | undefined, where: string) => {
  if (p && !p.startsWith("https://") && !fs.existsSync(path.join("public", p))) errors.push(`${where} → image not found: public${p}`);
};

const home = check(S.homeSchema, "settings/home.json");
check(S.siteSchema, "settings/site.json");
check(S.servicesSchema, "settings/services.json");
check(S.beliefsSchema, "settings/beliefs.json");
check(S.pagesSchema, "settings/pages.json");
check(S.faqSchema, "settings/giving-faq.json");
check(S.faqSchema, "settings/visit-faq.json");

const ministries = collection(S.ministrySchema, "ministries");
const speakers = collection(S.speakerSchema, "speakers");
const series = collection(S.seriesSchema, "series");
const teachings = collection(S.teachingSchema, "teachings");
const events = collection(S.eventSchema, "events");
const recurring = collection(S.recurringSchema, "recurring");
const serving = collection(S.servingSchema, "serving");
const outreach = collection(S.outreachSchema, "outreach");
const staff = collection(S.staffSchema, "staff");

const has = (list: { slug: string }[], slug?: string) => !slug || list.some((x) => x.slug === slug);
for (const t of teachings) {
  if (!has(speakers, t.speaker)) errors.push(`teachings/${t.slug}.json → unknown speaker "${t.speaker}"`);
  if (!has(series, t.series)) errors.push(`teachings/${t.slug}.json → unknown series "${t.series}"`);
}
for (const e of events) if (!has(ministries, e.ministry)) errors.push(`events/${e.slug}.json → unknown ministry "${e.ministry}"`);
if (home) {
  home.featuredMinistries.forEach((m) => { if (!has(ministries, m)) errors.push(`settings/home.json → featured ministry "${m}" not found`); });
  home.serving.featured.forEach((m) => { if (!has(serving, m)) errors.push(`settings/home.json → featured serving "${m}" not found`); });
  imageExists(home.hero.image, "settings/home.json hero");
  imageExists(home.welcome.image, "settings/home.json welcome");
}
for (const [dir, list] of Object.entries({ ministries, series, events, recurring, serving, outreach }))
  for (const i of list as { slug: string; image: string }[]) imageExists(i.image, `${dir}/${i.slug}.json`);
for (const p of staff) imageExists(p.photo, `staff/${p.slug}.json`);
for (const m of ministries) for (const g of m.gallery) imageExists(g.src, `ministries/${m.slug}.json gallery`);

const count = ministries.length + speakers.length + series.length + teachings.length + events.length + recurring.length + serving.length + outreach.length + staff.length + 7;
if (errors.length) {
  console.error(`\n✖ Content validation failed (${errors.length} problem${errors.length > 1 ? "s" : ""}):\n`);
  errors.forEach((e) => console.error(`  • ${e}`));
  console.error("");
  process.exit(1);
}
console.log(`✔ Content valid: ${count} files checked`);
