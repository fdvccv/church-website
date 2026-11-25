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

/** "Thursday, December 3, 2026" */
export function formatDateLong(iso: string): string {
  return parseDate(iso).toLocaleDateString("en-US", { timeZone: "UTC", weekday: "long", month: "long", day: "numeric", year: "numeric" });
}
/** "Dec 3, 2026" */
export function formatDateShort(iso: string): string {
  return parseDate(iso).toLocaleDateString("en-US", { timeZone: "UTC", month: "short", day: "numeric", year: "numeric" });
}
/** { month: "DEC", day: "3" } for date badges */
export function dateBadge(iso: string): { month: string; day: string; weekday: string } {
  const d = parseDate(iso);
  return {
    month: d.toLocaleDateString("en-US", { timeZone: "UTC", month: "short" }).toUpperCase(),
    day: String(d.getUTCDate()),
    weekday: d.toLocaleDateString("en-US", { timeZone: "UTC", weekday: "short" }),
  };
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "Dec 6 – 24, 2026", "Nov 28 – Dec 6, 2026", "Dec 28, 2026 – Jan 2, 2027" or a single long date */
export function formatDateRange(start: string, end?: string): string {
  if (!end || end === start) return formatDateLong(start);
  const [sy, sm, sd] = start.split("-").map(Number) as [number, number, number];
  const [ey, em, ed] = end.split("-").map(Number) as [number, number, number];
  if (sy !== ey) return `${MONTHS[sm - 1]} ${sd}, ${sy} – ${MONTHS[em - 1]} ${ed}, ${ey}`;
  if (sm !== em) return `${MONTHS[sm - 1]} ${sd} – ${MONTHS[em - 1]} ${ed}, ${ey}`;
  return `${MONTHS[sm - 1]} ${sd} – ${ed}, ${ey}`;
}

/** "19:00" → "7:00 pm" */
export function formatTime(t?: string): string {
  if (!t) return "";
  const [h, m] = t.split(":").map(Number);
  const suffix = h! >= 12 ? "pm" : "am";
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
  if (rule.frequency === "weekly") return `Every ${rule.weekday}`;
  const ord = ["", "1st", "2nd", "3rd", "4th", "5th"];
  const weeks = rule.weeks.map((w) => ord[w]);
  const list = weeks.length > 1 ? `${weeks.slice(0, -1).join(", ")} & ${weeks.at(-1)}` : weeks[0];
  return `${list} ${rule.weekday} of the month`;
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
  return parseDate(`${month}-01`).toLocaleDateString("en-US", { timeZone: "UTC", month: "long", year: "numeric" });
}
