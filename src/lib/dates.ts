/**
 * Date helpers. All event dates are stored as calendar dates (YYYY-MM-DD)
 * plus wall-clock times (HH:MM) in the church's timezone. We never convert
 * them through the server's local timezone, so a deploy region in UTC can't
 * shift an event by a day.
 */

export const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;
export type Weekday = (typeof WEEKDAYS)[number];

/** Today's date (YYYY-MM-DD) in the given IANA timezone. */
export function todayInZone(timeZone: string, now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

/** Current wall-clock time (HH:MM) and weekday in the given timezone. */
export function nowInZone(timeZone: string, now: Date = new Date()): { date: string; time: string; weekday: Weekday } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    weekday: "long",
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return { date: todayInZone(timeZone, now), time: `${get("hour")}:${get("minute")}`, weekday: get("weekday") as Weekday };
}

/** Parse YYYY-MM-DD into a UTC-midnight Date (used only for calendar arithmetic). */
export function parseDate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y!, m! - 1, d!));
}
export function toIso(date: Date): string {
  return date.toISOString().slice(0, 10);
}
export function addDays(iso: string, days: number): string {
  const d = parseDate(iso);
  d.setUTCDate(d.getUTCDate() + days);
  return toIso(d);
}
export function weekdayOf(iso: string): Weekday {
  return WEEKDAYS[parseDate(iso).getUTCDay()]!;
}

export function isUpcoming(e: { startDate: string; endDate?: string }, today: string): boolean {
  return (e.endDate ?? e.startDate) >= today;
}

/** Spanish display names. Content stores weekdays in English (the CMS enum); render through these. */
export const DIAS: Record<Weekday, string> = {
  Sunday: "domingo", Monday: "lunes", Tuesday: "martes", Wednesday: "miércoles", Thursday: "jueves", Friday: "viernes", Saturday: "sábado",
};
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const MESES_CORTOS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

export function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
/** dayName("Sunday") → "Domingo" */
export function dayName(day: Weekday, cap = true): string {
  return cap ? capitalize(DIAS[day]) : DIAS[day];
}
function parts(iso: string): [number, number, number] {
  return iso.split("-").map(Number) as [number, number, number];
}

/** "jueves, 3 de diciembre de 2026" */
export function formatDateLong(iso: string): string {
  const [y, m, d] = parts(iso);
  return `${DIAS[weekdayOf(iso)]}, ${d} de ${MESES[m - 1]} de ${y}`;
}
/** "3 dic 2026" */
export function formatDateShort(iso: string): string {
  const [y, m, d] = parts(iso);
  return `${d} ${MESES_CORTOS[m - 1]} ${y}`;
}
/** { month: "DIC", day: "3" } for date badges */
export function dateBadge(iso: string): { month: string; day: string; weekday: string } {
  const [, m, d] = parts(iso);
  return { month: MESES_CORTOS[m - 1]!.toUpperCase(), day: String(d), weekday: DIAS[weekdayOf(iso)].slice(0, 3) };
}

/** "6 – 24 dic 2026", "28 nov – 6 dic 2026", "28 dic 2026 – 2 ene 2027", or a single long date */
export function formatDateRange(start: string, end?: string): string {
  if (!end || end === start) return formatDateLong(start);
  const [sy, sm, sd] = parts(start);
  const [ey, em, ed] = parts(end);
  if (sy !== ey) return `${sd} ${MESES_CORTOS[sm - 1]} ${sy} – ${ed} ${MESES_CORTOS[em - 1]} ${ey}`;
  if (sm !== em) return `${sd} ${MESES_CORTOS[sm - 1]} – ${ed} ${MESES_CORTOS[em - 1]} ${ey}`;
  return `${sd} – ${ed} ${MESES_CORTOS[sm - 1]} ${ey}`;
}

/** "19:00" → "7:00 p. m." */
export function formatTime(t?: string): string {
  if (!t) return "";
  const [h, m] = t.split(":").map(Number);
  const suffix = h! >= 12 ? "p. m." : "a. m.";
  const hour = h! % 12 === 0 ? 12 : h! % 12;
  return `${hour}:${String(m).padStart(2, "0")} ${suffix}`;
}
export function formatTimeRange(start?: string, end?: string): string {
  if (!start) return "";
  return end ? `${formatTime(start)} – ${formatTime(end)}` : formatTime(start);
}

/** ISO 8601 with offset for structured data, e.g. 2026-12-03T18:00:00-08:00 */
export function toZonedIso(date: string, time: string | undefined, timeZone: string): string {
  if (!time) return date;
  const guess = new Date(`${date}T${time}:00Z`);
  const tzName = new Intl.DateTimeFormat("en-US", { timeZone, timeZoneName: "longOffset" })
    .formatToParts(guess)
    .find((p) => p.type === "timeZoneName")?.value; // "GMT-08:00"
  const offset = tzName && tzName !== "GMT" ? tzName.replace("GMT", "") : "+00:00";
  return `${date}T${time}:00${offset}`;
}

/** nth weekday-of-month index (1-5) for a date */
function weekOfMonth(iso: string): number {
  return Math.ceil(parseDate(iso).getUTCDate() / 7);
}

export type Recurrence = { frequency: "weekly" | "monthly"; weekday: Weekday; weeks: number[] };

export function occursOn(rule: Recurrence, iso: string): boolean {
  if (weekdayOf(iso) !== rule.weekday) return false;
  if (rule.frequency === "weekly") return true;
  return rule.weeks.includes(weekOfMonth(iso));
}

/** Next `count` dates (YYYY-MM-DD) on or after `from` matching the rule. */
export function nextOccurrences(rule: Recurrence, from: string, count = 3, horizonDays = 120): string[] {
  const out: string[] = [];
  for (let i = 0; i < horizonDays && out.length < count; i++) {
    const day = addDays(from, i);
    if (occursOn(rule, day)) out.push(day);
  }
  return out;
}

export function describeRecurrence(rule: Recurrence): string {
  if (rule.frequency === "weekly") {
    const day = DIAS[rule.weekday];
    return `Todos los ${rule.weekday === "Saturday" || rule.weekday === "Sunday" ? `${day}s` : day}`;
  }
  const ord = ["", "primer", "segundo", "tercer", "cuarto", "quinto"];
  const weeks = rule.weeks.map((w) => ord[w]);
  const list = weeks.length > 1 ? `${weeks.slice(0, -1).join(", ")} y ${weeks.at(-1)}` : weeks[0];
  return capitalize(`${list} ${DIAS[rule.weekday]} de cada mes`);
}


/** Build the 6-week grid for a calendar month ("YYYY-MM"), weeks start Sunday. */
export function monthGrid(month: string): { iso: string; inMonth: boolean }[][] {
  const first = `${month}-01`;
  const start = addDays(first, -parseDate(first).getUTCDay());
  const weeks: { iso: string; inMonth: boolean }[][] = [];
  for (let w = 0; w < 6; w++) {
    const row = [];
    for (let d = 0; d < 7; d++) {
      const iso = addDays(start, w * 7 + d);
      row.push({ iso, inMonth: iso.startsWith(month) });
    }
    weeks.push(row);
  }
  // Drop a trailing week that is entirely next month
  if (!weeks[5]!.some((d) => d.inMonth)) weeks.pop();
  return weeks;
}

export function shiftMonth(month: string, delta: number): string {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(Date.UTC(y!, m! - 1 + delta, 1));
  return toIso(d).slice(0, 7);
}
export function formatMonth(month: string): string {
  const [y, m] = month.split("-").map(Number);
  return `${capitalize(MESES[m! - 1]!)} de ${y}`;
}
