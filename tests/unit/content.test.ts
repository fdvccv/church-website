import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { renderMarkdown } from "@/lib/markdown";
import { eventSchema, teachingSchema } from "@/lib/schemas";

describe("markdown rendering is safe", () => {
  it("escapes raw HTML from CMS content", () => {
    const html = renderMarkdown('Hello <script>alert(1)</script> <iframe src="x"></iframe>');
    expect(html).not.toContain("<script>");
    expect(html).not.toContain("<iframe");
  });
  it("neutralises javascript: links and marks external links", () => {
    expect(renderMarkdown("[x](javascript:alert(1))")).toContain('href="#"');
    const ext = renderMarkdown("[site](https://example.org)");
    expect(ext).toContain('rel="noopener noreferrer"');
    expect(ext).toContain("se abre en una pestaña nueva");
  });
});

describe("content schemas", () => {
  it("rejects an event whose end date precedes its start", () => {
    const base = JSON.parse(fs.readFileSync(path.resolve("content/events/te-navideno-de-mujeres.json"), "utf8"));
    expect(eventSchema.safeParse(base).success).toBe(true);
    expect(eventSchema.safeParse({ ...base, endDate: "2026-01-01" }).success).toBe(false);
    expect(eventSchema.safeParse({ ...base, registration: { type: "external", url: "", label: "Go" } }).success).toBe(false);
  });
  it("rejects malformed YouTube IDs and dates", () => {
    const dir = path.resolve("content/teachings");
    const base = JSON.parse(fs.readFileSync(path.join(dir, fs.readdirSync(dir)[0]!), "utf8"));
    expect(teachingSchema.safeParse({ ...base, youtubeId: "dQw4w9WgXcQ" }).success).toBe(true);
    expect(teachingSchema.safeParse({ ...base, youtubeId: "https://youtu.be/x" }).success).toBe(false);
    expect(teachingSchema.safeParse({ ...base, date: "11/22/2026" }).success).toBe(false);
  });
});
