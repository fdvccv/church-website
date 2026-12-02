import fs from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";
import { getSite } from "@/lib/content";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Ministerio Fuente de Vida, Calvary Chapel Chino Valley";

/** Default social sharing image: the ministry emblem on brand navy. */
export default function OgImage() {
  const site = getSite();
  const logo = `data:image/png;base64,${fs.readFileSync(path.join(process.cwd(), "public/brand/logo-512.png")).toString("base64")}`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", gap: 64, background: "#191561", color: "#faf7f2", padding: "0 90px", fontFamily: "serif" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logo} width={400} height={400} alt="" style={{ borderRadius: 9999, border: "6px solid rgba(255,255,255,0.15)" }} />
        <div style={{ display: "flex", flexDirection: "column", gap: 22, flex: 1 }}>
          <div style={{ fontSize: 30, letterSpacing: 6, textTransform: "uppercase", color: "#8fd3c4" }}>Ministerio</div>
          <div style={{ fontSize: 86, lineHeight: 1.02 }}>{site.name}</div>
          <div style={{ fontSize: 34, lineHeight: 1.3, color: "#cfcdde" }}>{site.tagline}</div>
        </div>
      </div>
    ),
    size,
  );
}
