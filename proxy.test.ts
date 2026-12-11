import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { proxy } from "./proxy";

function hit(host: string, path = "/") {
  return proxy(new NextRequest(`https://${host.replace(/:\d+$/, "")}${path}`, { headers: { host } }));
}

describe("proxy host check", () => {
  it("returns a plain 404 with no Location on a retired alias, including assets", async () => {
    for (const path of ["/", "/shop", "/icons/icon-192.png", "/_next/static/chunks/app.js"]) {
      const res = hit("adidas-cyan-alpha.vercel.app", path);
      expect(res.status).toBe(404);
      expect(res.headers.get("location")).toBeNull();
      expect(res.headers.get("content-type")).toMatch(/text\/plain/);
      expect(await res.text()).toBe("Not Found");
    }
  });

  it("lets the public host, localhost, and a PR preview through", () => {
    expect(hit("marketplace-lk.vercel.app").status).toBe(200);
    expect(hit("localhost:3100").status).toBe(200);
    expect(hit("adidas-abc123xyz-kavinas-projects-3c07b95b.vercel.app").status).toBe(200);
  });
});
