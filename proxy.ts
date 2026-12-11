import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { shouldRefuseHost } from "@/lib/hosts";

/**
 * Refuse retired production aliases with a plain 404 (no redirect).
 * No matcher: this runs on every path, including static assets.
 */
export function proxy(request: NextRequest) {
  const host = request.headers.get("host") ?? request.nextUrl.host;
  if (shouldRefuseHost(host)) {
    return new NextResponse("Not Found", {
      status: 404,
      headers: {
        "content-type": "text/plain; charset=utf-8",
        "cache-control": "private, no-store",
      },
    });
  }
  return NextResponse.next();
}
