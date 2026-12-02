import type { Service } from "./schemas";
import { WEEKDAYS, addDays, capitalize, formatDateLong, formatTime, nowInZone, weekdayOf } from "./dates";

export type NextService = { service: Service; date: string; label: string };

/** Next service start (today counts if it hasn't ended yet), in church-local time. */
export function nextService(services: Service[], timeZone: string, now = new Date(), filter: (s: Service) => boolean = () => true): NextService | null {
  const { date, time } = nowInZone(timeZone, now);
  for (let i = 0; i < 8; i++) {
    const day = addDays(date, i);
    const candidates = services
      .filter((s) => filter(s) && s.day === weekdayOf(day) && (i > 0 || s.endTime > time))
      .sort((a, b) => a.time.localeCompare(b.time));
    const s = candidates[0];
    if (s) {
      const when = i === 0 ? "Hoy" : i === 1 ? "Mañana" : capitalize(formatDateLong(day).replace(/ de \d{4}$/, ""));
      const at = s.time.startsWith("01:") || s.time.startsWith("13:") ? "a la" : "a las";
      return { service: s, date: day, label: `${when} ${at} ${formatTime(s.time)}` };
    }
  }
  return null;
}

/** True while a livestreamed service is scheduled to be in progress (with 10 min of pre-roll). */
export function inStreamWindow(services: Service[], timeZone: string, now = new Date()): Service | null {
  const { time, weekday } = nowInZone(timeZone, now);
  const minutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
  const nowM = minutes(time);
  return services.find((s) => s.streamed && s.day === weekday && nowM >= minutes(s.time) - 10 && nowM <= minutes(s.endTime)) ?? null;
}

export { WEEKDAYS };
