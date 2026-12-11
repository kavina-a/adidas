import { describe, expect, it } from "vitest";
import { buildEnquiryMessage, buildMessage, cleanNumber, planMessages, waUrl, type MessageLine } from "./whatsapp";

const line = (over: Partial<MessageLine> = {}): MessageLine => ({
  name: "Samba OG",
  colour: "Cloud White",
  slug: "samba-og-cloud-white",
  size: "UK 8",
  qty: 1,
  unitPrice: 28500,
  unitRetail: 36000,
  showRetail: true,
  ...over,
});

const base = { storeName: "Test Store", siteUrl: "https://shop.example", includeUrls: true };

describe("buildMessage", () => {
  it("matches the agreed template for one item", () => {
    const msg = buildMessage({ ...base, lines: [line()], name: "Nimal", town: "Kandy" });
    expect(msg).toBe(
      [
        "Hi Test Store! I'd like to order these:",
        "",
        "1. Adidas Samba OG, Cloud White (UK 8) x1",
        "   Rs 28,500  (Adidas price about Rs 36,000)",
        "   https://shop.example/product/samba-og-cloud-white",
        "",
        "Total: Rs 28,500",
        "You save about Rs 7,500 vs Adidas prices.",
        "",
        "Name: Nimal",
        "Delivery town: Kandy",
        "",
        "Please confirm availability. Thank you!",
      ].join("\n"),
    );
  });

  it("numbers several items and totals them", () => {
    const msg = buildMessage({
      ...base,
      lines: [line(), line({ name: "Gazelle", slug: "gazelle", unitPrice: 33500, unitRetail: 40000 })],
    });
    expect(msg).toContain("2. Adidas Gazelle, Cloud White (UK 8) x1");
    expect(msg).toContain("Total: Rs 62,000");
    expect(msg).toContain("You save about Rs 14,000 vs Adidas prices.");
  });

  it("leaves name and town blank when not given", () => {
    const msg = buildMessage({ ...base, lines: [line()] });
    expect(msg).toMatch(/^Name: $/m);
    expect(msg).toMatch(/^Delivery town: $/m);
  });

  it("multiplies quantities and shows the unit price", () => {
    const msg = buildMessage({ ...base, lines: [line({ qty: 2 })] });
    expect(msg).toContain("x2");
    expect(msg).toContain("Rs 57,000 (Rs 28,500 each)  (Adidas price about Rs 72,000)");
    expect(msg).toContain("Total: Rs 57,000");
  });

  it("omits the Adidas price and the saving line when we are not cheaper", () => {
    const msg = buildMessage({ ...base, lines: [line({ showRetail: false, unitRetail: 28500 })] });
    expect(msg).not.toContain("Adidas price about");
    expect(msg).not.toContain("You save");
  });

  it("omits product links when asked", () => {
    expect(buildMessage({ ...base, includeUrls: false, lines: [line()] })).not.toContain("https://shop.example");
  });

  it("copes with a missing size when only asking about an item", () => {
    expect(buildMessage({ ...base, lines: [line({ size: undefined })] })).toContain("(size to confirm)");
  });

  it("strips trailing slashes from the site address", () => {
    expect(buildMessage({ ...base, siteUrl: "https://shop.example/", lines: [line()] })).toContain(
      "https://shop.example/product/samba-og-cloud-white",
    );
  });

  it("labels the part when a list is split", () => {
    expect(buildMessage({ ...base, lines: [line()], part: { index: 2, total: 3 } })).toContain("(part 2 of 3)");
  });
});

describe("waUrl", () => {
  it("builds a wa.me link with an encoded message and no plus sign", () => {
    const url = waUrl("+94 77 123 4567", "Hi there & welcome\nOK");
    expect(url).toBe("https://wa.me/94771234567?text=Hi%20there%20%26%20welcome%0AOK");
    expect(cleanNumber("+94 (77) 123-4567")).toBe("94771234567");
  });
  it("round-trips the message", () => {
    const msg = buildMessage({ ...base, lines: [line()] });
    const text = new URL(waUrl("94771234567", msg)).searchParams.get("text");
    expect(text).toBe(msg);
  });
});

describe("planMessages", () => {
  const plan = (n: number, over: Partial<Parameters<typeof planMessages>[0]> = {}) =>
    planMessages({
      number: "94771234567",
      storeName: "Test Store",
      siteUrl: "https://shop.example",
      lines: Array.from({ length: n }, (_, i) => line({ name: `Item ${i + 1}`, slug: `item-${i + 1}` })),
      maxLength: 1900,
      batchSize: 10,
      ...over,
    });

  it("returns nothing for an empty list", () => {
    expect(plan(0).batches).toEqual([]);
  });

  it("sends a short list as one message with links", () => {
    const p = plan(2);
    expect(p.batches).toHaveLength(1);
    expect(p.droppedUrls).toBe(false);
    expect(p.notice).toBeNull();
    expect(p.batches[0].message).toContain("https://shop.example/product/item-1");
  });

  it("drops product links first when the message is too long", () => {
    // find a size that fits without links but not with them
    let n = 1;
    while (plan(n).batches[0].url.length < 1900 && plan(n).batches.length === 1 && !plan(n).droppedUrls) n++;
    const p = plan(n);
    expect(p.droppedUrls).toBe(true);
    expect(p.split).toBe(false);
    expect(p.batches).toHaveLength(1);
    expect(p.batches[0].message).not.toContain("https://shop.example");
    expect(p.batches[0].url.length).toBeLessThanOrEqual(1900);
    expect(p.notice).toMatch(/links/);
  });

  it("splits a very long list into batches that each fit, losing no items", () => {
    const p = plan(40);
    expect(p.split).toBe(true);
    expect(p.batches.length).toBeGreaterThan(1);
    expect(p.batches.reduce((s, b) => s + b.itemCount, 0)).toBe(40);
    for (const b of p.batches) expect(b.url.length).toBeLessThanOrEqual(1900);
    expect(p.batches[0].message).toContain(`part 1 of ${p.batches.length}`);
    expect(p.notice).toContain(`${p.batches.length} messages`);
    // every item appears exactly once across all messages
    const all = p.batches.map((b) => b.message).join("\n");
    for (let i = 1; i <= 40; i++) expect(all.match(new RegExp(`Adidas Item ${i},`, "g"))).toHaveLength(1);
  });

  it("keeps per-batch totals that add up", () => {
    const p = plan(40);
    expect(p.batches.reduce((s, b) => s + b.total, 0)).toBe(40 * 28500);
  });

  it("halves batches that are still too long at 10 items", () => {
    const p = plan(30, { maxLength: 1200 });
    for (const b of p.batches) expect(b.url.length).toBeLessThanOrEqual(1200);
    expect(p.batches.reduce((s, b) => s + b.itemCount, 0)).toBe(30);
    expect(p.batches.some((b) => b.itemCount < 10)).toBe(true);
  });
});

describe("buildEnquiryMessage", () => {
  it("includes the request", () => {
    expect(buildEnquiryMessage("Test Store", "Samba in UK 11")).toContain("Samba in UK 11");
  });
  it("has a fallback when nothing was typed", () => {
    expect(buildEnquiryMessage("Test Store", "  ")).toContain("an Adidas item");
  });
});
