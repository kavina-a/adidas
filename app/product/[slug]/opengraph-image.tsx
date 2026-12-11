import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { getProduct, getProducts, toCardData } from "@/lib/catalog";
import { formatAskingPrice, formatLKR } from "@/lib/format";
import { siteConfig } from "@/site.config";

export const alt = "Product preview";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return getProducts().map((p) => ({ slug: p.slug }));
}

export default async function OgImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) return new ImageResponse(<div style={{ display: "flex" }}>Not found</div>, size);
  const c = toCardData(p);

  let photo = "";
  try {
    const file = await readFile(path.join(process.cwd(), "public", p.images[0].src));
    const png = await sharp(file).resize(504, 630, { fit: "cover" }).png().toBuffer();
    photo = `data:image/png;base64,${png.toString("base64")}`;
  } catch {
    /* no photo: the card still works with text only */
  }

  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#0f1a1a", color: "#fff" }}>
        {photo ? (
          <img src={photo} width={504} height={630} alt="" style={{ objectFit: "cover" }} />
        ) : null}
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 56, flex: 1 }}>
          <div style={{ display: "flex", fontSize: 28, fontWeight: 700, color: "#c6d87d" }}>{siteConfig.storeName}</div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 72, fontWeight: 700, lineHeight: 1.0, textTransform: "uppercase" }}>{p.name}</div>
            {p.colour ? <div style={{ display: "flex", fontSize: 28, color: "#b8c4c4", marginTop: 12 }}>{p.colour}</div> : null}
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", alignItems: "center" }}>
              <div style={{ display: "flex", fontSize: 76, fontWeight: 700 }}>{formatAskingPrice(p.priceLKR ?? null)}</div>
              {c.price.showBadge ? (
                <div style={{ display: "flex", marginLeft: 24, background: "#f07a54", color: "#0f1a1a", fontSize: 36, fontWeight: 700, padding: "6px 22px", borderRadius: 999 }}>
                  -{c.price.savingPct}%
                </div>
              ) : null}
            </div>
            {c.price.showStrike ? (
              <div style={{ display: "flex", fontSize: 30, color: "#c6d87d", marginTop: 8 }}>
                Save {formatLKR(c.price.savingLKR)} vs Dubai
              </div>
            ) : null}
            <div style={{ display: "flex", fontSize: 18, color: "#8aa0a0", marginTop: 22 }}>Independent reseller. Not affiliated with adidas AG.</div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
