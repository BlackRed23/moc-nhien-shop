import { NextResponse } from "next/server";
import { clearSessionCookies, destroySession, getSession } from "@/lib/auth";

export async function POST() {
  const session = await getSession();
  if (session) {
    await destroySession(session.sessionToken);
  }
  const res = NextResponse.json({ ok: true });
  clearSessionCookies(res);
  return res;
}
