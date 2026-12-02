import { ImageResponse } from "next/og";
import { getSite } from "@/lib/content";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Imagen para compartir de la iglesia";

/** Default social sharing image, generated from site settings. */
export default function OgImage() {
  const site = getSite();
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#16202c", color: "#faf7f2", padding: 80, fontFamily: "serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ width: 56, height: 56, borderRadius: 12, border: "3px solid #4fb3ad" }} />
          <div style={{ fontSize: 34, letterSpacing: 6, textTransform: "uppercase", color: "#4fb3ad" }}>{site.name}</div>
        </div>
        <div style={{ fontSize: 84, lineHeight: 1.05, maxWidth: 950 }}>{site.tagline}</div>
        <div style={{ fontSize: 30, color: "#c9d1db" }}>{`${site.address.city}, ${site.address.region}`}</div>
      </div>
    ),
    size,
  );
}
