import { ImageResponse } from "next/og";
import { siteConfig } from "@/site.config";

export const alt = siteConfig.storeName;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", height: "100%", background: "#0f1a1a", color: "#fff", padding: 72 }}>
        <div style={{ display: "flex", fontSize: 34, fontWeight: 700, color: "#c6d87d" }}>{siteConfig.storeName}</div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 120, fontWeight: 700, lineHeight: 0.95, textTransform: "uppercase" }}>
          <div style={{ display: "flex" }}>Good stuff,</div>
          <div style={{ display: "flex", color: "#c6d87d" }}>low prices.</div>
        </div>
        <div style={{ display: "flex", fontSize: 30, color: "#b8c4c4" }}>Quality finds. Order on WhatsApp. Independent reseller.</div>
      </div>
    ),
    size,
  );
}
