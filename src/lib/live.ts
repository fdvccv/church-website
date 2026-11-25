import "server-only";
import type { Service } from "./schemas";
import { inStreamWindow } from "./schedule";

export type LiveStatus =
  | { state: "not-configured" }
  | { state: "live"; verified: boolean; service?: Service }
  | { state: "offline"; verified: boolean };

/**
 * Determines live status honestly:
 * - With YOUTUBE_API_KEY: asks the YouTube Data API whether the channel has an active live broadcast (verified).
 * - Without it: infers from the service schedule (unverified; labelled "scheduled" in the UI).
 */
export async function getLiveStatus(channelId: string, services: Service[], timeZone: string): Promise<LiveStatus> {
  if (!channelId) return { state: "not-configured" };
  const key = process.env.YOUTUBE_API_KEY;
  if (key) {
    try {
      const url = `https://www.googleapis.com/youtube/v3/search?part=id&channelId=${encodeURIComponent(channelId)}&eventType=live&type=video&key=${key}`;
      const res = await fetch(url, { next: { revalidate: 60 }, signal: AbortSignal.timeout(5000) });
      if (res.ok) {
        const json = (await res.json()) as { items?: unknown[] };
        return json.items?.length ? { state: "live", verified: true } : { state: "offline", verified: true };
      }
    } catch {
      /* fall back to schedule */
    }
  }
  const service = inStreamWindow(services, timeZone);
  return service ? { state: "live", verified: false, service } : { state: "offline", verified: false };
}
