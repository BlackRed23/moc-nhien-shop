import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { getDb, queryAll, queryOne, saveDb } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { sanitizePlainText, verifyCsrf, withSecurityHeaders } from "@/lib/security";

export async function GET() {
  /*
   * [5.5 - LỖ HỔNG PHÂN QUYỀN (BROKEN ACCESS CONTROL / RBAC)]
   * - Lỗ hổng nếu thiết kế sai: Chỉ ẩn menu quản trị ở Frontend mà không kiểm tra vai trò ở Backend API.
   *
   * [GIẢI PHÁP VÁ LỖI]
   * - Mọi API quản trị bắt buộc kiểm tra session.roles (ADMIN hoặc STAFF); trả về 403 Forbidden nếu là USER thường.
   * - Các thao tác nhạy cảm (tạo/sửa/xóa tài khoản, đổi phân quyền) kiểm tra chặt riêng quyền ADMIN.
   */
  const session = await getSession();
  if (!session || (!session.roles.includes("ADMIN") && !session.roles.includes("STAFF"))) {
    return NextResponse.json({ error: "Không có quyền truy cập" }, { status: 403 });
  }

  const db = await getDb();
  const accounts = queryAll(
    db,
    `SELECT a.username, a.fullname, a.email, a.is_active, a.created_at,
            GROUP_CONCAT(au.role_id) as roles
     FROM accounts a
     LEFT JOIN authorities au ON au.username = a.username
     GROUP BY a.username
     ORDER BY a.created_at DESC`
  );

  const orders = queryAll(
    db,
    `SELECT o.*, a.fullname
     FROM orders o
     LEFT JOIN accounts a ON a.username = o.username
     ORDER BY o.id DESC`
  );

  const products = queryAll(
    db,
    `SELECT p.*, c.name as category_name
     FROM products p
     LEFT JOIN categories c ON c.id = p.category_id
     ORDER BY p.id DESC`
  );

  const categories = queryAll(db, "SELECT * FROM categories ORDER BY id ASC");

  return withSecurityHeaders(
    NextResponse.json({ accounts, orders, products, categories })
  );
}

function makeSlug(name: string) {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || (!session.roles.includes("ADMIN") && !session.roles.includes("STAFF"))) {
    return NextResponse.json({ error: "Không có quyền" }, { status: 403 });
  }

  const csrf = verifyCsrf(req, session);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.reason }, { status: 403 });
  }

  const body = (await req.json()) as Record<string, unknown>;
  const action = String(body.action ?? "");
  const db = await getDb();
  const isAdmin = session.roles.includes("ADMIN");

  // --- Orders ---
  if (action === "update_order_status" && body.orderId && body.status) {
    const allowed = ["PENDING", "CONFIRMED", "SHIPPING", "DELIVERED", "CANCELLED"];
    const status = String(body.status);
    if (!allowed.includes(status)) {
      return NextResponse.json({ error: "Trạng thái không hợp lệ" }, { status: 400 });
    }
    db.run("UPDATE orders SET status = ? WHERE id = ?", [status, Number(body.orderId)]);
    await saveDb();
    return withSecurityHeaders(NextResponse.json({ ok: true }));
  }

  // --- Roles / Permissions ---
  if (action === "update_role" && body.username && body.roleId) {
    if (!isAdmin) return NextResponse.json({ error: "Chỉ ADMIN mới được đổi phân quyền" }, { status: 403 });
    const roleId = String(body.roleId);
    if (!["ADMIN", "STAFF", "USER"].includes(roleId)) {
      return NextResponse.json({ error: "Vai trò không hợp lệ" }, { status: 400 });
    }
    db.run("DELETE FROM authorities WHERE username = ?", [String(body.username)]);
    db.run("INSERT INTO authorities (username, role_id) VALUES (?, ?)", [String(body.username), roleId]);
    await saveDb();
    return withSecurityHeaders(NextResponse.json({ ok: true }));
  }

  if (action === "toggle_role" && body.username && body.roleId) {
    if (!isAdmin) return NextResponse.json({ error: "Chỉ ADMIN mới được đổi phân quyền" }, { status: 403 });
    const username = String(body.username);
    const roleId = String(body.roleId);
    if (!["ADMIN", "STAFF", "USER"].includes(roleId)) {
      return NextResponse.json({ error: "Vai trò không hợp lệ" }, { status: 400 });
    }
    const exists = queryOne<{ id: number }>(
      db,
      "SELECT id FROM authorities WHERE username = ? AND role_id = ?",
      [username, roleId]
    );
    if (exists) {
      db.run("DELETE FROM authorities WHERE username = ? AND role_id = ?", [username, roleId]);
    } else {
      db.run("INSERT INTO authorities (username, role_id) VALUES (?, ?)", [username, roleId]);
    }
    await saveDb();
    return withSecurityHeaders(NextResponse.json({ ok: true }));
  }

  // --- Accounts CRUD ---
  if (action === "create_account") {
    if (!isAdmin) return NextResponse.json({ error: "Chỉ ADMIN mới được tạo tài khoản" }, { status: 403 });
    const username = String(body.username ?? "").trim();
    const password = String(body.password ?? "");
    const fullname = sanitizePlainText(String(body.fullname ?? "").trim());
    const email = sanitizePlainText(String(body.email ?? "").trim());
    const roles = Array.isArray(body.roles) && body.roles.length > 0 ? body.roles.map(String) : ["USER"];

    if (!username || !password || !fullname || !email) {
      return NextResponse.json({ error: "Vui lòng nhập đầy đủ thông tin tài khoản" }, { status: 400 });
    }
    const dup = queryOne(db, "SELECT username FROM accounts WHERE username = ?", [username]);
    if (dup) {
      return NextResponse.json({ error: "Tên tài khoản đã tồn tại" }, { status: 400 });
    }
    const hash = bcrypt.hashSync(password, 10);
    db.run(
      "INSERT INTO accounts (username, password_hash, fullname, email) VALUES (?, ?, ?, ?)",
      [username, hash, fullname, email]
    );
    for (const r of roles) {
      if (["ADMIN", "STAFF", "USER"].includes(r)) {
        db.run("INSERT INTO authorities (username, role_id) VALUES (?, ?)", [username, r]);
      }
    }
    await saveDb();
    return withSecurityHeaders(NextResponse.json({ ok: true }, { status: 201 }));
  }

  if (action === "update_account") {
    if (!isAdmin) return NextResponse.json({ error: "Chỉ ADMIN mới được sửa tài khoản" }, { status: 403 });
    const username = String(body.username ?? "").trim();
    const password = String(body.password ?? "");
    const fullname = sanitizePlainText(String(body.fullname ?? "").trim());
    const email = sanitizePlainText(String(body.email ?? "").trim());
    const roles = Array.isArray(body.roles) ? body.roles.map(String) : null;

    if (!username || !fullname || !email) {
      return NextResponse.json({ error: "Thiếu thông tin tài khoản" }, { status: 400 });
    }
    if (password) {
      const hash = bcrypt.hashSync(password, 10);
      db.run("UPDATE accounts SET fullname = ?, email = ?, password_hash = ? WHERE username = ?", [
        fullname,
        email,
        hash,
        username,
      ]);
    } else {
      db.run("UPDATE accounts SET fullname = ?, email = ? WHERE username = ?", [fullname, email, username]);
    }
    if (roles && roles.length > 0) {
      db.run("DELETE FROM authorities WHERE username = ?", [username]);
      for (const r of roles) {
        if (["ADMIN", "STAFF", "USER"].includes(r)) {
          db.run("INSERT INTO authorities (username, role_id) VALUES (?, ?)", [username, r]);
        }
      }
    }
    await saveDb();
    return withSecurityHeaders(NextResponse.json({ ok: true }));
  }

  if (action === "delete_account") {
    if (!isAdmin) return NextResponse.json({ error: "Chỉ ADMIN mới được xóa tài khoản" }, { status: 403 });
    const username = String(body.username ?? "").trim();
    if (!username || username === session.username) {
      return NextResponse.json({ error: "Không thể xóa tài khoản đang đăng nhập" }, { status: 400 });
    }
    db.run("DELETE FROM authorities WHERE username = ?", [username]);
    db.run("DELETE FROM sessions WHERE username = ?", [username]);
    db.run("DELETE FROM accounts WHERE username = ?", [username]);
    await saveDb();
    return withSecurityHeaders(NextResponse.json({ ok: true }));
  }

  // --- Categories CRUD ---
  if (action === "create_category" || action === "update_category") {
    const id = String(body.id ?? "").trim().toUpperCase();
    const name = sanitizePlainText(String(body.name ?? "").trim());
    if (!id || !name) {
      return NextResponse.json({ error: "Thiếu mã hoặc tên danh mục" }, { status: 400 });
    }
    const slug = String(body.slug ?? "").trim() || makeSlug(name);
    if (action === "create_category") {
      const dup = queryOne(db, "SELECT id FROM categories WHERE id = ?", [id]);
      if (dup) return NextResponse.json({ error: "Mã danh mục đã tồn tại" }, { status: 400 });
      db.run("INSERT INTO categories (id, name, slug) VALUES (?, ?, ?)", [id, name, slug]);
    } else {
      db.run("UPDATE categories SET name = ?, slug = ? WHERE id = ?", [name, slug, id]);
    }
    await saveDb();
    return withSecurityHeaders(NextResponse.json({ ok: true }));
  }

  if (action === "delete_category") {
    const id = String(body.id ?? "").trim().toUpperCase();
    db.run("DELETE FROM categories WHERE id = ?", [id]);
    await saveDb();
    return withSecurityHeaders(NextResponse.json({ ok: true }));
  }

  // --- Products CRUD ---
  if (action === "create_product" || action === "update_product") {
    const name = sanitizePlainText(String(body.name ?? "").trim());
    const price = Number(body.price ?? 0);
    const stock = Number(body.stock ?? 0);
    const categoryId = String(body.category_id ?? "CAT01");
    const image = String(body.image ?? "/images/plants/monstera.jpg").trim() || "/images/plants/monstera.jpg";
    const description = sanitizePlainText(String(body.description ?? "").trim());
    const careLevel = sanitizePlainText(String(body.care_level ?? "Dễ chăm sóc").trim());
    const lightReq = sanitizePlainText(String(body.light_requirement ?? "Ánh sáng gián tiếp").trim());
    const available = body.available === 0 ? 0 : 1;

    if (!name || price <= 0) {
      return NextResponse.json({ error: "Tên và giá sản phẩm không hợp lệ" }, { status: 400 });
    }

    if (action === "create_product") {
      db.run(
        `INSERT INTO products (public_id, name, image, price, stock, available, category_id, description, care_level, light_requirement)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [crypto.randomUUID(), name, image, price, stock, available, categoryId, description, careLevel, lightReq]
      );
    } else {
      const id = Number(body.id);
      if (!id) return NextResponse.json({ error: "Thiếu ID sản phẩm" }, { status: 400 });
      db.run(
        `UPDATE products
         SET name = ?, image = ?, price = ?, stock = ?, available = ?, category_id = ?, description = ?, care_level = ?, light_requirement = ?
         WHERE id = ?`,
        [name, image, price, stock, available, categoryId, description, careLevel, lightReq, id]
      );
    }
    await saveDb();
    return withSecurityHeaders(NextResponse.json({ ok: true }));
  }

  return NextResponse.json({ error: "Yêu cầu không hợp lệ" }, { status: 400 });
}
