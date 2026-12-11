/**
 * Which hostnames the shop will answer on.
 * Edit ALLOWED_HOSTS and BLOCKED_HOSTS — proxy.ts reads this file.
 */

/** The only public address. */
export const PUBLIC_HOST = "marketplace-lk.vercel.app";

/** Hosts the shop should serve. Add a custom domain here if you buy one. */
export const ALLOWED_HOSTS = [
  PUBLIC_HOST,
  "localhost",
  "127.0.0.1",
  "::1",
] as const;

/**
 * Retired production aliases. Always 404, even if a preview pattern
 * would otherwise have allowed them.
 */
export const BLOCKED_HOSTS = [
  "adidas-cyan-alpha.vercel.app",
  "kavina-marketplace.vercel.app",
  "adidas-kavinas-projects-3c07b95b.vercel.app",
  "adidas-git-main-kavinas-projects-3c07b95b.vercel.app",
] as const;

const VERCEL_PROJECT = "adidas";
const VERCEL_TEAM = "kavinas-projects-3c07b95b";

const allowed = new Set<string>(ALLOWED_HOSTS);
const blocked = new Set<string>(BLOCKED_HOSTS);

/** Host header → hostname, lowercased, without port. */
export function hostnameFromHostHeader(host: string): string {
  const raw = host.trim().toLowerCase();
  if (raw.startsWith("[")) {
    const end = raw.indexOf("]");
    return end >= 0 ? raw.slice(1, end) : raw;
  }
  const colon = raw.lastIndexOf(":");
  if (colon > -1 && raw.indexOf(":") === colon) return raw.slice(0, colon);
  return raw;
}

function withoutWww(host: string): string {
  return host.startsWith("www.") ? host.slice(4) : host;
}

/**
 * Unique deployment URLs (`adidas-<id>-<team>.vercel.app`) and git-branch
 * URLs (`adidas-git-<branch>-<team>.vercel.app`) other than `git-main`.
 */
export function isVercelPreviewHost(host: string): boolean {
  const suffix = `-${VERCEL_TEAM}.vercel.app`;
  if (!host.endsWith(suffix)) return false;
  const name = host.slice(0, -suffix.length);
  if (name === VERCEL_PROJECT) return false;
  if (name === `${VERCEL_PROJECT}-git-main`) return false;
  if (name.startsWith(`${VERCEL_PROJECT}-git-`)) return name.length > `${VERCEL_PROJECT}-git-`.length;
  if (name.startsWith(`${VERCEL_PROJECT}-`)) return name.length > `${VERCEL_PROJECT}-`.length;
  return false;
}

/** True when this Host should get a plain 404 instead of the shop. */
export function shouldRefuseHost(hostHeader: string | null | undefined): boolean {
  if (!hostHeader?.trim()) return false;
  const host = hostnameFromHostHeader(hostHeader);
  const bare = withoutWww(host);
  if (blocked.has(host) || blocked.has(bare)) return true;
  if (allowed.has(host) || allowed.has(bare)) return false;
  if (isVercelPreviewHost(host) || isVercelPreviewHost(bare)) return false;
  return true;
}
