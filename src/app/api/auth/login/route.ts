import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getDb, queryAll, queryOne } from "@/lib/db";
import { attachSessionCookies, createSession } from "@/lib/auth";
import { withSecurityHeaders } from "@/lib/security";

export async function POST(req: NextRequest) {
  const db = await getDb();

  try {
    const { username, password } = (await req.json()) as {
      username?: string;
      password?: string;
    };

    if (!username || !password) {
      return NextResponse.json({ error: "Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu" }, { status: 400 });
    }

    // =========================================================================
    // [5.1 - CODE ĐANG CÓ LỖ HỔNG SQL INJECTION (CHƯA VÁ — ĐỂ DEMO)]
    // Khi muốn VÁ LỖI: comment khối này lại và mở comment khối [CODE VÁ LỖI] bên dưới.
    // =========================================================================
    const unsafeSql = `SELECT username, password_hash, fullname, email, is_active FROM accounts WHERE username = '${username}' AND password_hash = '${password}'`;
    let user: { username: string; fullname: string; email: string; is_active: number } | null = null;

    try {
      const res = db.exec(unsafeSql);
      if (res.length > 0 && res[0].values.length > 0) {
        const row = res[0].values[0];
        user = {
          username: String(row[0]),
          fullname: String(row[2]),
          email: String(row[3]),
          is_active: Number(row[4]),
        };
      }
    } catch {
      return NextResponse.json({ error: "Có lỗi xảy ra, vui lòng thử lại" }, { status: 500 });
    }

    // Fallback kiểm tra bcrypt cho tài khoản đăng nhập hợp lệ bình thường
    if (!user) {
      const realUser = queryOne<{
        username: string;
        password_hash: string;
        fullname: string;
        email: string;
        is_active: number;
      }>(db, "SELECT username, password_hash, fullname, email, is_active FROM accounts WHERE username = ?", [
        username,
      ]);
      if (realUser && bcrypt.compareSync(password, realUser.password_hash)) {
        user = realUser;
      }
    }

    if (!user || user.is_active === 0) {
      return NextResponse.json({ error: "Sai tên đăng nhập hoặc mật khẩu" }, { status: 401 });
    }

    // =========================================================================
    // [5.1 - CODE VÁ LỖI SQL INJECTION (PREPARED STATEMENTS + BCRYPT)]
    // Bỏ comment khối dưới đây (và comment khối lỗi ở trên) để vá lỗi hoàn toàn:
    // =========================================================================
    /*
    const user = queryOne<{
      username: string;
      password_hash: string;
      fullname: string;
      email: string;
      is_active: number;
    }>(db, "SELECT username, password_hash, fullname, email, is_active FROM accounts WHERE username = ?", [
      username.trim(),
    ]);

    if (!user || user.is_active === 0 || !bcrypt.compareSync(password, user.password_hash)) {
      return NextResponse.json({ error: "Sai tên đăng nhập hoặc mật khẩu" }, { status: 401 });
    }
    */

    const session = await createSession(user.username);
    const roles = queryAll<{ role_id: string }>(
      db,
      "SELECT role_id FROM authorities WHERE username = ?",
      [user.username]
    ).map((r) => r.role_id);

    const res = NextResponse.json({
      user: {
        username: user.username,
        fullname: user.fullname,
        email: user.email,
        roles,
      },
    });
    attachSessionCookies(res, session.token, session.csrfToken);
    return withSecurityHeaders(res);
  } catch {
    return NextResponse.json({ error: "Đăng nhập thất bại" }, { status: 500 });
  }
}
