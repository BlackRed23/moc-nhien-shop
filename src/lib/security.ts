import { NextRequest, NextResponse } from "next/server";
import { UserSession } from "./auth";

export function verifyCsrf(
  req: NextRequest,
  session: UserSession,
  bodyToken?: string
): { ok: boolean; reason?: string } {
  // =========================================================================
  // [5.3 - CODE ĐANG CÓ LỖ HỔNG CSRF (CHƯA VÁ — ĐỂ DEMO)]
  // Bỏ qua kiểm tra Origin và X-CSRF-Token.
  // Khi muốn VÁ LỖI: xóa/comment dòng `return { ok: true };` dưới đây và mở khối [CODE VÁ LỖI]:
  // =========================================================================
  void req;
  void session;
  void bodyToken;
  // return { ok: true };

  // =========================================================================
  // [5.3 - CODE VÁ LỖI CSRF (KIỂM TRA ORIGIN + ANTI-CSRF TOKEN)]
  // =========================================================================
  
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

export function withSecurityHeaders(res: NextResponse): NextResponse {
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("X-Frame-Options", "DENY");
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");

  // =========================================================================
  // [5.2 - CODE VÁ LỖI STORED XSS: BẬT CONTENT-SECURITY-POLICY (CSP)]
  // Bỏ comment khối dưới đây để bật CSP:
  // =========================================================================
  /*
  res.headers.set(
    "Content-Security-Policy",
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; object-src 'none'; base-uri 'self';"
  );
  */

  return res;
}
