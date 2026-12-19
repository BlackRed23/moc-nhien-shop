import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getDb, getSecurityConfig, queryOne, saveDb } from "@/lib/db";
import { attachSessionCookies, createSession } from "@/lib/auth";
import { sanitizePlainText, withSecurityHeaders } from "@/lib/security";

export async function POST(req: NextRequest) {
  const config = await getSecurityConfig();
  const db = await getDb();

  try {
    const { username, password, fullname, email } = (await req.json()) as {
      username?: string;
      password?: string;
      fullname?: string;
      email?: string;
    };

    if (!username || !password || !fullname || !email) {
      return NextResponse.json({ error: "Vui lòng điền đầy đủ thông tin" }, { status: 400 });
    }

    const cleanUsername = username.trim().toLowerCase();
    if (!/^[a-z0-9_]{3,24}$/.test(cleanUsername)) {
      return NextResponse.json(
        { error: "Tên đăng nhập chỉ gồm chữ thường, số, dấu gạch dưới (3-24 ký tự)" },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json({ error: "Mật khẩu tối thiểu 6 ký tự" }, { status: 400 });
    }

    const existing = queryOne(db, "SELECT username FROM accounts WHERE username = ?", [cleanUsername]);
    if (existing) {
      return NextResponse.json({ error: "Tên đăng nhập đã tồn tại" }, { status: 409 });
    }

    const passwordHash = bcrypt.hashSync(password, 10);
    const safeFullname = config.xss === "secure" ? sanitizePlainText(fullname.trim()) : fullname.trim();
    const safeEmail = email.trim();

    db.run(
      "INSERT INTO accounts (username, password_hash, fullname, email) VALUES (?, ?, ?, ?)",
      [cleanUsername, passwordHash, safeFullname, safeEmail]
    );
    db.run("INSERT INTO authorities (username, role_id) VALUES (?, 'USER')", [cleanUsername]);
    await saveDb();

    const session = await createSession(cleanUsername);
    const res = NextResponse.json({
      user: { username: cleanUsername, fullname: safeFullname, email: safeEmail, roles: ["USER"] },
    });
    attachSessionCookies(res, session.token, session.csrfToken, config);
    return withSecurityHeaders(res, config);
  } catch {
    return NextResponse.json({ error: "Đăng ký thất bại" }, { status: 500 });
  }
}
