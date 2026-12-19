import { NextRequest, NextResponse } from "next/server";
import { getDb, getSecurityConfig, queryAll, queryOne, saveDb } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { verifyCsrf, withSecurityHeaders } from "@/lib/security";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const config = await getSecurityConfig();
  const db = await getDb();

  const product = queryOne(
    db,
    `SELECT p.*, c.name as category_name
     FROM products p
     LEFT JOIN categories c ON c.id = p.category_id
     WHERE p.id = ? OR p.public_id = ?`,
    [Number(id) || -1, id]
  );

  if (!product) {
    return NextResponse.json({ error: "Không tìm thấy sản phẩm" }, { status: 404 });
  }

  const reviews = queryAll(
    db,
    `SELECT r.id, r.product_id, r.username, a.fullname, r.rating, r.comment, r.created_at
     FROM reviews r
     LEFT JOIN accounts a ON a.username = r.username
     WHERE r.product_id = ?
     ORDER BY r.id DESC`,
    [product.id]
  );

  return withSecurityHeaders(NextResponse.json({ product, reviews }), config);
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const config = await getSecurityConfig();
  const session = await getSession();
  if (!session || (!session.roles.includes("ADMIN") && !session.roles.includes("STAFF"))) {
    return NextResponse.json({ error: "Không có quyền xóa" }, { status: 403 });
  }

  const csrf = verifyCsrf(req, session, config);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.reason }, { status: 403 });
  }

  const db = await getDb();
  db.run("UPDATE products SET available = 0 WHERE id = ?", [Number(id)]);
  await saveDb();
  return withSecurityHeaders(NextResponse.json({ ok: true }), config);
}
