import { describe, expect, it } from "vitest";
import {
  addDays, describeRecurrence, formatDateLong, formatDateRange, formatMonth, formatTime, isUpcoming, monthGrid, nextOccurrences, occursOn, shiftMonth, toZonedIso, todayInZone,
} from "@/lib/dates";
import { inStreamWindow, nextService } from "@/lib/schedule";
import type { Service } from "@/lib/schemas";

describe("timezone handling", () => {
  it("uses the church's timezone, not UTC, for 'today'", () => {
    // 2026-11-25 06:30 UTC is still Nov 24 in Los Angeles
    const instant = new Date("2026-11-25T06:30:00Z");
    expect(todayInZone("America/Los_Angeles", instant)).toBe("2026-11-24");
    expect(todayInZone("UTC", instant)).toBe("2026-11-25");
  });
  it("produces correct UTC offsets across DST", () => {
    expect(toZonedIso("2026-12-03", "18:00", "America/Los_Angeles")).toBe("2026-12-03T18:00:00-08:00");
    expect(toZonedIso("2026-07-03", "18:00", "America/Los_Angeles")).toBe("2026-07-03T18:00:00-07:00");
    expect(toZonedIso("2026-07-03", undefined, "America/Los_Angeles")).toBe("2026-07-03");
  });
});

describe("event expiry", () => {
  it("keeps an event visible through its last day and hides it afterwards", () => {
    expect(isUpcoming({ startDate: "2026-11-24" }, "2026-11-24")).toBe(true);
    expect(isUpcoming({ startDate: "2026-11-23" }, "2026-11-24")).toBe(false);
    expect(isUpcoming({ startDate: "2026-11-20", endDate: "2026-11-24" }, "2026-11-24")).toBe(true);
    expect(isUpcoming({ startDate: "2026-11-20", endDate: "2026-11-23" }, "2026-11-24")).toBe(false);
  });
});

describe("recurrence", () => {
  const weekly = { frequency: "weekly" as const, weekday: "Friday" as const, weeks: [] };
  const firstThirdMonday = { frequency: "monthly" as const, weekday: "Monday" as const, weeks: [1, 3] };
  it("finds weekly occurrences", () => {
    expect(nextOccurrences(weekly, "2026-11-24", 3)).toEqual(["2026-11-27", "2026-12-04", "2026-12-11"]);
  });
  it("finds 1st and 3rd weekday-of-month occurrences", () => {
    expect(nextOccurrences(firstThirdMonday, "2026-11-24", 4)).toEqual(["2026-12-07", "2026-12-21", "2027-01-04", "2027-01-18"]);
    expect(occursOn(firstThirdMonday, "2026-12-14")).toBe(false);
  });
  it("describes rules in plain English", () => {
    expect(describeRecurrence(weekly)).toBe("Todos los viernes");
    expect(describeRecurrence(firstThirdMonday)).toBe("Primer y tercer lunes de cada mes");
    expect(describeRecurrence({ frequency: "weekly", weekday: "Saturday", weeks: [] })).toBe("Todos los sábados");
  });
});

describe("calendar helpers", () => {
  it("builds month grids starting on Sunday", () => {
    const g = monthGrid("2026-11");
    expect(g[0]![0]!.iso).toBe("2026-11-01");
    expect(g.flat().filter((d) => d.inMonth)).toHaveLength(30);
    expect(monthGrid("2027-02")[0]![0]!.iso).toBe("2027-01-31");
  });
  it("shifts months across years", () => {
    expect(shiftMonth("2026-12", 1)).toBe("2027-01");
    expect(shiftMonth("2027-01", -1)).toBe("2026-12");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });
  it("formats ranges and times", () => {
    expect(formatDateRange("2027-01-22", "2027-01-24")).toBe("22 – 24 ene 2027");
    expect(formatDateRange("2026-12-28", "2027-01-02")).toBe("28 dic 2026 – 2 ene 2027");
    expect(formatDateRange("2027-01-08", "2027-02-26")).toBe("8 ene – 26 feb 2027");
    expect(formatDateLong("2026-12-03")).toBe("jueves, 3 de diciembre de 2026");
    expect(formatMonth("2027-01")).toBe("Enero de 2027");
    expect(formatTime("19:00")).toBe("7:00 p. m.");
    expect(formatTime("00:15")).toBe("12:15 a. m.");
    expect(formatTime("12:00")).toBe("12:00 p. m.");
  });
});

describe("service schedule", () => {
  const services: Service[] = [
    { id: "sun", name: "Sunday", day: "Sunday", time: "09:00", endTime: "10:20", location: "S", language: "Español", notes: "", kids: true, asl: false, streamed: true },
    { id: "wed", name: "Wednesday", day: "Wednesday", time: "19:00", endTime: "20:15", location: "S", language: "Español", notes: "", kids: true, asl: false, streamed: false },
  ];
  it("finds the next service", () => {
    // Tue 2026-11-24 10:00 PST
    const n = nextService(services, "America/Los_Angeles", new Date("2026-11-24T18:00:00Z"));
    expect(n?.service.id).toBe("wed");
    expect(n?.label).toBe("Mañana a las 7:00 p. m.");
  });
  it("counts a service in progress as today's next", () => {
    const n = nextService(services, "America/Los_Angeles", new Date("2026-11-29T17:30:00Z")); // Sun 9:30 PST
    expect(n?.label).toBe("Hoy a las 9:00 a. m.");
  });
  it("detects streamed service windows only", () => {
    expect(inStreamWindow(services, "America/Los_Angeles", new Date("2026-11-29T16:55:00Z"))?.id).toBe("sun"); // 8:55 pre-roll
    expect(inStreamWindow(services, "America/Los_Angeles", new Date("2026-11-26T03:30:00Z"))).toBeNull(); // Wed 7:30pm, not streamed
  });
});
