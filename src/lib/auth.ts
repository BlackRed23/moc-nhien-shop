import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import crypto from "crypto";
import { getDb, queryAll, queryOne, saveDb } from "./db";

export const SESSION_COOKIE = "botanica_session";
export const CSRF_COOKIE = "botanica_csrf";

export interface UserSession {
  username: string;
  fullname: string;
  email: string;
  photo: string;
  roles: string[];
  csrfToken: string;
  sessionToken: string;
}

export async function createSession(username: string) {
  const db = await getDb();
  const token = crypto.randomUUID();
  const csrfToken = crypto.randomBytes(24).toString("hex");
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  db.run(
    "INSERT INTO sessions (token, username, csrf_token, expires_at) VALUES (?, ?, ?, ?)",
    [token, username, csrfToken, expiresAt]
  );
  await saveDb();

  return { token, csrfToken, expiresAt };
}

export async function destroySession(token: string) {
  const db = await getDb();
  db.run("DELETE FROM sessions WHERE token = ?", [token]);
  await saveDb();
}

export async function getSession(): Promise<UserSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const db = await getDb();
  const row = queryOne<{
    token: string;
    username: string;
    csrf_token: string;
    expires_at: string;
    fullname: string;
    email: string;
    photo: string;
    is_active: number;
  }>(
    db,
    `SELECT s.token, s.username, s.csrf_token, s.expires_at,
            a.fullname, a.email, a.photo, a.is_active
     FROM sessions s
     JOIN accounts a ON a.username = s.username
     WHERE s.token = ?`,
    [token]
  );

  if (!row || row.is_active === 0) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) {
    db.run("DELETE FROM sessions WHERE token = ?", [token]);
    await saveDb();
    return null;
  }

  const roleRows = queryAll<{ role_id: string }>(
    db,
    "SELECT role_id FROM authorities WHERE username = ?",
    [row.username]
  );

  return {
    username: row.username,
    fullname: row.fullname,
    email: row.email,
    photo: row.photo,
    roles: roleRows.map((r) => r.role_id),
    csrfToken: row.csrf_token,
    sessionToken: row.token,
  };
}

export function attachSessionCookies(
  res: NextResponse,
  token: string,
  csrfToken: string
) {
  // =========================================================================
  // [5.2 XSS & 5.3 CSRF - CODE ĐANG CÓ LỖ HỔNG COOKIE (CHƯA VÁ — ĐỂ DEMO)]
  // =========================================================================
  res.cookies.set(SESSION_COOKIE, token, {
    path: "/",
    httpOnly: false,
    maxAge: 7 * 24 * 60 * 60,
  });

  res.cookies.set(CSRF_COOKIE, csrfToken, {
    path: "/",
    httpOnly: false,
    maxAge: 7 * 24 * 60 * 60,
  });

  // =========================================================================
  // [5.2 & 5.3 - CODE VÁ LỖI COOKIE] Comment 2 lệnh trên & mở comment khối dưới:
  // =========================================================================
  /*
  res.cookies.set(SESSION_COOKIE, token, {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60,
  });

  res.cookies.set(CSRF_COOKIE, csrfToken, {
    path: "/",
    httpOnly: false,
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60,
  });
  */
}

export function clearSessionCookies(res: NextResponse) {
  res.cookies.set(SESSION_COOKIE, "", { path: "/", maxAge: 0 });
  res.cookies.set(CSRF_COOKIE, "", { path: "/", maxAge: 0 });
}
