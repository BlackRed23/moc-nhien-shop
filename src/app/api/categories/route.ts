import { NextRequest, NextResponse } from "next/server";
import { getDb, getSecurityConfig, queryAll, saveDb } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { sanitizePlainText, verifyCsrf, withSecurityHeaders } from "@/lib/security";

export async function GET() {
  const db = await getDb();
  const categories = queryAll(db, "SELECT * FROM categories ORDER BY id ASC");
  return NextResponse.json({ categories });
}

export async function POST(req: NextRequest) {
  const config = await getSecurityConfig();
  const session = await getSession();
  if (!session || (!session.roles.includes("ADMIN") && !session.roles.includes("STAFF"))) {
    return NextResponse.json({ error: "Không có quyền" }, { status: 403 });
  }

  const csrf = verifyCsrf(req, session, config);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.reason }, { status: 403 });
  }

  const body = (await req.json()) as { id?: string; name?: string };
  if (!body.id || !body.name) {
    return NextResponse.json({ error: "Thiếu mã hoặc tên danh mục" }, { status: 400 });
  }

  const db = await getDb();
  const safeName = config.xss === "secure" ? sanitizePlainText(body.name.trim()) : body.name.trim();
  const slug = safeName
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  db.run("INSERT INTO categories (id, name, slug) VALUES (?, ?, ?)", [
    body.id.trim().toUpperCase(),
    safeName,
    slug,
  ]);
  await saveDb();

  return withSecurityHeaders(NextResponse.json({ ok: true }, { status: 201 }), config);
}
