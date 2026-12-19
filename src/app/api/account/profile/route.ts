import { NextRequest, NextResponse } from "next/server";
import { getDb, getSecurityConfig, saveDb } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { sanitizePlainText, verifyCsrf, withSecurityHeaders } from "@/lib/security";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
  }
  return NextResponse.json({
    profile: {
      username: session.username,
      fullname: session.fullname,
      email: session.email,
      roles: session.roles,
    },
  });
}

export async function POST(req: NextRequest) {
  const config = await getSecurityConfig();
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Vui lòng đăng nhập" }, { status: 401 });
  }

  let fullname = "";
  let email = "";
  let bodyCsrf = "";

  const contentType = req.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    const body = (await req.json()) as { fullname?: string; email?: string; _csrf?: string };
    fullname = body.fullname ?? "";
    email = body.email ?? "";
    bodyCsrf = body._csrf ?? "";
  } else {
    // Support classic HTML <form method="POST"> for CSRF PoC demo
    const formData = await req.formData();
    fullname = String(formData.get("fullname") ?? "");
    email = String(formData.get("email") ?? "");
    bodyCsrf = String(formData.get("_csrf") ?? "");
  }

  const csrf = verifyCsrf(req, session, config, bodyCsrf);
  if (!csrf.ok) {
    return NextResponse.json({ error: `CSRF Blocked: ${csrf.reason}` }, { status: 403 });
  }

  if (!email.trim()) {
    return NextResponse.json({ error: "Email không được để trống" }, { status: 400 });
  }

  const db = await getDb();
  const nextFullname =
    fullname.trim() !== ""
      ? config.xss === "secure"
        ? sanitizePlainText(fullname.trim())
        : fullname.trim()
      : session.fullname;
  const nextEmail = config.xss === "secure" ? sanitizePlainText(email.trim()) : email.trim();

  db.run("UPDATE accounts SET fullname = ?, email = ? WHERE username = ?", [
    nextFullname,
    nextEmail,
    session.username,
  ]);
  await saveDb();

  return withSecurityHeaders(
    NextResponse.json({
      ok: true,
      message: "Cập nhật thông tin thành công",
      profile: { username: session.username, fullname: nextFullname, email: nextEmail },
    }),
    config
  );
}
