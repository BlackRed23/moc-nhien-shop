import { NextRequest, NextResponse } from "next/server";
import { getDb, queryOne, saveDb } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { sanitizePlainText, verifyCsrf, withSecurityHeaders } from "@/lib/security";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Vui lòng đăng nhập để bình luận" }, { status: 401 });
  }

  const body = (await req.json()) as { rating?: number; comment?: string };
  const csrf = verifyCsrf(req, session);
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
  // =========================================================================
  // [5.2 - CODE ĐANG CÓ LỖ HỔNG STORED XSS (CHƯA VÁ — ĐỂ DEMO)]
  // Lưu trực tiếp nội dung thô từ người dùng mà không lọc ký tự HTML/JS:
  // =========================================================================
  const commentToStore = body.comment.trim();

  // [5.2 - CODE VÁ LỖI STORED XSS] Comment dòng trên & bỏ comment dòng dưới:
  // const commentToStore = sanitizePlainText(body.comment.trim());

  db.run(
    "INSERT INTO reviews (product_id, username, rating, comment) VALUES (?, ?, ?, ?)",
    [product.id, session.username, rating, commentToStore]
  );
  await saveDb();

  return withSecurityHeaders(NextResponse.json({ ok: true }, { status: 201 }));
}
