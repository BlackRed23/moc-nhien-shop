import { NextRequest, NextResponse } from "next/server";
import { SecurityConfig } from "./db";
import { UserSession } from "./auth";

export function verifyCsrf(
  req: NextRequest,
  session: UserSession,
  config: SecurityConfig,
  bodyToken?: string
): { ok: boolean; reason?: string } {
  if (config.csrf === "vulnerable") {
    return { ok: true };
  }

  // 1. Check Origin header if present
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost !== host) {
        return { ok: false, reason: `Cross-origin request blocked (${originHost} != ${host})` };
      }
    } catch {
      return { ok: false, reason: "Invalid Origin header" };
    }
  }

  // 2. Check Anti-CSRF Token from header or form body
  const headerToken = req.headers.get("x-csrf-token");
  const token = headerToken || bodyToken;
  if (!token || token !== session.csrfToken) {
    return { ok: false, reason: "Missing or invalid Anti-CSRF Token" };
  }

  return { ok: true };
}

export function sanitizePlainText(input: string): string {
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/on\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript:/gi, "")
    .replace(/[<>]/g, (ch) => (ch === "<" ? "&lt;" : "&gt;"));
}

export function withSecurityHeaders(res: NextResponse, config: SecurityConfig): NextResponse {
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("X-Frame-Options", "DENY");
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");

  if (config.xss === "secure") {
    res.headers.set(
      "Content-Security-Policy",
      "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; object-src 'none'; base-uri 'self';"
    );
  }

  return res;
}
