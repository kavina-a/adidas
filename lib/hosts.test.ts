import { describe, expect, it } from "vitest";
import {
  BLOCKED_HOSTS,
  PUBLIC_HOST,
  hostnameFromHostHeader,
  isVercelPreviewHost,
  shouldRefuseHost,
} from "./hosts";

describe("hostnameFromHostHeader", () => {
  it("lowercases and strips a port", () => {
    expect(hostnameFromHostHeader("Adidas-Cyan-Alpha.vercel.app:443")).toBe("adidas-cyan-alpha.vercel.app");
    expect(hostnameFromHostHeader("localhost:3100")).toBe("localhost");
    expect(hostnameFromHostHeader("127.0.0.1:3000")).toBe("127.0.0.1");
  });
  it("keeps IPv6 localhost", () => {
    expect(hostnameFromHostHeader("[::1]:3000")).toBe("::1");
  });
});

describe("shouldRefuseHost", () => {
  it("refuses every retired production alias, on any path-equivalent host header", () => {
    for (const host of BLOCKED_HOSTS) {
      expect(shouldRefuseHost(host), host).toBe(true);
      expect(shouldRefuseHost(host.toUpperCase()), host).toBe(true);
      expect(shouldRefuseHost(`${host}:443`), host).toBe(true);
      expect(shouldRefuseHost(`www.${host}`), host).toBe(true);
    }
  });

  it("serves the public hostname, localhost, and loopback", () => {
    expect(shouldRefuseHost(PUBLIC_HOST)).toBe(false);
    expect(shouldRefuseHost(`www.${PUBLIC_HOST}`)).toBe(false);
    expect(shouldRefuseHost("localhost:3100")).toBe(false);
    expect(shouldRefuseHost("127.0.0.1:3000")).toBe(false);
    expect(shouldRefuseHost("[::1]:3000")).toBe(false);
  });

  it("serves unique Vercel deployment URLs and non-main git previews", () => {
    expect(shouldRefuseHost("adidas-7x9k2abcd-kavinas-projects-3c07b95b.vercel.app")).toBe(false);
    expect(shouldRefuseHost("adidas-git-cursor-block-old-hosts-88b5-kavinas-projects-3c07b95b.vercel.app")).toBe(
      false,
    );
  });

  it("refuses unknown hosts rather than serving them", () => {
    expect(shouldRefuseHost("example.com")).toBe(true);
    expect(shouldRefuseHost("adidas.vercel.app")).toBe(true);
  });

  it("does not refuse an empty Host (local tooling)", () => {
    expect(shouldRefuseHost(null)).toBe(false);
    expect(shouldRefuseHost("")).toBe(false);
  });
});

describe("isVercelPreviewHost", () => {
  it("rejects the production and git-main aliases", () => {
    expect(isVercelPreviewHost("adidas-kavinas-projects-3c07b95b.vercel.app")).toBe(false);
    expect(isVercelPreviewHost("adidas-git-main-kavinas-projects-3c07b95b.vercel.app")).toBe(false);
  });
  it("accepts a unique deployment and another git branch", () => {
    expect(isVercelPreviewHost("adidas-abc123xyz-kavinas-projects-3c07b95b.vercel.app")).toBe(true);
    expect(isVercelPreviewHost("adidas-git-feat-x-kavinas-projects-3c07b95b.vercel.app")).toBe(true);
  });
});
