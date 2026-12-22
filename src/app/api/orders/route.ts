import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { getDb, queryAll, queryOne, saveDb } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { sanitizePlainText, verifyCsrf, withSecurityHeaders } from "@/lib/security";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Vui lòng đăng nhập" }, { status: 401 });
  }

  const db = await getDb();
  const orders = queryAll(
    db,
    `SELECT id, order_code, username, create_date, address, phone, total_amount, status
     FROM orders
     WHERE username = ?
     ORDER BY id DESC`,
    [session.username]
  );

  return withSecurityHeaders(NextResponse.json({ orders }));
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Vui lòng đăng nhập để đặt hàng" }, { status: 401 });
  }

  const csrf = verifyCsrf(req, session);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.reason }, { status: 403 });
  }

  try {
    const body = (await req.json()) as {
      recipientName?: string;
      address?: string;
      phone?: string;
      items?: Array<{ productId: number; quantity: number }>;
    };

    if (!body.address || !body.phone || !body.items || body.items.length === 0) {
      return NextResponse.json({ error: "Thiếu thông tin giao hàng hoặc giỏ hàng trống" }, { status: 400 });
    }

    const db = await getDb();
    let totalAmount = 0;
    const verifiedItems: Array<{ productId: number; price: number; quantity: number }> = [];

    /*
     * [5.5 - LỖ HỔNG LOGIC NGHIỆP VỤ (SỬA GIÁ TỪ CLIENT / PRICE TAMPERING)]
     * - Lỗ hổng nếu thiết kế sai: Tin tưởng đơn giá (price) hoặc tổng tiền (totalAmount) do trình duyệt gửi lên.
     *
     * [GIẢI PHÁP VÁ LỖI]
     * - Client chỉ gửi { productId, quantity }.
     * - Server luôn kiểm tra số lượng hợp lệ (> 0), tự truy vấn đơn giá gốc (price) và tồn kho (stock)
     *   trực tiếp từ bảng products trong SQLite để tính totalAmount.
     */
    for (const item of body.items) {
      const qty = Math.floor(Number(item.quantity));
      if (!Number.isFinite(qty) || qty <= 0) {
        return NextResponse.json({ error: "Số lượng sản phẩm không hợp lệ" }, { status: 400 });
      }
      const product = queryOne<{ id: number; price: number; stock: number; available: number; name: string }>(
        db,
        "SELECT id, price, stock, available, name FROM products WHERE id = ?",
        [Number(item.productId)]
      );
      if (!product || product.available === 0) {
        return NextResponse.json({ error: "Sản phẩm không tồn tại hoặc ngừng bán" }, { status: 400 });
      }
      if (product.stock < qty) {
        return NextResponse.json({ error: `Sản phẩm "${product.name}" không đủ tồn kho` }, { status: 400 });
      }
      totalAmount += product.price * qty;
      verifiedItems.push({ productId: product.id, price: product.price, quantity: qty });
    }

    const orderCode = "ORD-" + crypto.randomUUID().slice(0, 8).toUpperCase();
    const rawRecipient = (body.recipientName ?? session.fullname ?? "").trim();
    const safeRecipient = sanitizePlainText(rawRecipient);
    const safeAddress = sanitizePlainText(body.address.trim());
    const safePhone = body.phone.trim();

    db.run(
      `INSERT INTO orders (order_code, username, recipient_name, address, phone, total_amount, status)
       VALUES (?, ?, ?, ?, ?, ?, 'PENDING')`,
      [orderCode, session.username, safeRecipient || session.fullname, safeAddress, safePhone, totalAmount]
    );

    const lastOrder = queryOne<{ id: number }>(db, "SELECT last_insert_rowid() as id");
    const orderId = lastOrder!.id;

    for (const vi of verifiedItems) {
      db.run(
        "INSERT INTO order_details (order_id, product_id, price, quantity) VALUES (?, ?, ?, ?)",
        [orderId, vi.productId, vi.price, vi.quantity]
      );
      db.run("UPDATE products SET stock = stock - ? WHERE id = ?", [vi.quantity, vi.productId]);
    }

    await saveDb();
    return withSecurityHeaders(
      NextResponse.json({ ok: true, orderId, orderCode, totalAmount }, { status: 201 })
    );
  } catch {
    return NextResponse.json({ error: "Đặt hàng thất bại" }, { status: 500 });
  }
}
