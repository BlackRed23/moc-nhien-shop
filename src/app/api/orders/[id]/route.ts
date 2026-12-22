import { NextRequest, NextResponse } from "next/server";
import { getDb, queryAll, queryOne, saveDb } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { verifyCsrf, withSecurityHeaders } from "@/lib/security";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const session = await getSession();

  if (!session) {
    return NextResponse.json({ error: "Vui lòng đăng nhập" }, { status: 401 });
  }

  const db = await getDb();
  const isNumeric = /^\d+$/.test(id);

  // In SECURE mode, block sequential numeric IDs unless user is ADMIN/STAFF or use order_code
  const order = queryOne<{
    id: number;
    order_code: string;
    username: string;
    create_date: string;
    address: string;
    phone: string;
    total_amount: number;
    status: string;
  }>(
    db,
    isNumeric
      ? "SELECT * FROM orders WHERE id = ?"
      : "SELECT * FROM orders WHERE order_code = ?",
    [isNumeric ? Number(id) : id]
  );

  if (!order) {
    return NextResponse.json({ error: "Không tìm thấy đơn hàng" }, { status: 404 });
  }

  const isAdminOrStaff = session.roles.includes("ADMIN") || session.roles.includes("STAFF");

  // =========================================================================
  // [5.4 - CODE ĐANG CÓ LỖ HỔNG IDOR (CHƯA VÁ — ĐỂ DEMO)]
  // Chưa kiểm tra quyền sở hữu đơn hàng: bất kỳ user nào đăng nhập cũng xem được /api/orders/1, /2...
  // Khi muốn VÁ LỖI: mở comment khối [CODE VÁ LỖI IDOR] ngay bên dưới!
  // =========================================================================
  void isAdminOrStaff;

  /*
  // [5.4 - CODE VÁ LỖI IDOR (KIỂM TRA CHỦ SỞ HỮU + BẮT BUỘC ORDER_CODE)]
  if (order.username !== session.username && !isAdminOrStaff) {
    return NextResponse.json(
      { error: "403 Forbidden: Bạn không có quyền xem đơn hàng của người khác" },
      { status: 403 }
    );
  }
  if (isNumeric && !isAdminOrStaff) {
    return NextResponse.json(
      { error: "403 Forbidden: Vui lòng truy cập bằng mã đơn hàng bảo mật (order_code)" },
      { status: 403 }
    );
  }
  */

  const items = queryAll(
    db,
    `SELECT od.id, od.product_id, od.price, od.quantity, p.name as product_name, p.image as product_image
     FROM order_details od
     LEFT JOIN products p ON p.id = od.product_id
     WHERE od.order_id = ?`,
    [order.id]
  );

  return withSecurityHeaders(NextResponse.json({ order, items }));
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Vui lòng đăng nhập" }, { status: 401 });
  }

  const csrf = verifyCsrf(req, session);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.reason }, { status: 403 });
  }

  const db = await getDb();
  const isNumeric = /^\d+$/.test(id);
  const order = queryOne<{ id: number; username: string; status: string }>(
    db,
    isNumeric ? "SELECT id, username, status FROM orders WHERE id = ?" : "SELECT id, username, status FROM orders WHERE order_code = ?",
    [isNumeric ? Number(id) : id]
  );

  if (!order) {
    return NextResponse.json({ error: "Không tìm thấy đơn hàng" }, { status: 404 });
  }

  const isAdminOrStaff = session.roles.includes("ADMIN") || session.roles.includes("STAFF");
  // [5.4 - CODE ĐANG CÓ LỖ HỔNG IDOR KHI HỦY ĐƠN] Mở comment khối dưới để vá:
  void isAdminOrStaff;
  /*
  if (order.username !== session.username && !isAdminOrStaff) {
    return NextResponse.json({ error: "403 Forbidden: Không có quyền hủy đơn của người khác" }, { status: 403 });
  }
  */

  db.run("UPDATE orders SET status = 'CANCELLED' WHERE id = ?", [order.id]);
  await saveDb();

  return withSecurityHeaders(NextResponse.json({ ok: true, status: "CANCELLED" }));
}
