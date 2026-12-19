import { NextRequest, NextResponse } from "next/server";
import { getDb, getSecurityConfig, queryOne, saveDb } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { sanitizePlainText, verifyCsrf, withSecurityHeaders } from "@/lib/security";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const config = await getSecurityConfig();
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Vui lòng đăng nhập để bình luận" }, { status: 401 });
  }

  const body = (await req.json()) as { rating?: number; comment?: string };
  const csrf = verifyCsrf(req, session, config);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.reason }, { status: 403 });
  }

  if (!body.comment || body.comment.trim() === "") {
    return NextResponse.json({ error: "Nội dung đánh giá không được để trống" }, { status: 400 });
  }

  const db = await getDb();
  const product = queryOne<{ id: number }>(db, "SELECT id FROM products WHERE id = ?", [Number(id)]);
  if (!product) {
    return NextResponse.json({ error: "Sản phẩm không tồn tại" }, { status: 404 });
  }

  const rating = Math.min(5, Math.max(1, Math.round(Number(body.rating ?? 5))));
  // In VULNERABLE mode: store raw comment without sanitization
  // In SECURE mode: sanitize HTML/script before storing + React escapes on render
  const commentToStore =
    config.xss === "secure" ? sanitizePlainText(body.comment.trim()) : body.comment.trim();

  db.run(
    "INSERT INTO reviews (product_id, username, rating, comment) VALUES (?, ?, ?, ?)",
    [product.id, session.username, rating, commentToStore]
  );
  await saveDb();

  return withSecurityHeaders(NextResponse.json({ ok: true, mode: config.xss }, { status: 201 }), config);
}
