import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getDb, getSecurityConfig, queryAll, queryOne } from "@/lib/db";
import { attachSessionCookies, createSession } from "@/lib/auth";
import { withSecurityHeaders } from "@/lib/security";

export async function POST(req: NextRequest) {
  const config = await getSecurityConfig();
  const db = await getDb();

  try {
    const { username, password } = (await req.json()) as {
      username?: string;
      password?: string;
    };

    if (!username || !password) {
      return NextResponse.json({ error: "Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu" }, { status: 400 });
    }

    if (config.sqli === "vulnerable") {
      // INTENTIONALLY VULNERABLE: String concatenation allows SQLi bypass e.g. `admin' --`
      const unsafeSql = `SELECT username, password_hash, fullname, email, is_active FROM accounts WHERE username = '${username}' AND password_hash = '${password}'`;
      let matchedUser: { username: string; fullname: string; email: string; is_active: number } | null = null;

      try {
        const res = db.exec(unsafeSql);
        if (res.length > 0 && res[0].values.length > 0) {
          const row = res[0].values[0];
          matchedUser = {
            username: String(row[0]),
            fullname: String(row[2]),
            email: String(row[3]),
            is_active: Number(row[4]),
          };
        }
      } catch (sqlErr) {
        return NextResponse.json(
          { error: `SQL Error (Vulnerable Mode): ${(sqlErr as Error).message}` },
          { status: 500 }
        );
      }

      // If normal password didn't match raw string (because DB stores bcrypt hash), check bcrypt for legitimate login
      if (!matchedUser) {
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
          matchedUser = realUser;
        }
      }

      if (!matchedUser || matchedUser.is_active === 0) {
        return NextResponse.json({ error: "Sai tên đăng nhập hoặc mật khẩu" }, { status: 401 });
      }

      const session = await createSession(matchedUser.username);
      const roles = queryAll<{ role_id: string }>(
        db,
        "SELECT role_id FROM authorities WHERE username = ?",
        [matchedUser.username]
      ).map((r) => r.role_id);

      const res = NextResponse.json({
        user: {
          username: matchedUser.username,
          fullname: matchedUser.fullname,
          email: matchedUser.email,
          roles,
        },
        mode: "vulnerable",
      });
      attachSessionCookies(res, session.token, session.csrfToken, config);
      return withSecurityHeaders(res, config);
    }

    // SECURE MODE: Parameterized Query + bcrypt verification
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
      mode: "secure",
    });
    attachSessionCookies(res, session.token, session.csrfToken, config);
    return withSecurityHeaders(res, config);
  } catch {
    return NextResponse.json({ error: "Đăng nhập thất bại" }, { status: 500 });
  }
}
